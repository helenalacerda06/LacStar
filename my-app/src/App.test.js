import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

jest.mock('./componentes/pages/inicio/home', () => () => null);
jest.mock('./componentes/pages/criarAvaliacao/criarAvaliacao', () => () => null);
jest.mock('./componentes/login', () => () => null);
jest.mock('./componentes/cadastrar', () => () => null);
jest.mock('./componentes/pages/minhasAva/minhasAva', () => () => null);

jest.mock('./servicos/usuarios', () => ({
    listarUsuarios: jest.fn().mockResolvedValue([]),
    cadastrarUsuario: jest.fn()
}));

test('renderiza a página de usuários na rota /usuarios', async () => {
    render(
        <MemoryRouter initialEntries={['/usuarios']}>
            <App />
        </MemoryRouter>
    );

    expect(
        await screen.findByRole('heading', { name: 'Usuários' })
    ).toBeInTheDocument();
});
