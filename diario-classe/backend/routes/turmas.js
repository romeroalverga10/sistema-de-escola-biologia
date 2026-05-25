const express = require('express');
const router = express.Router();
const { db } = require('../db/database');

router.get('/', (req, res) => {
  const turmas = db.prepare('SELECT * FROM turma ORDER BY serie, turma').all();
  res.json(turmas);
});

router.get('/:id', (req, res) => {
  const turma = db.prepare('SELECT * FROM turma WHERE id = ?').get(req.params.id);
  if (!turma) return res.status(404).json({ error: 'Turma não encontrada' });
  res.json(turma);
});

router.put('/:id', (req, res) => {
  const { professor, disciplina } = req.body;
  db.prepare('UPDATE turma SET professor = ?, disciplina = ? WHERE id = ?')
    .run(professor ?? null, disciplina ?? 'Biologia', req.params.id);
  res.json(db.prepare('SELECT * FROM turma WHERE id = ?').get(req.params.id));
});

module.exports = router;
