const { Database: RawDatabase } = require('node-sqlite3-wasm');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'diario.db');

// Remove stale lock directory if left by a crashed process
const lockDir = dbPath + '.lock';
try { fs.rmdirSync(lockDir); } catch (_) {}

const _raw = new RawDatabase(dbPath);
_raw.exec('PRAGMA foreign_keys = ON');

// Ensure lock is released on clean exit
process.on('exit', () => { try { _raw.close(); } catch (_) {} });

function normalizeParams(args) {
  if (args.length === 0) return [];
  if (args.length === 1) {
    const a = args[0];
    if (Array.isArray(a) || (a !== null && typeof a === 'object')) return a;
    return [a];
  }
  return args;
}

function wrapStmt(rawStmt) {
  return {
    run: (...args) => rawStmt.run(normalizeParams(args)),
    get: (...args) => rawStmt.get(normalizeParams(args)),
    all: (...args) => rawStmt.all(normalizeParams(args)),
    finalize: () => { try { rawStmt.finalize?.(); } catch (_) {} },
  };
}

const db = {
  exec: (sql) => _raw.exec(sql),
  prepare: (sql) => wrapStmt(_raw.prepare(sql)),
};

function runTransaction(fn) {
  _raw.exec('BEGIN');
  try {
    const result = fn();
    _raw.exec('COMMIT');
    return result;
  } catch (e) {
    try { _raw.exec('ROLLBACK'); } catch (_) {}
    throw e;
  }
}

function initializeDatabase() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  _raw.exec(schema);
}

module.exports = { db, initializeDatabase, runTransaction };
