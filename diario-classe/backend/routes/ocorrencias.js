const express = require('express');
const router = express.Router({ mergeParams: true });
const { db } = require('../db/database');

// GET /api/turmas/:id/ocorrencias?bimestre=1
router.get('/', (req, res) => {
  const { bimestre } = req.query;
  const sql = bimestre
    ? `SELECT o.*, a.nome as aluno_nome, a.numero as aluno_numero
       FROM ocorrencia o JOIN aluno a ON a.id = o.aluno_id
       WHERE a.turma_id = ? AND o.bimestre = ? ORDER BY o.data DESC`
    : `SELECT o.*, a.nome as aluno_nome, a.numero as aluno_numero
       FROM ocorrencia o JOIN aluno a ON a.id = o.aluno_id
       WHERE a.turma_id = ? ORDER BY o.data DESC`;
  const params = bimestre ? [req.params.id, bimestre] : [req.params.id];
  res.json(db.prepare(sql).all(...params));
});

// POST /api/turmas/:id/ocorrencias
router.post('/', (req, res) => {
  const { aluno_id, bimestre, data, descricao } = req.body;
  if (!aluno_id || !bimestre || !data || !descricao)
    return res.status(400).json({ error: 'Campos obrigatórios: aluno_id, bimestre, data, descricao' });
  const r = db.prepare(
    'INSERT INTO ocorrencia (aluno_id, bimestre, data, descricao) VALUES (?, ?, ?, ?)'
  ).run(aluno_id, bimestre, data, descricao);
  res.status(201).json(db.prepare('SELECT * FROM ocorrencia WHERE id = ?').get(r.lastInsertRowid));
});

// PUT /api/ocorrencias/:ocorrenciaId
router.put('/:ocorrenciaId', (req, res) => {
  const { bimestre, data, descricao } = req.body;
  db.prepare('UPDATE ocorrencia SET bimestre = ?, data = ?, descricao = ? WHERE id = ?')
    .run(bimestre, data, descricao, req.params.ocorrenciaId);
  res.json(db.prepare('SELECT * FROM ocorrencia WHERE id = ?').get(req.params.ocorrenciaId));
});

// DELETE /api/ocorrencias/:ocorrenciaId
router.delete('/:ocorrenciaId', (req, res) => {
  db.prepare('DELETE FROM ocorrencia WHERE id = ?').run(req.params.ocorrenciaId);
  res.json({ ok: true });
});

module.exports = router;
