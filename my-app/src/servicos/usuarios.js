
function obterUrlBase() {
    const apiUrl = process.env.REACT_APP_API_URL;

    if (!apiUrl) {
        throw new Error('A URL da API não está configurada.');
    }

    try {
        const url = new URL(apiUrl);

        if (
            !['http:', 'https:'].includes(url.protocol)
            || url.username
            || url.password
        ) {
            throw new Error();
        }

        return url.toString().replace(/\/+$/, '');
    } catch {
        throw new Error('A URL da API configurada é inválida.');
    }
}


function dataValida(valor) {
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        return false;
    }

    const timestamp = Date.parse(`${valor}T00:00:00Z`);
    return !Number.isNaN(timestamp)
        && new Date(timestamp).toISOString().slice(0, 10) === valor;
}

async function requisitarJson(url, options, mensagemErro) {
    const response = await fetch(url, options);
    let resultado;

    try {
        resultado = await response.json();
    } catch {
        if (!response.ok) {
            throw new Error(`${mensagemErro} (HTTP ${response.status}).`);
        }
        throw new Error('A resposta do servidor está em formato inválido.');
    }

    if (!response.ok) {
        const mensagem = typeof resultado?.erro === 'string'
            && resultado.erro.trim()
            ? resultado.erro
            : `${mensagemErro} (HTTP ${response.status}).`;
        throw new Error(mensagem);
    }

    return resultado;
}

export async function listarUsuarios() {
    const baseUrl = obterUrlBase();
    const usuarios = await requisitarJson(
        `${baseUrl}/usuarios`,
        undefined,
        'Não foi possível carregar os usuários'
    );

    if (!Array.isArray(usuarios)) {
        throw new Error(
            'A resposta da lista de usuários está em formato inválido.'
        );
    }

    return usuarios;
}

export async function cadastrarUsuario({ nome, email, data_nascimento }) {
    const baseUrl = obterUrlBase();
    const usuario = await requisitarJson(
        `${baseUrl}/usuarios`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, email, data_nascimento })
        },
        'Não foi possível criar o usuário'
    );

    const idValido = typeof usuario?.id === 'number'
        ? Number.isFinite(usuario.id)
        : typeof usuario?.id === 'string' && usuario.id.trim().length > 0;
    if (
        !usuario
        || typeof usuario !== 'object'
        || Array.isArray(usuario)
        || !idValido
        || typeof usuario.nome !== 'string'
        || !usuario.nome.trim()
        || typeof usuario.email !== 'string'
        || !usuario.email.trim()
        || !dataValida(usuario.data_nascimento)
    ) {
        throw new Error(
            'A resposta do cadastro está em formato inválido.'
        );
    }

    return usuario;
}
