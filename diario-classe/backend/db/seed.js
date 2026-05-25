const { db, initializeDatabase, runTransaction } = require('./database');

initializeDatabase();

const existing = db.prepare('SELECT COUNT(*) as c FROM turma').get();
if (existing.c > 0) {
  console.log('Seed já aplicado, ignorando.');
  process.exit(0);
}

const turmas = [
  { ano: 2026, serie: '1ª', turma: 'A', disciplina: 'Biologia', professor: null },
  { ano: 2026, serie: '1ª', turma: 'B', disciplina: 'Biologia', professor: null },
  { ano: 2026, serie: '2ª', turma: 'A', disciplina: 'Biologia', professor: null },
  { ano: 2026, serie: '2ª', turma: 'B', disciplina: 'Biologia', professor: null },
  { ano: 2026, serie: '3ª', turma: 'A', disciplina: 'Biologia', professor: null },
  { ano: 2026, serie: '3ª', turma: 'B', disciplina: 'Biologia', professor: null },
];

const alunos1A = [
  'ARTHUR ALVES GONSAGA',
  'ARTHUR DOS SANTOS',
  'ARTHUR SERVULO DUARTE',
  'DANIELA ASAMI KISI LEAO TEIXEIRA',
  'DANIELLA RIBEIRO DA SILVA',
  'DAVI LUCAS NASCIMENTO',
  'ENRICO SERNAGIOTTO LOPES',
  'GABRIEL OLIVEIRA DOS SANTOS',
  'GABRIEL PUPO FRAZAO RIBEIRO',
  'GUILHERME RODRIGUES FERREIRA',
  'GUSTAVO SANTOS NEGRO',
  'HENRIQUE MIGUEL MARQUES',
  'IAN SANDRINI DIAS BISPO',
  'INGRID RODRIGUES AFFONSO',
  'ISABELA DIAS ALVES',
  'JUAN PABLO DE SOUZA',
  'JULIA LOREN BRONZATTO PEDRO',
  'JULIA MEL GONÇALVES DOS SANTOS',
  'JULIO CEZAR APARECIDO XAVIER',
  'KAUANY EVANGELISTA DE ALCANTARA',
  'KETLYN KAUANY FERNANDES INÁCIO',
  'KLARA CARDOSO VITÓRIA',
  'LARA YUKARI ARAKAKI',
  'LARISSA SOUZA FRANÇA',
  'LEANDRO LUAN OSCO MAMANI',
  'LETICIA FREITAS RAMOS',
  'LORENA CRUZ DE JESUS',
  'LUANA VITAL PACHECO RAMOS',
  'LUCAS RAFAEL RODRIGUES DE SOUZA',
  'MATHEUS BRASSAROTO MENDES',
  'MATHEUS DOS SANTOS CAVALHEIRO',
  'MIGUEL HIDEKI HAYASHI',
  'NICOLLY PEREIRA COSTA MARTINS',
  'PEDRO AUGUSTO ANDRADE LOPES',
  'PEDRO HENRIQUE LIRA DE SANTANA',
  'PIETRO MATEUS PIUBELLI LEOCÁDIO',
  'RAFAEL DE FRAIA RIBEIRO',
  'RUAN GABRIEL MORAES DE ALMEIDA',
  'THIAGO SEMIGHINI GASPAR',
  'YURI FRANÇA DE TORRES',
  'MATHEUS DO NASCIMENTO DIAS',
];

const insertTurma = db.prepare(
  'INSERT INTO turma (ano, serie, turma, disciplina, professor) VALUES (?, ?, ?, ?, ?)'
);
const insertAluno = db.prepare(
  'INSERT INTO aluno (turma_id, numero, nome, genero, status) VALUES (?, ?, ?, NULL, ?)'
);

runTransaction(() => {
  for (const t of turmas) {
    insertTurma.run([t.ano, t.serie, t.turma, t.disciplina, t.professor]);
  }

  const turma1A = db.prepare("SELECT id FROM turma WHERE serie='1ª' AND turma='A'").get();
  alunos1A.forEach((nome, i) => {
    insertAluno.run([turma1A.id, i + 1, nome, 'ativo']);
  });
});

console.log(`Seed concluído: 6 turmas + ${alunos1A.length} alunos na 1ª Série A.`);
