const express = require('express');
const router = express.Router({ mergeParams: true });
const { db, runTransaction } = require('../db/database');

// GET /api/turmas/:id/frequencia/:bimestre
router.get('/:bimestre', (req, res) => {
  const { id, bimestre } = req.params;

  const alunos = db.prepare(
    'SELECT id FROM aluno WHERE turma_id = ? ORDER BY numero'
  ).all(id);

  const rows = db.prepare(
    'SELECT f.* FROM frequencia f JOIN aluno a ON a.id = f.aluno_id WHERE a.turma_id = ? AND f.bimestre = ? ORDER BY f.data, f.id'
  ).all(id, bimestre);

  // Build ordered datas list (unique ordered + preserve duplicates for double classes)
  const datasSet = [];
  const datasTrack = {};
  for (const r of rows) {
    const key = `${r.data}_${datasTrack[r.data] ?? 0}`;
    if (!datasTrack[r.data]) {
      datasTrack[r.data] = 0;
    }
  }

  // Collect all dates preserving order from DB
  const allDatas = [...new Set(rows.map(r => r.data))].sort();

  // Count occurrences per date to handle double classes
  const dateCount = {};
  for (const r of rows) {
    dateCount[r.data] = (dateCount[r.data] || 0) + 1;
  }

  // Build datas array with duplicates for double classes
  const maxPerDate = {};
  for (const r of rows) {
    const alunoCount = alunos.length;
    if (alunoCount > 0) {
      const dateRows = rows.filter(x => x.data === r.data);
      const maxForAluno = Math.max(...alunos.map(a => dateRows.filter(x => x.aluno_id === a.id).length));
      maxPerDate[r.data] = Math.max(maxPerDate[r.data] || 0, maxForAluno);
    }
  }

  const datas = [];
  for (const d of allDatas) {
    const count = maxPerDate[d] || 1;
    for (let i = 0; i < count; i++) datas.push(d);
  }

  // Build registros: { alunoId: ['C','F',...] } positional with datas
  const registros = {};
  for (const aluno of alunos) {
    const alunoRows = rows.filter(r => r.aluno_id === aluno.id);
    const presencas = [];
    const byDate = {};
    for (const r of alunoRows) {
      if (!byDate[r.data]) byDate[r.data] = [];
      byDate[r.data].push(r.presenca);
    }

    for (const d of datas) {
      const queue = byDate[d] || [];
      const idx = presencas.filter((_, i) => datas[i] === d).length;
      presencas.push(queue[idx] ?? 'C');
    }
    registros[aluno.id] = presencas;
  }

  res.json({ datas, registros });
});

// POST /api/turmas/:id/frequencia/:bimestre  (bulk replace)
router.post('/:bimestre', (req, res) => {
  const { id, bimestre } = req.params;
  const { datas, registros } = req.body;

  if (!datas || !registros) return res.status(400).json({ error: 'datas e registros obrigatórios' });

  const alunos = db.prepare('SELECT id FROM aluno WHERE turma_id = ? ORDER BY numero').all(id);

  const deleteStmt = db.prepare(
    'DELETE FROM frequencia WHERE aluno_id IN (SELECT id FROM aluno WHERE turma_id = ?) AND bimestre = ?'
  );
  const insertStmt = db.prepare(
    'INSERT INTO frequencia (aluno_id, bimestre, data, presenca) VALUES (?, ?, ?, ?)'
  );

  runTransaction(() => {
    deleteStmt.run([id, bimestre]);
    for (const aluno of alunos) {
      const presencas = registros[aluno.id] || [];
      datas.forEach((data, i) => {
        insertStmt.run([aluno.id, bimestre, data, presencas[i] ?? 'C']);
      });
    }
  });
  res.json({ ok: true });
});

// GET /api/alunos/:alunoId/faltas
router.get('/alunos/:alunoId/faltas', (req, res) => {
  const result = {};
  let total = 0;
  for (let b = 1; b <= 4; b++) {
    const row = db.prepare(
      "SELECT COUNT(*) as c FROM frequencia WHERE aluno_id = ? AND bimestre = ? AND presenca = 'F'"
    ).get(req.params.alunoId, b);
    result[`bimestre${b}`] = row.c;
    total += row.c;
  }
  res.json({ ...result, total });
});

module.exports = router;
