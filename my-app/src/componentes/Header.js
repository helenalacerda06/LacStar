import './Header.css';
import Logo from '../logo.png';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listarUsuarios } from '../servicos/usuarios';

function Header() {
  const [nomeUsuario, setNomeUsuario] = useState(
    localStorage.getItem('nome_usuario') || ''
  );
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  function irParaMinhasAva() {
    navigate('/minhas-ava');
  }

  function irParaHome() {
    navigate('/home');
  }

  function irParaUsuarios() {
    navigate('/usuarios');
  }

  useEffect(() => {
    let cancelado = false;
    const idUsuario = localStorage.getItem('id_usuario');
    if (!idUsuario) {
      return () => {
        cancelado = true;
      };
    }

    async function buscarUsuario() {
      try {
        const usuarios = await listarUsuarios();
        if (cancelado) {
          return;
        }
        const usuario = usuarios.find(
          (item) => item && String(item.id) === idUsuario
        );
        if (!usuario) {
          setErro('Não foi possível encontrar o usuário atual.');
          return;
        }
        setNomeUsuario(typeof usuario.nome === 'string' ? usuario.nome : '');
        setEmail(typeof usuario.email === 'string' ? usuario.email : '');
      } catch {
        if (!cancelado) {
          setErro('Não foi possível carregar os dados do usuário.');
        }
      }
    }

    buscarUsuario();

    return () => {
      cancelado = true;
    };
  }, []);

  return (
    <header className="header">
      <img src={Logo} alt="Logo" className="header-logo" />
      <h3 className="nomeUsuario">
        {nomeUsuario && email ? `${nomeUsuario} / ${email}` : nomeUsuario}
      </h3>
      {erro && <p className="erroUsuario" role="alert">{erro}</p>}
      <nav>
        <button className="buttonHeader" onClick={irParaHome}>
          Início
        </button>
        <button className="buttonHeader" onClick={irParaMinhasAva}>
          Minhas avaliações
        </button>
        <button className="buttonHeader" onClick={irParaUsuarios}>
          Usuários
        </button>
      </nav>
    </header>
  );
}

export default Header;