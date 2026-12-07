import { useEffect, useState } from 'react';
import Header from '../../Header';
import Footer from '../../Footer';
import { listarUsuarios } from '../../../servicos/usuarios';
import './usuarios.css';

function Usuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {
        let cancelado = false;

        async function carregarUsuarios() {
            try {
                const resultado = await listarUsuarios();
                if (!cancelado) {
                    setUsuarios(resultado);
                }
            } catch (erroRequisicao) {
                if (!cancelado) {
                    setErro(erroRequisicao instanceof Error
                        ? erroRequisicao.message
                        : 'Não foi possível carregar os usuários.');
                }
            } finally {
                if (!cancelado) {
                    setCarregando(false);
                }
            }
        }

        carregarUsuarios();
        return () => {
            cancelado = true;
        };
    }, []);

    return (
        <>
            <Header />
            <main className="usuariosPage" aria-busy={carregando}>
                <h1 className="tituloUsuarios">Usuários</h1>
                {carregando && (
                    <p className="mensagemUsuarios" role="status">
                        Carregando usuários...
                    </p>
                )}
                {!carregando && erro && (
                    <p className="mensagemUsuarios" role="alert">
                        {erro}
                    </p>
                )}
                {!carregando && !erro && usuarios.length === 0 && (
                    <p className="mensagemUsuarios">
                        Nenhum usuário cadastrado.
                    </p>
                )}
                {!carregando && !erro && usuarios.length > 0 && (
                    <div className="usuariosTabelaContainer">
                        <table
                            className="usuariosTabela"
                            aria-label="Lista de usuários"
                        >
                            <thead>
                                <tr>
                                    <th scope="col">Nome</th>
                                    <th scope="col">E-mail</th>
                                    <th scope="col">Data de nascimento</th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuarios.map((usuario) => (
                                    <tr key={usuario.id}>
                                        <td>{usuario.nome}</td>
                                        <td>{usuario.email}</td>
                                        <td>{usuario.data_nascimento}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
            <Footer />
        </>
    );
}

export default Usuarios;
