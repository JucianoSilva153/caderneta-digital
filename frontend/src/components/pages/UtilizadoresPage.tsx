import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import {
  atualizarUtilizador,
  criarUtilizador,
  listarUtilizadores,
} from '../features/api/utilizadoresApi.ts';
import {
  ErroApi,
  NOMES_PERFIL,
  type TipoUtilizador,
  type Utilizador,
} from '../features/auth/authApi.ts';

type Props = {
  utilizadorAtualId: string;
};

const PERFIS = Object.keys(NOMES_PERFIL) as TipoUtilizador[];
const TAMANHO_MINIMO = 8;

function mensagemDe(falha: unknown, alternativa: string): string {
  return falha instanceof ErroApi ? falha.message : alternativa;
}

/** Gestão de contas (RF-03). A rota só está acessível ao perfil ADMIN. */
export default function UtilizadoresPage({ utilizadorAtualId }: Props) {
  const [utilizadores, setUtilizadores] = useState<Utilizador[]>([]);
  const [emEdicao, setEmEdicao] = useState<Utilizador | null>(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [palavraPasse, setPalavraPasse] = useState('');
  const [perfil, setPerfil] = useState<TipoUtilizador>('EMPLOYEE');
  const [aCarregar, setACarregar] = useState(true);
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const campoNomeRef = useRef<HTMLInputElement>(null);

  const editaPropriaConta = emEdicao?.id === utilizadorAtualId;
  const ativos = utilizadores.filter((item) => item.active).length;

  const carregar = useCallback(async () => {
    try {
      setUtilizadores(await listarUtilizadores());
    } catch (falha) {
      setErro(mensagemDe(falha, 'Não foi possível carregar os utilizadores.'));
    } finally {
      setACarregar(false);
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  function limparFormulario() {
    setEmEdicao(null);
    setNome('');
    setEmail('');
    setPalavraPasse('');
    setPerfil('EMPLOYEE');
  }

  function editar(utilizador: Utilizador) {
    setEmEdicao(utilizador);
    setNome(utilizador.name);
    setEmail(utilizador.email);
    setPalavraPasse('');
    setPerfil(utilizador.userType);
    setErro(null);
    setMensagem(null);
    campoNomeRef.current?.focus();
  }

  async function submeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    setMensagem(null);

    const dados = { name: nome.trim(), email: email.trim(), userType: perfil };

    if (!dados.name || !dados.email) {
      setErro('Preencha o nome e o e-mail.');
      return;
    }

    if ((!emEdicao || palavraPasse) && palavraPasse.length < TAMANHO_MINIMO) {
      setErro(`A palavra-passe deve ter, pelo menos, ${TAMANHO_MINIMO} caracteres.`);
      return;
    }

    setAGuardar(true);

    try {
      if (emEdicao) {
        await atualizarUtilizador(emEdicao.id, {
          ...dados,
          ...(palavraPasse ? { password: palavraPasse } : {}),
        });
        setMensagem(`Conta de ${dados.name} atualizada.`);
      } else {
        await criarUtilizador({ ...dados, password: palavraPasse });
        setMensagem(`Conta de ${dados.name} criada.`);
      }

      limparFormulario();
      await carregar();
    } catch (falha) {
      setErro(mensagemDe(falha, 'Não foi possível guardar a conta. Tente novamente.'));
    } finally {
      setAGuardar(false);
    }
  }

  async function mudarEstado(utilizador: Utilizador) {
    setErro(null);
    setMensagem(null);

    if (
      utilizador.active &&
      !window.confirm(
        `Desativar a conta de ${utilizador.name}? A sessão termina de imediato e a pessoa deixa de poder entrar. Pode reativar a conta mais tarde.`,
      )
    ) {
      return;
    }

    try {
      await atualizarUtilizador(utilizador.id, { active: !utilizador.active });
      setMensagem(
        `Conta de ${utilizador.name} ${utilizador.active ? 'desativada' : 'reativada'}.`,
      );
      await carregar();
    } catch (falha) {
      setErro(mensagemDe(falha, 'Não foi possível mudar o estado da conta. Tente novamente.'));
    }
  }

  return (
    <PageContainer
      etiqueta="M1 · UTILIZADORES"
      titulo="Utilizadores"
      subtitulo="Crie contas, altere perfis e desative quem já não deve ter acesso."
      acoes={
        <span className="chip chip-neutro">
          {ativos} ativos · {utilizadores.length - ativos} desativados
        </span>
      }
    >
      {mensagem && (
        <p className="aviso-accoes" role="status">
          {mensagem}
        </p>
      )}

      {erro && (
        <p className="aviso-accoes" role="alert">
          {erro}
        </p>
      )}

      <div className="grelha-12">
        <section className="col-4 cartao" aria-labelledby="formulario-utilizador">
          <div className="cartao-cabecalho">
            <h2 id="formulario-utilizador">{emEdicao ? 'Editar conta' : 'Nova conta'}</h2>
            <span className="etiqueta-mono">CONTA</span>
          </div>

          <form className="formulario-simples" onSubmit={submeter} noValidate>
            <div className="campo-app">
              <label htmlFor="utilizador-nome">Nome</label>
              <input
                id="utilizador-nome"
                ref={campoNomeRef}
                type="text"
                autoComplete="off"
                maxLength={120}
                value={nome}
                onChange={(evento) => setNome(evento.target.value)}
                required
              />
            </div>

            <div className="campo-app">
              <label htmlFor="utilizador-email">E-mail</label>
              <input
                id="utilizador-email"
                type="email"
                autoComplete="off"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                placeholder="nome@escola.ao"
                required
              />
            </div>

            <div className="campo-app">
              <label htmlFor="utilizador-perfil">Perfil</label>
              <select
                id="utilizador-perfil"
                value={perfil}
                disabled={editaPropriaConta}
                aria-describedby={editaPropriaConta ? 'utilizador-perfil-ajuda' : undefined}
                onChange={(evento) => setPerfil(evento.target.value as TipoUtilizador)}
              >
                {PERFIS.map((item) => (
                  <option key={item} value={item}>
                    {NOMES_PERFIL[item]}
                  </option>
                ))}
              </select>
              {editaPropriaConta && (
                <span id="utilizador-perfil-ajuda" className="texto-secundario mini">
                  Só outro administrador pode mudar o seu perfil.
                </span>
              )}
            </div>

            <div className="campo-app">
              <label htmlFor="utilizador-palavra-passe">
                {emEdicao ? 'Nova palavra-passe (opcional)' : 'Palavra-passe'}
              </label>
              <input
                id="utilizador-palavra-passe"
                type="password"
                autoComplete="new-password"
                value={palavraPasse}
                aria-describedby="utilizador-palavra-passe-ajuda"
                onChange={(evento) => setPalavraPasse(evento.target.value)}
                required={!emEdicao}
              />
              <span id="utilizador-palavra-passe-ajuda" className="texto-secundario mini">
                {emEdicao
                  ? 'Deixe em branco para manter a atual.'
                  : `Pelo menos ${TAMANHO_MINIMO} caracteres.`}
              </span>
            </div>

            <div className="formulario-acoes">
              <button
                type="submit"
                className="botao-acao botao-acao-primario largura-total"
                disabled={aGuardar}
              >
                <Icone nome="verificado" tamanho={18} />
                {aGuardar ? 'A guardar…' : emEdicao ? 'Guardar alterações' : 'Criar conta'}
              </button>
              {emEdicao && (
                <button type="button" className="botao-texto" onClick={limparFormulario}>
                  Cancelar edição
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="col-8 cartao cartao-tabela" aria-labelledby="lista-utilizadores">
          <div className="cartao-cabecalho cartao-cabecalho-padded">
            <h2 id="lista-utilizadores">Contas registadas</h2>
            <span className="texto-secundario pequeno">
              {aCarregar ? 'A carregar…' : `${utilizadores.length} contas`}
            </span>
          </div>

          {aCarregar ? (
            <div className="estado-vazio" aria-live="polite">
              <p role="status">A obter as contas…</p>
            </div>
          ) : (
            <div className="tabela-wrap">
              <table className="tabela tabela-utilizadores">
                <caption className="sr-only">Contas registadas</caption>
                <thead>
                  <tr>
                    <th scope="col">Utilizador</th>
                    <th scope="col">Perfil</th>
                    <th scope="col">Estado</th>
                    <th scope="col" className="texto-direita">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {utilizadores.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                        <br />
                        <span className="texto-secundario pequeno">{item.email}</span>
                      </td>
                      <td>{NOMES_PERFIL[item.userType]}</td>
                      <td>
                        <span className={`chip ${item.active ? 'chip-sucesso' : 'chip-neutro'}`}>
                          {item.active ? 'Ativa' : 'Desativada'}
                        </span>
                      </td>
                      <td>
                        <div className="tabela-acoes">
                          <button
                            type="button"
                            className="botao-acao botao-acao-pequeno botao-acao-neutro"
                            aria-label={`Editar ${item.name}`}
                            onClick={() => editar(item)}
                          >
                            <Icone nome="editar" tamanho={14} />
                            Editar
                          </button>
                          {item.id === utilizadorAtualId ? (
                            <span className="texto-secundario pequeno">A sua conta</span>
                          ) : (
                            <button
                              type="button"
                              className="botao-acao botao-acao-pequeno botao-acao-secundario"
                              aria-label={`${item.active ? 'Desativar' : 'Reativar'} ${item.name}`}
                              onClick={() => void mudarEstado(item)}
                            >
                              <Icone nome={item.active ? 'fechar' : 'verificado'} tamanho={14} />
                              {item.active ? 'Desativar' : 'Reativar'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
