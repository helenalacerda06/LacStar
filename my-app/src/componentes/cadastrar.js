
import logo from '../lacStarLogo.png'
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import './cadastrar.css'
import Erro from '../erro.svg';
import { cadastrarUsuario } from '../servicos/usuarios';

function Cadastro() {
    const navigate = useNavigate();
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [data_nascimento, setData_nascimento] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function Cadastrar(event) {
        event.preventDefault();
        setErro("");
        setCarregando(true);

        try {
            const resultado = await cadastrarUsuario({
                nome: nome.trim(),
                email: email.trim(),
                data_nascimento
            });

            localStorage.setItem("id_usuario", resultado.id);
            localStorage.setItem("nome_usuario", resultado.nome);
            navigate("/home");
        } catch (erroRequisicao) {
            console.error("Erro no cadastro:", erroRequisicao);
            setErro(erroRequisicao instanceof TypeError
                ? "Não foi possível conectar ao servidor. Verifique se a API está iniciada."
                : erroRequisicao.message || "Não foi possível criar a conta.");
        } finally{
            setCarregando(false)
        }
    }



    return (
        <main>
            <article className="containerCadastro">
                <h1 className='tituloCa'>Cadastrar</h1>
                <section className='ladoUm' aria-label='Identidade visual'>
                    <img className='logo' src={logo} alt='LacStar' />
                </section>

                <section className='ladoDois' aria-label='Dados de cadastro'>
                    <form className="form" onSubmit={Cadastrar}>
                        <label className='label' htmlFor='nome'>Nome do usuário</label>
                        <input
                            className="input"
                            placeholder='Seu nome'
                            id='nome'
                            type='text'
                            required
                            value={nome}
                            onChange={(event) => setNome(event.target.value)}
                        />
                        <label className="label" htmlFor='aniversario'>Data de nascimento</label>
                        <input
                            className="input"
                            id='aniversario'
                            type="date"
                            required
                            value={data_nascimento}
                            onChange={(event) => setData_nascimento(event.target.value)}
                        />
                        <label className='label' htmlFor='email'>E-mail</label>
                        <input
                            className="input"
                            placeholder='seuemail@exemplo.com'
                            id='email'
                            type='email'
                            required
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                        <div className='buttons'>
                            <button className='buttonCa' type='submit' disabled={carregando}>
                            {carregando ? "Carregando..." : "Cadastrar"}
                        </button>
                        <nav className='buttonLo'>
                            <Link to="/login" className='buttonLo'>Já tenho uma conta</Link>
                            </nav>
                        </div>
                    </form>
                </section>
            </article>
            {erro &&
                <div className="mensagemErro" role="alert">
                    <h5 className="tituloErro">{erro}</h5>
                    <img className="imagemErro" src={Erro} alt="Imagem de erro" />
                </div>}
        </main>
        
        
    )
}
export default Cadastro;