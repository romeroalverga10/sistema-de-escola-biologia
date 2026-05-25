const express = require('express');
const router = express.Router({ mergeParams: true });
const { db, runTransaction } = require('../db/database');
const { mediaSimples, mediaRecuperacao, mediaParcial, mediaArredondada } = require('../helpers/calculos');

function enrich(nota) {
  if (!nota) return nota;
  const ms = mediaSimples(nota);
  const mr = mediaRecuperacao(ms, nota.nota_recuperacao);
  const mp = mediaParcial(nota);
  const ma = mediaArredondada(nota);
  const faltas = db.prepare(
    "SELECT COUNT(*) as c FROM frequencia WHERE aluno_id = ? AND bimestre = ? AND presenca = 'F'"
  ).get(nota.aluno_id, nota.bimestre);
  return { ...nota, media_simples: ms, media_recuperacao: mr, media_parcial: mp, media_arredondada: ma, faltas_bimestre: faltas.c };
}

// GET /api/turmas/:id/notas/:bimestre
router.get('/:bimestre', (req, res) => {
  const { id, bimestre } = req.params;
  const alunos = db.prepare('SELECT * FROM aluno WHERE turma_id = ? ORDER BY numero').all(id);

  const notas = alunos.map(a => {
    const nota = db.prepare('SELECT * FROM nota WHERE aluno_id = ? AND bimestre = ?').get(a.id, bimestre);
    if (nota) return { ...enrich(nota), numero: a.numero, nome: a.nome };
    return enrich({
      id: null, aluno_id: a.id, bimestre: Number(bimestre),
      pontos_extras: null, t1: null, t2: null, avm: null, avb: null, nota_recuperacao: null,
      numero: a.numero, nome: a.nome,
    });
  });

  res.json(notas);
});

// POST /api/turmas/:id/notas/:bimestre  (bulk upsert)
router.post('/:bimestre', (req, res) => {
  const { bimestre } = req.params;
  const rows = req.body;

  const upsert = db.prepare(`
    INSERT INTO nota (aluno_id, bimestre, pontos_extras, t1, t2, avm, avb, nota_recuperacao)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(aluno_id, bimestre) DO UPDATE SET
      pontos_extras = excluded.pontos_extras,
      t1 = excluded.t1,
      t2 = excluded.t2,
      avm = excluded.avm,
      avb = excluded.avb,
      nota_recuperacao = excluded.nota_recuperacao
  `);

  runTransaction(() => {
    for (const row of rows) {
      upsert.run(
        row.aluno_id,
        Number(bimestre),
        row.pontos_extras ?? null,
        row.t1 ?? null,
        row.t2 ?? null,
        row.avm ?? null,
        row.avb ?? null,
        row.nota_recuperacao ?? null,
      );
    }
  });

  res.json({ ok: true });
});

module.exports = router;
