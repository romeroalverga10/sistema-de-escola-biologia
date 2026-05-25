# Diário de Classe — Como Instalar e Executar

## 1. Instalar Node.js (obrigatório, apenas uma vez)

1. Acesse: https://nodejs.org
2. Baixe a versão **LTS** (ex: 20.x.x)
3. Execute o instalador e siga as instruções
4. Reinicie o terminal após a instalação

Para verificar se instalou corretamente, abra um terminal (cmd ou PowerShell) e rode:
```
node --version
npm --version
```

## 2. Primeira execução (instalar dependências)

Abra o terminal na pasta `diario-classe` e rode:

```
npm run install:all
```

Aguarde o download de todas as bibliotecas (pode demorar alguns minutos na primeira vez).

## 3. Inicializar o banco de dados (apenas uma vez)

```
npm run seed
```

Isso cria o banco `backend/db/diario.db` com as 6 turmas e 41 alunos da 1ª Série A.

## 4. Iniciar o sistema

```
npm run dev
```

O sistema abrirá em dois terminais simultâneos:
- **Backend (API):** http://localhost:3001
- **Frontend (App):** http://localhost:5173

Abra o navegador em **http://localhost:5173**

## 5. Parar o sistema

Pressione `Ctrl + C` no terminal.

---

## Comandos rápidos (após instalação)

| Comando | O que faz |
|---------|-----------|
| `npm run install:all` | Instala todas as dependências |
| `npm run seed` | Popula o banco com as turmas/alunos iniciais |
| `npm run dev` | Inicia backend + frontend juntos |
| `npm run build` | Gera versão de produção do frontend |

## Estrutura de pastas

```
diario-classe/
├── backend/          ← API Node.js + Express + SQLite
│   └── db/
│       └── diario.db ← banco de dados (criado pelo seed)
└── frontend/         ← Interface React + Vite + Tailwind
```

## Importar alunos das outras turmas via CSV

Na página **Alunos** de cada turma, clique em **"Importar CSV"**.

Formato do arquivo:
```csv
numero,nome,genero
1,ANA SILVA,F
2,JOAO SANTOS,M
3,MARIA OLIVEIRA,F
```

O cabeçalho é opcional. Se omitir o número, ele será gerado automaticamente.
