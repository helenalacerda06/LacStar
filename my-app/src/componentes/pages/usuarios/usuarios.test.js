import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import Usuarios from './usuarios';
import { listarUsuarios } from '../../../servicos/usuarios';

jest.mock('../../Header', () => () => null);
jest.mock('../../Footer', () => () => null);
jest.mock('../../../servicos/usuarios', () => ({
    listarUsuarios: jest.fn()
}));

afterEach(() => {
    jest.clearAllMocks();
});

test('exibe carregamento e todos os usuários retornados', async () => {
    let resolver;
    listarUsuarios.mockReturnValue(new Promise((resolve) => {
        resolver = resolve;
    }));

    render(<Usuarios />);

    expect(screen.getByRole('status')).toHaveTextContent(
        'Carregando usuários...'
    );

    resolver([
        {
            id: 8,
            nome: 'Ana',
            email: 'ana@example.com',
            data_nascimento: '2000-01-31'
        },
        {
            id: 9,
            nome: 'Bia',
            email: 'bia@example.com',
            data_nascimento: '1998-12-24'
        }
    ]);

    const tabela = await screen.findByRole('table', {
        name: 'Lista de usuários'
    });
    expect(within(tabela).getAllByRole('row')).toHaveLength(3);
    expect(within(tabela).getByText('Ana')).toBeInTheDocument();
    expect(within(tabela).getByText('ana@example.com')).toBeInTheDocument();
    expect(within(tabela).getByText('2000-01-31')).toBeInTheDocument();
    expect(within(tabela).getByText('Bia')).toBeInTheDocument();
    expect(within(tabela).getByText('bia@example.com')).toBeInTheDocument();
    expect(within(tabela).getByText('1998-12-24')).toBeInTheDocument();
});

test('distingue uma lista vazia de um erro', async () => {
    listarUsuarios.mockResolvedValue([]);

    render(<Usuarios />);

    expect(
        await screen.findByText('Nenhum usuário cadastrado.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test.each([
    ['erro HTTP', new Error('Erro ao carregar via HTTP')],
    ['erro de rede', new TypeError('Falha de rede')],
    ['resposta inválida', new Error('Resposta em formato inválido')]
])('anuncia %s sem apresentar uma lista vazia', async (_, erro) => {
    listarUsuarios.mockRejectedValue(erro);

    render(<Usuarios />);

    expect(await screen.findByRole('alert')).toHaveTextContent(erro.message);
    expect(
        screen.queryByText('Nenhum usuário cadastrado.')
    ).not.toBeInTheDocument();
});
