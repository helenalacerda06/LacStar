import { cadastrarUsuario, listarUsuarios } from './usuarios';

const originalApiUrl = process.env.REACT_APP_API_URL;
const originalFetch = global.fetch;

beforeEach(() => {
    process.env.REACT_APP_API_URL = 'http://localhost:3001/';
    global.fetch = jest.fn();
});

afterEach(() => {
    if (originalApiUrl === undefined) {
        delete process.env.REACT_APP_API_URL;
    } else {
        process.env.REACT_APP_API_URL = originalApiUrl;
    }
    global.fetch = originalFetch;
    jest.restoreAllMocks();
});

test('cadastra usuário usando somente os campos definidos pelo contrato', async () => {
    const usuario = {
        id: 8,
        nome: 'Ana',
        email: 'ana@example.com',
        data_nascimento: '2000-01-31'
    };
    global.fetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => usuario
    });

    await expect(cadastrarUsuario(usuario)).resolves.toEqual(usuario);

    expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/usuarios',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nome: usuario.nome,
                email: usuario.email,
                data_nascimento: usuario.data_nascimento
            })
        }
    );
});

test.each([
    ['id', { nome: 'Ana', email: 'ana@example.com', data_nascimento: '2000-01-31' }],
    ['id inválido', { id: {}, nome: 'Ana', email: 'ana@example.com', data_nascimento: '2000-01-31' }],
    ['nome', { id: 8, email: 'ana@example.com', data_nascimento: '2000-01-31' }],
    ['email', { id: 8, nome: 'Ana', data_nascimento: '2000-01-31' }],
    ['data_nascimento', { id: 8, nome: 'Ana', email: 'ana@example.com' }],
    ['data_nascimento inválida', {
        id: 8,
        nome: 'Ana',
        email: 'ana@example.com',
        data_nascimento: '2026-02-31'
    }]
])('rejeita resposta de cadastro sem o campo obrigatório %s', async (_, body) => {
    global.fetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => body
    });

    await expect(cadastrarUsuario({
        nome: 'Ana',
        email: 'ana@example.com',
        data_nascimento: '2000-01-31'
    })).rejects.toThrow(
        'A resposta do cadastro está em formato inválido.'
    );
});

test('lista usuários pelo endereço-base configurado', async () => {
    const usuarios = [{
        id: 8,
        nome: 'Ana',
        email: 'ana@example.com',
        data_nascimento: '2000-01-31'
    }];
    global.fetch.mockResolvedValue({
        ok: true,
        json: async () => usuarios
    });

    await expect(listarUsuarios()).resolves.toEqual(usuarios);
    expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/usuarios',
        undefined
    );
});

test.each([
    ['http://localhost:3001', 'http://localhost:3001/usuarios'],
    ['https://api.example.test/v1/', 'https://api.example.test/v1/usuarios']
])('usa %s nas operações de cadastro e listagem', async (apiUrl, endpoint) => {
    process.env.REACT_APP_API_URL = apiUrl;
    global.fetch
        .mockResolvedValueOnce({
            ok: true,
            json: async () => []
        })
        .mockResolvedValueOnce({
            ok: true,
            status: 201,
            json: async () => ({
                id: 8,
                nome: 'Ana',
                email: 'ana@example.com',
                data_nascimento: '2000-01-31'
            })
        });

    await expect(listarUsuarios()).resolves.toEqual([]);
    await cadastrarUsuario({
        nome: 'Ana',
        email: 'ana@example.com',
        data_nascimento: '2000-01-31'
    });

    expect(global.fetch.mock.calls.map(([url]) => url)).toEqual([
        endpoint,
        endpoint
    ]);
});

test('usa o conteúdo do erro HTTP retornado pelo backend', async () => {
    global.fetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ erro: 'Nome inválido' })
    });

    await expect(cadastrarUsuario({
        nome: 'Ana',
        email: 'ana@example.com',
        data_nascimento: '2000-01-31'
    })).rejects.toThrow('Nome inválido');
});

test('não mascara erro HTTP com resposta que não contém JSON', async () => {
    global.fetch.mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => {
            throw new SyntaxError('Unexpected token');
        }
    });

    await expect(listarUsuarios()).rejects.toThrow(
        'Não foi possível carregar os usuários (HTTP 500).'
    );
});

test('rejeita resposta de listagem que não seja um array', async () => {
    global.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ usuarios: [] })
    });

    await expect(listarUsuarios()).rejects.toThrow(
        'A resposta da lista de usuários está em formato inválido.'
    );
});

test('rejeita uma resposta de sucesso que não seja JSON válido', async () => {
    global.fetch.mockResolvedValue({
        ok: true,
        json: async () => {
            throw new SyntaxError('Unexpected token');
        }
    });

    await expect(listarUsuarios()).rejects.toThrow(
        'A resposta do servidor está em formato inválido.'
    );
});

test('propaga falhas de rede sem transformá-las em sucesso', async () => {
    global.fetch.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(listarUsuarios()).rejects.toThrow('Failed to fetch');
});

test('informa configuração ausente sem chamar um endereço de fallback', async () => {
    delete process.env.REACT_APP_API_URL;

    await expect(listarUsuarios()).rejects.toThrow(
        'A URL da API não está configurada.'
    );
    await expect(cadastrarUsuario({
        nome: 'Ana',
        email: 'ana@example.com',
        data_nascimento: '2000-01-31'
    })).rejects.toThrow('A URL da API não está configurada.');
    expect(global.fetch).not.toHaveBeenCalled();
});

test('rejeita endereço-base que não seja uma URL HTTP ou HTTPS', async () => {
    process.env.REACT_APP_API_URL = 'javascript:alert(1)';

    await expect(listarUsuarios()).rejects.toThrow(
        'A URL da API configurada é inválida.'
    );
    expect(global.fetch).not.toHaveBeenCalled();
});
