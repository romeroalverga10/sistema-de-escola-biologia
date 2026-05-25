const express = require('express');
const router = express.Router({ mergeParams: true });
const { db } = require('../db/database');
const { mediaParcial, mediaAnual, mediaFinal, situacao } = require('../helpers/calculos');

// GET /api/turmas/:id/conceito-final
router.get('/', (req, res) => {
  const alunos = db.prepare('SELECT * FROM aluno WHERE turma_id = ? ORDER BY numero').all(req.params.id);

  const result = alunos.map(a => {
    const cf = db.prepare('SELECT * FROM conceito_final WHERE aluno_id = ?').get(a.id) || {};

    const notas = [1, 2, 3, 4].map(b =>
      db.prepare('SELECT * FROM nota WHERE aluno_id = ? AND bimestre = ?').get(a.id, b) || null
    );

    const medias = notas.map(n => n ? mediaParcial(n) : null);
    const ma = mediaAnual(notas);
    const mf = mediaFinal(ma, cf.pontos_extras, cf.nota_exame_final);

    const totalFaltas = [1, 2, 3, 4].reduce((acc, b) => {
      const row = db.prepare(
        "SELECT COUNT(*) as c FROM frequencia WHERE aluno_id = ? AND bimestre = ? AND presenca = 'F'"
      ).get(a.id, b);
      return acc + row.c;
    }, 0);

    const totalAulas = [1, 2, 3, 4].reduce((acc, b) => {
      const row = db.prepare(
        'SELECT COUNT(*) as c FROM frequencia WHERE aluno_id = ? AND bimestre = ?'
      ).get(a.id, b);
      return acc + row.c;
    }, 0);

    return {
      aluno_id: a.id,
      numero: a.numero,
      nome: a.nome,
      status: a.status,
      media_1bim: medias[0],
      media_2bim: medias[1],
      media_3bim: medias[2],
      media_4bim: medias[3],
      pontos_extras: cf.pontos_extras ?? null,
      nota_exame_final: cf.nota_exame_final ?? null,
      media_anual: ma,
      media_final: mf,
      total_faltas: totalFaltas,
      total_aulas: totalAulas,
      situacao: situacao(mf, totalFaltas, totalAulas),
    };
  });

  res.json(result);
});

// PUT /api/conceito-final/:alunoId
router.put('/:alunoId', (req, res) => {
  const { pontos_extras, nota_exame_final } = req.body;
  db.prepare(`
    INSERT INTO conceito_final (aluno_id, pontos_extras, nota_exame_final)
    VALUES (?, ?, ?)
    ON CONFLICT(aluno_id) DO UPDATE SET
      pontos_extras = excluded.pontos_extras,
      nota_exame_final = excluded.nota_exame_final
  `).run(req.params.alunoId, pontos_extras ?? null, nota_exame_final ?? null);
  res.json({ ok: true });
});

module.exports = router;
