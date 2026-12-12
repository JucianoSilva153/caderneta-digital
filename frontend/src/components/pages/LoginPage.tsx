import { useEffect, useRef, useState, type FormEvent } from 'react';
import { validarLogin, type ErrosLogin } from '../features/auth/validarLogin.ts';

type Props = {
  aoEntrar: (email: string, palavraPasse: string) => Promise<string | null>;
};

export default function LoginPage({ aoEntrar }: Props) {
  const [email, setEmail] = useState('');
  const [palavraPasse, setPalavraPasse] = useState('');
  const [erros, setErros] = useState<ErrosLogin>({});
  const [erroServidor, setErroServidor] = useState<string | null>(null);
  const [aEntrar, setAEntrar] = useState(false);

  const refEmail = useRef<HTMLInputElement>(null);
  const refPalavraPasse = useRef<HTMLInputElement>(null);
  const refErroServidor = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (erroServidor) refErroServidor.current?.focus();
  }, [erroServidor]);

  async function submeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const novosErros = validarLogin(email, palavraPasse);
    setErros(novosErros);
    setErroServidor(null);

    if (novosErros.email) {
      refEmail.current?.focus();
      return;
    }
    if (novosErros.palavraPasse) {
      refPalavraPasse.current?.focus();
      return;
    }

    setAEntrar(true);
    const mensagem = await aoEntrar(email, palavraPasse);
    setAEntrar(false);

    if (mensagem) {
      setErroServidor(mensagem);
    }
  }

  function alterarEmail(valor: string) {
    setEmail(valor);
    setErroServidor(null);
    if (erros.email) setErros((atuais) => ({ ...atuais, email: undefined }));
  }

  function alterarPalavraPasse(valor: string) {
    setPalavraPasse(valor);
    setErroServidor(null);
    if (erros.palavraPasse) setErros((atuais) => ({ ...atuais, palavraPasse: undefined }));
  }

  return (
    <main className="pagina-login" id="conteudo-principal">
      <a className="skip-link" href="#formulario-entrar">
        Saltar para o formulário
      </a>

      <div className="login-shell">
        <section className="login-marca" aria-labelledby="titulo-login">
          <div>
            <p className="login-marca-topo">
              <span className="login-instituicao">ISPTEC</span>
              <span className="login-separador" aria-hidden="true" />
              <span className="login-ensino">Ensino Secundário</span>
            </p>

            <h1 id="titulo-login ">Caderneta Digital do Coordenador de Turno</h1>
            

          </div>

          <p className="login-rodape">Dados fictícios · Lei n.º 22/11</p>
        </section>

        <section
          className="login-formulario-painel"
          id="formulario-entrar"
          aria-labelledby="titulo-formulario"
          tabIndex={-1}
        >
          <div className="login-formulario">
            <p className="login-contexto">ISPTEC · Engenharia de Software I</p>
            <h2 id="titulo-formulario">Entrar</h2>
            <p className="login-subtitulo">
              Entre com a sua conta institucional para consultar alunos, turmas e ocorrências.
            </p>

            {erroServidor && (
              <p className="alerta-erro" ref={refErroServidor} role="alert" tabIndex={-1}>
                {erroServidor}
              </p>
            )}

            <form onSubmit={submeter} noValidate>
              <div className="campo">
                <label htmlFor="email">E-mail</label>
                <input
                  ref={refEmail}
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="username"
                  placeholder="nome@isptec.co.ao"
                  value={email}
                  onChange={(evento) => alterarEmail(evento.target.value)}
                  aria-invalid={Boolean(erros.email)}
                  aria-describedby={erros.email ? 'erro-email' : undefined}
                />
                {erros.email && (
                  <p className="mensagem-erro" id="erro-email" role="alert">
                    {erros.email}
                  </p>
                )}
              </div>

              <div className="campo">
                <label htmlFor="palavra-passe">Palavra-passe</label>
                <input
                  ref={refPalavraPasse}
                  id="palavra-passe"
                  name="palavra-passe"
                  type="password"
                  autoComplete="current-password"
                  value={palavraPasse}
                  onChange={(evento) => alterarPalavraPasse(evento.target.value)}
                  aria-invalid={Boolean(erros.palavraPasse)}
                  aria-describedby={erros.palavraPasse ? 'erro-palavra-passe' : undefined}
                />
                {erros.palavraPasse && (
                  <p className="mensagem-erro" id="erro-palavra-passe" role="alert">
                    {erros.palavraPasse}
                  </p>
                )}
              </div>

              <button className="botao-primario" type="submit" disabled={aEntrar} aria-busy={aEntrar}>
                {aEntrar ? 'A entrar…' : 'Entrar'}
              </button>
            </form>

            <p className="login-nota">
              <strong>Autenticação validada pela API.</strong> Ambiente de demonstração — use apenas
              dados fictícios. Se ainda não tiver conta, contacte o administrador.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
