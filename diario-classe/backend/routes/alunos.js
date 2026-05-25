const express = require('express');
const router = express.Router({ mergeParams: true });
const multer = require('multer');
const { db, runTransaction } = require('../db/database');

const upload = multer({ storage: multer.memoryStorage() });

// GET /api/turmas/:id/alunos
router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM aluno WHERE turma_id = ? ORDER BY numero').all(req.params.id));
});

// POST /api/turmas/:id/alunos
router.post('/', (req, res) => {
  const { nome, genero, status, numero } = req.body;
  if (!nome) return res.status(400).json({ error: 'Nome obrigatório' });
  const maxNum = db.prepare('SELECT MAX(numero) as m FROM aluno WHERE turma_id = ?').get(req.params.id);
  const num = numero ?? (maxNum.m ?? 0) + 1;
  const result = db.prepare(
    'INSERT INTO aluno (turma_id, numero, nome, genero, status) VALUES (?, ?, ?, ?, ?)'
  ).run(req.params.id, num, nome.trim().toUpperCase(), genero ?? null, status ?? 'ativo');
  res.status(201).json(db.prepare('SELECT * FROM aluno WHERE id = ?').get(result.lastInsertRowid));
});

// POST /api/turmas/:id/alunos/csv
router.post('/csv', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Arquivo CSV obrigatório' });

  const text = req.file.buffer.toString('utf8');
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  const start = isNaN(parseInt(lines[0]?.split(',')[0])) ? 1 : 0;

  const insert = db.prepare(
    'INSERT INTO aluno (turma_id, numero, nome, genero, status) VALUES (?, ?, ?, ?, ?)'
  );

  const maxNum = db.prepare('SELECT MAX(numero) as m FROM aluno WHERE turma_id = ?').get(req.params.id);
  let counter = (maxNum.m ?? 0) + 1;

  const inserted = [];

  try {
    runTransaction(() => {
      for (let i = start; i < lines.length; i++) {
        const parts = lines[i].split(',').map(p => p.trim().replace(/^"|"$/g, ''));
        if (!parts[0]) continue;

        let numero, nome, genero;
        if (!isNaN(parseInt(parts[0])) && parts.length >= 2) {
          numero = parseInt(parts[0]);
          nome = parts[1]?.toUpperCase() ?? '';
          genero = parts[2] ?? null;
        } else {
          numero = counter++;
          nome = parts[0]?.toUpperCase() ?? '';
          genero = parts[1] ?? null;
        }

        if (!nome) continue;
        const r = insert.run(req.params.id, numero, nome, genero || null, 'ativo');
        inserted.push(db.prepare('SELECT * FROM aluno WHERE id = ?').get(r.lastInsertRowid));
      }
    });
    res.status(201).json({ inserted: inserted.length, alunos: inserted });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// PUT /api/alunos/:alunoId
router.put('/:alunoId', (req, res) => {
  const { nome, genero, status, numero } = req.body;
  db.prepare('UPDATE aluno SET nome = ?, genero = ?, status = ?, numero = ? WHERE id = ?')
    .run(nome?.trim().toUpperCase() ?? null, genero ?? null, status ?? 'ativo', numero ?? null, req.params.alunoId);
  res.json(db.prepare('SELECT * FROM aluno WHERE id = ?').get(req.params.alunoId));
});

// DELETE /api/alunos/:alunoId
router.delete('/:alunoId', (req, res) => {
  db.prepare('DELETE FROM aluno WHERE id = ?').run(req.params.alunoId);
  res.json({ ok: true });
});

module.exports = router;
