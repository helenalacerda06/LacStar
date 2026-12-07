import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Cadastro from './cadastrar';
import { cadastrarUsuario } from '../servicos/usuarios';

jest.mock('../servicos/usuarios', () => ({
    cadastrarUsuario: jest.fn()
}));

function renderCadastro() {
    return render(
        <MemoryRouter initialEntries={['/']}>
            <Routes>
                <Route path="/" element={<Cadastro />} />
                <Route path="/home" element={<h1>Início</h1>} />
            </Routes>
        </MemoryRouter>
    );
}

function fillRequiredFields() {
    fireEvent.change(screen.getByLabelText('Nome do usuário'), {
        target: { value: 'Ana' }
    });
    fireEvent.change(screen.getByLabelText('Data de nascimento'), {
        target: { value: '2000-01-31' }
    });
    fireEvent.change(screen.getByLabelText('E-mail'), {
        target: { value: 'ana@example.com' }
    });
}

beforeEach(() => {
    localStorage.clear();
    cadastrarUsuario.mockReset();
    jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
    jest.restoreAllMocks();
});

test('envia os campos aceitos, armazena o usuário e navega após cadastro', async () => {
    cadastrarUsuario.mockResolvedValue({
        id: 8,
        nome: 'Ana',
        email: 'ana@example.com',
        data_nascimento: '2000-01-31'
    });

    renderCadastro();
    expect(screen.queryByLabelText(/senha/i)).not.toBeInTheDocument();
    fillRequiredFields();
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(await screen.findByRole('heading', { name: 'Início' }))
        .toBeInTheDocument();
    expect(cadastrarUsuario).toHaveBeenCalledWith({
        nome: 'Ana',
        email: 'ana@example.com',
        data_nascimento: '2000-01-31'
    });
    expect(localStorage.getItem('id_usuario')).toBe('8');
    expect(localStorage.getItem('nome_usuario')).toBe('Ana');
});

test('mostra erro da API e não navega quando o cadastro falha', async () => {
    cadastrarUsuario.mockRejectedValue(new Error('Dados inválidos'));

    renderCadastro();
    fillRequiredFields();
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
        'Dados inválidos'
    );
    expect(screen.queryByRole('heading', { name: 'Início' }))
        .not.toBeInTheDocument();
    expect(localStorage.getItem('id_usuario')).toBeNull();
});

test('mostra erro de rede sem armazenar dados ou navegar', async () => {
    cadastrarUsuario.mockRejectedValue(new TypeError('Failed to fetch'));

    renderCadastro();
    fillRequiredFields();
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

    await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Não foi possível conectar ao servidor.'
        );
    });
    expect(screen.queryByRole('heading', { name: 'Início' }))
        .not.toBeInTheDocument();
    expect(localStorage.getItem('id_usuario')).toBeNull();
});
