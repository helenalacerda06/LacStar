const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

function createApp(pool) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/usuarios', async (req, res) => {
    try {
      const [rows] = await pool.query('SELECT * FROM usuarios');
      res.json(rows);
    } catch (erro) {
      console.error('Erro ao listar usuários:', erro);
      res.status(500).json({ erro: 'Erro ao listar usuários' });
    }
  });

  app.post('/usuarios', async (req, res) => {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ erro: 'Corpo JSON inválido' });
      }

      const { nome, email, data_nascimento } = body;
      const nomeValido = typeof nome === 'string' && nome.trim().length > 0;
      const emailValido = typeof email === 'string'
        && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
      const dataFormatada = typeof data_nascimento === 'string'
        && /^(\d{4})-(\d{2})-(\d{2})$/.exec(data_nascimento);
      const dataTimestamp = dataFormatada
        ? Date.parse(`${data_nascimento}T00:00:00Z`)
        : Number.NaN;
      const dataValida = dataFormatada
        && !Number.isNaN(dataTimestamp)
        && new Date(dataTimestamp).toISOString().slice(0, 10) === data_nascimento;

      if (!nomeValido || !emailValido || !dataValida) {
        return res.status(400).json({
          erro: 'Nome, email e data de nascimento válidos são obrigatórios'
        });
      }

      const nomeNormalizado = nome.trim();
      const emailNormalizado = email.trim();
      const [result] = await pool.query(
        'INSERT INTO usuarios (nome, email, data_nascimento) VALUES (?, ?, ?)',
        [nomeNormalizado, emailNormalizado, data_nascimento]
      );
      res.status(201).json({
        id: result.insertId,
        nome: nomeNormalizado,
        email: emailNormalizado,
        data_nascimento
      });
    } catch (erro) {
      console.error('Erro ao criar usuário:', erro);
      res.status(500).json({ erro: 'Erro ao criar usuário' });
    }
  });

  app.use((erro, req, res, next) => {
    if (erro.type === 'entity.parse.failed') {
      return res.status(400).json({ erro: 'Corpo JSON inválido' });
    }
    return next(erro);
  });

  return app;
}

if (require.main === module) {
  const pool = mysql.createPool({
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    database: 'lacStar',
    password: 'Helena@1586',
    dateStrings: true
  });

  createApp(pool).listen(3001, () => {
    console.log('Servidor rodando em http://localhost:3001');
  });
}

module.exports = createApp;
