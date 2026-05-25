const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./db/database');
const errorHandler = require('./middleware/errorHandler');

initializeDatabase();

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const turmasRouter = require('./routes/turmas');
const alunosRouter = require('./routes/alunos');
const frequenciaRouter = require('./routes/frequencia');
const notasRouter = require('./routes/notas');
const conceitoFinalRouter = require('./routes/conceitoFinal');
const conteudoRouter = require('./routes/conteudo');
const ocorrenciasRouter = require('./routes/ocorrencias');

app.use('/api/turmas', turmasRouter);
app.use('/api/turmas/:id/alunos', alunosRouter);
app.use('/api/alunos', alunosRouter);
app.use('/api/turmas/:id/frequencia', frequenciaRouter);
app.use('/api/turmas/:id/notas', notasRouter);
app.use('/api/turmas/:id/conceito-final', conceitoFinalRouter);
app.use('/api/conceito-final', conceitoFinalRouter);
app.use('/api/turmas/:id/conteudo', conteudoRouter);
app.use('/api/conteudo', conteudoRouter);
app.use('/api/turmas/:id/ocorrencias', ocorrenciasRouter);
app.use('/api/ocorrencias', ocorrenciasRouter);

app.use(errorHandler);

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
}).on('error', e => {
  if (e.code === 'EADDRINUSE') console.error(`Porta ${PORT} já está em uso.`);
  else throw e;
});
