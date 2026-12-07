const assert = require('node:assert/strict');
const { after, test } = require('node:test');
const createApp = require('./server');

const servers = [];

async function withServer(pool, run) {
  const server = createApp(pool).listen(0, '127.0.0.1');
  servers.push(server);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  const { port } = server.address();
  return run(`http://127.0.0.1:${port}`);
}

after(async () => {
  await Promise.all(servers.map((server) => new Promise((resolve, reject) => {
    server.close((erro) => erro ? reject(erro) : resolve());
  })));
});

test('GET /usuarios returns rows with HTTP 200', async () => {
  const rows = [{
    id: 8,
    nome: 'Ana',
    email: 'ana@example.com',
    data_nascimento: '2000-01-31'
  }];
  const pool = { query: async () => [rows, []] };

  await withServer(pool, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/usuarios`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), rows);
  });
});

test('POST-created id is exposed by GET /usuarios using the simulated pool', async () => {
  const rows = [];
  const pool = {
    query: async (sql, params = []) => {
      if (sql.startsWith('INSERT INTO usuarios')) {
        const [nome, email, data_nascimento] = params;
        const usuario = {
          id: 42,
          nome,
          email,
          data_nascimento
        };
        rows.push(usuario);
        return [{ insertId: usuario.id }, []];
      }
      return [rows, []];
    }
  };

  await withServer(pool, async (baseUrl) => {
    const responseCadastro = await fetch(`${baseUrl}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: 'Ana',
        email: 'ana@example.com',
        data_nascimento: '2000-01-31'
      })
    });
    const usuarioCriado = await responseCadastro.json();
    const responseLista = await fetch(`${baseUrl}/usuarios`);

    assert.equal(responseCadastro.status, 201);
    assert.equal(responseLista.status, 200);
    assert.deepEqual(await responseLista.json(), [usuarioCriado]);
    assert.equal(usuarioCriado.id, 42);
  });
});

test('GET /usuarios returns a stable JSON error with HTTP 500 on query failure', async () => {
  const pool = {
    query: async () => {
      throw new Error('simulated database failure');
    }
  };
  const originalError = console.error;
  console.error = () => {};

  try {
    await withServer(pool, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/usuarios`);

      assert.equal(response.status, 500);
      assert.deepEqual(await response.json(), {
        erro: 'Erro ao listar usuários'
      });
    });
  } finally {
    console.error = originalError;
  }
});

test('POST /usuarios inserts required fields and returns HTTP 201', async () => {
  const calls = [];
  const pool = {
    query: async (sql, params) => {
      calls.push({ sql, params });
      return [{ insertId: 42 }, []];
    }
  };

  await withServer(pool, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: ' Ana ',
        email: ' ana@example.com ',
        data_nascimento: '2000-01-31',
        senha: 'must not be inserted'
      })
    });

    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), {
      id: 42,
      nome: 'Ana',
      email: 'ana@example.com',
      data_nascimento: '2000-01-31'
    });
    assert.deepEqual(calls[0].params, [
      'Ana',
      'ana@example.com',
      '2000-01-31'
    ]);
  });
});

test('POST /usuarios rejects missing or invalid fields with HTTP 400 without querying', async () => {
  let queryCount = 0;
  const pool = {
    query: async () => {
      queryCount += 1;
      return [{ insertId: 42 }, []];
    }
  };

  await withServer(pool, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: 'Ana',
        email: 'not-an-email',
        data_nascimento: '2026-02-31'
      })
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      erro: 'Nome, email e data de nascimento válidos são obrigatórios'
    });
    assert.equal(queryCount, 0);
  });
});

test('POST /usuarios rejects malformed JSON with HTTP 400', async () => {
  const pool = { query: async () => [[], []] };

  await withServer(pool, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"nome":'
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      erro: 'Corpo JSON inválido'
    });
  });
});

test('POST /usuarios returns a stable JSON error with HTTP 500 on insert failure', async () => {
  const pool = {
    query: async () => {
      throw new Error('simulated database failure');
    }
  };
  const originalError = console.error;
  console.error = () => {};

  try {
    await withServer(pool, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: 'Ana',
          email: 'ana@example.com',
          data_nascimento: '2000-01-31'
        })
      });

      assert.equal(response.status, 500);
      assert.deepEqual(await response.json(), {
        erro: 'Erro ao criar usuário'
      });
    });
  } finally {
    console.error = originalError;
  }
});
