import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Header from './Header';
import { listarUsuarios } from '../servicos/usuarios';

jest.mock('../servicos/usuarios', () => ({
    listarUsuarios: jest.fn()
}));

afterEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
});

test('identifica pelo id local e oferece navegação para a lista', async () => {
    localStorage.setItem('id_usuario', '9');
    listarUsuarios.mockResolvedValue([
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

    render(
        <MemoryRouter initialEntries={['/home']}>
            <Routes>
                <Route path="/home" element={<Header />} />
                <Route path="/usuarios" element={<h1>Usuários</h1>} />
            </Routes>
        </MemoryRouter>
    );

    expect(
        await screen.findByRole('heading', { name: 'Bia / bia@example.com' })
    ).toBeInTheDocument();
    expect(listarUsuarios).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Usuários' }));
    expect(screen.getByRole('heading', { name: 'Usuários' }))
        .toBeInTheDocument();
});

test('informa falha ao carregar o usuário sem usar rota individual', async () => {
    localStorage.setItem('id_usuario', '9');
    listarUsuarios.mockRejectedValue(new Error('HTTP 500'));

    render(
        <MemoryRouter>
            <Header />
        </MemoryRouter>
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
        'Não foi possível carregar os dados do usuário.'
    );
    expect(listarUsuarios).toHaveBeenCalledTimes(1);
});
