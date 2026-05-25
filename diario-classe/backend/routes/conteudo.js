const express = require('express');
const router = express.Router({ mergeParams: true });
const { db } = require('../db/database');

// GET /api/turmas/:id/conteudo?bimestre=1
router.get('/', (req, res) => {
  const { bimestre } = req.query;
  const sql = bimestre
    ? 'SELECT * FROM conteudo WHERE turma_id = ? AND bimestre = ? ORDER BY data DESC'
    : 'SELECT * FROM conteudo WHERE turma_id = ? ORDER BY data DESC';
  const params = bimestre ? [req.params.id, bimestre] : [req.params.id];
  res.json(db.prepare(sql).all(...params));
});

// POST /api/turmas/:id/conteudo
router.post('/', (req, res) => {
  const { bimestre, data, descricao } = req.body;
  if (!bimestre || !data || !descricao) return res.status(400).json({ error: 'Campos obrigatórios: bimestre, data, descricao' });
  const r = db.prepare(
    'INSERT INTO conteudo (turma_id, bimestre, data, descricao) VALUES (?, ?, ?, ?)'
  ).run(req.params.id, bimestre, data, descricao);
  res.status(201).json(db.prepare('SELECT * FROM conteudo WHERE id = ?').get(r.lastInsertRowid));
});

// PUT /api/conteudo/:conteudoId
router.put('/:conteudoId', (req, res) => {
  const { bimestre, data, descricao } = req.body;
  db.prepare('UPDATE conteudo SET bimestre = ?, data = ?, descricao = ? WHERE id = ?')
    .run(bimestre, data, descricao, req.params.conteudoId);
  res.json(db.prepare('SELECT * FROM conteudo WHERE id = ?').get(req.params.conteudoId));
});

// DELETE /api/conteudo/:conteudoId
router.delete('/:conteudoId', (req, res) => {
  db.prepare('DELETE FROM conteudo WHERE id = ?').run(req.params.conteudoId);
  res.json({ ok: true });
});

module.exports = router;
