import { useEffect, useMemo, useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import { listarAlunos } from '../features/api/alunosApi.ts';
import { listarTurmas } from '../features/api/turmasApi.ts';
import { listarOcorrencias } from '../features/api/ocorrenciasApi.ts';
import { iniciais, type Aluno, type Ocorrencia, type Turma } from '../features/api/tipos.ts';
import { ErroApi, type TipoUtilizador } from '../features/auth/authApi.ts';

type Props = {
  turmaInicial?: string;
  perfil: TipoUtilizador;
};

/** Máximo aceite por `GET /api/student` e por `GET /api/incident`. */
const LIMITE_ALUNOS = 100;

function formatarData(dataIso: string): string {
  const data = new Date(dataIso);
  return Number.isNaN(data.getTime()) ? '—' : data.toLocaleDateString('pt-PT');
}

export default function StudentsPage({ turmaInicial, perfil }: Props) {
  const podeCriar = perfil === 'ADMIN' || perfil === 'COORDINATOR';
  // `/class` e `/incident` estão reservados a ADMIN/COORDINATOR; para EMPLOYEE
  // evitam-se pedidos que a API recusaria e mostram-se colunas neutras.
  const podeConsultarTurmas = perfil !== 'EMPLOYEE';
  const podeConsultarDisciplina = perfil !== 'EMPLOYEE';

  const [pesquisa, setPesquisa] = useState('');
  const [turma, setTurma] = useState(turmaInicial ?? '');
  const [estado, setEstado] = useState('');
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [total, setTotal] = useState(0);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [aCarregarMais, setACarregarMais] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    setTurma(turmaInicial ?? '');
  }, [turmaInicial]);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      setErro(null);

      try {
        const respostaAlunos = await listarAlunos({ limit: LIMITE_ALUNOS });
        if (!ativo) return;
        setAlunos(respostaAlunos.data);
        setTotal(respostaAlunos.total);
      } catch (falha) {
        if (!ativo) return;
        setErro(
          falha instanceof ErroApi
            ? falha.message
            : 'Não foi possível carregar a lista de alunos.',
        );
        setCarregando(false);
        return;
      }

      const [turmasOuErro, ocorrenciasOuErro] = await Promise.allSettled([
        podeConsultarTurmas ? listarTurmas() : Promise.resolve(null),
        podeConsultarDisciplina ? listarOcorrencias() : Promise.resolve(null),
      ]);

      if (!ativo) return;

      if (turmasOuErro.status === 'fulfilled' && turmasOuErro.value) {
        setTurmas(turmasOuErro.value.data);
      }
      if (ocorrenciasOuErro.status === 'fulfilled' && ocorrenciasOuErro.value) {
        setOcorrencias(ocorrenciasOuErro.value);
      }

      setCarregando(false);
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [podeConsultarTurmas, podeConsultarDisciplina]);

  async function carregarMais() {
    const proximaPagina = Math.floor(alunos.length / LIMITE_ALUNOS) + 1;
    setACarregarMais(true);
    setErro(null);

    try {
      const resposta = await listarAlunos({ page: proximaPagina, limit: LIMITE_ALUNOS });
      setAlunos((atuais) => {
        const existentes = new Set(atuais.map((aluno) => aluno.id));
        return [...atuais, ...resposta.data.filter((aluno) => !existentes.has(aluno.id))];
      });
      setTotal(resposta.total);
    } catch (falha) {
      setErro(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível carregar mais alunos.',
      );
    } finally {
      setACarregarMais(false);
    }
  }

  const turmasPorId = useMemo(() => {
    const mapa = new Map<string, Turma>();
    turmas.forEach((item) => mapa.set(item.id, item));
    return mapa;
  }, [turmas]);

  const resumoPorAluno = useMemo(() => {
    const mapa = new Map<string, { total: number; ativas: number; ultima?: string }>();

    for (const ocorrencia of ocorrencias) {
      for (const vinculo of ocorrencia.incidentStudents) {
        const atual = mapa.get(vinculo.studentId) ?? { total: 0, ativas: 0 };
        atual.total += 1;
        if (ocorrencia.status === 'PENDING') atual.ativas += 1;

        if (!atual.ultima || new Date(ocorrencia.date) > new Date(atual.ultima)) {
          atual.ultima = ocorrencia.date;
        }

        mapa.set(vinculo.studentId, atual);
      }
    }

    return mapa;
  }, [ocorrencias]);

  const lista = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    return alunos.filter((aluno) => {
      const turmaDoAluno = turmasPorId.get(aluno.classId);
      const resumo = resumoPorAluno.get(aluno.id);
      const estadoAluno = resumo && resumo.ativas > 0 ? 'Em acompanhamento' : 'Regular';

      const correspondeAoTermo =
        !termo ||
        `${aluno.name} ${aluno.processNumber} ${turmaDoAluno?.name ?? ''} ${
          turmaDoAluno?.grade.name ?? ''
        }`
          .toLowerCase()
          .includes(termo);

      return (
        correspondeAoTermo &&
        (!turma || aluno.classId === turma) &&
        (!estado || estadoAluno === estado)
      );
    });
  }, [alunos, pesquisa, turma, estado, turmasPorId, resumoPorAluno]);

  function limparFiltros() {
    setPesquisa('');
    setTurma('');
    setEstado('');
  }

  const emAcompanhamento = useMemo(
    () => alunos.filter((aluno) => (resumoPorAluno.get(aluno.id)?.ativas ?? 0) > 0).length,
    [alunos, resumoPorAluno],
  );

  return (
    <PageContainer
      etiqueta="M3 · ALUNOS"
      titulo="Alunos"
      subtitulo="Registo de alunos matriculados e acompanhamento disciplinar, com dados da base de dados da escola."
      acoes={
        <div className="acoes-cabecalho">
          <span className="chip chip-neutro">
            Total: {total} {total === 1 ? 'aluno' : 'alunos'}
          </span>
          {podeConsultarDisciplina ? (
            <span className="chip chip-erro">
              {emAcompanhamento} com ocorrências ativas
            </span>
          ) : (
            <span className="chip chip-neutro">Estado disciplinar restrito</span>
          )}
          {podeCriar && (
            <a className="botao-acao botao-acao-primario" href="#/alunos/novo">
              <Icone nome="add" tamanho={18} />
              Novo aluno
            </a>
          )}
        </div>
      }
    >
      {erro && (
        <p className="aviso-accoes" role="alert">
          {erro}
        </p>
      )}

      <section className="cartao cartao-filtros" aria-label="Pesquisa e filtros de alunos">
        <div className="campo-pesquisa">
          <Icone nome="pesquisar" tamanho={18} />
          <label className="sr-only" htmlFor="pesquisa-alunos">
            Pesquisar alunos
          </label>
          <input
            id="pesquisa-alunos"
            type="search"
            placeholder="Filtrar por nome, n.º de processo ou turma..."
            value={pesquisa}
            onChange={(evento) => setPesquisa(evento.target.value)}
          />
        </div>

        {podeConsultarTurmas && (
          <div className="filtro-campo">
            <label htmlFor="alunos-turma">Turma</label>
            <select
              id="alunos-turma"
              value={turma}
              onChange={(evento) => setTurma(evento.target.value)}
            >
              <option value="">Todas as turmas</option>
              {turmas.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {podeConsultarDisciplina && (
          <div className="filtro-campo">
            <label htmlFor="alunos-estado">Estado</label>
            <select
              id="alunos-estado"
              value={estado}
              onChange={(evento) => setEstado(evento.target.value)}
            >
              <option value="">Todos</option>
              <option value="Regular">Regular</option>
              <option value="Em acompanhamento">Em acompanhamento</option>
            </select>
          </div>
        )}

        {!podeConsultarTurmas && (
          <p className="texto-secundario pequeno">
            A turma e o estado disciplinar estão reservados a administradores e
            coordenadores. Pode pesquisar por nome ou n.º de processo e abrir a ficha
            de cada aluno.
          </p>
        )}

        <button type="button" className="botao-texto" onClick={limparFiltros}>
          <Icone nome="fechar" tamanho={16} />
          Limpar filtros
        </button>
      </section>

      <section className="cartao cartao-tabela" aria-labelledby="tabela-alunos">
        <div className="cartao-cabecalho cartao-cabecalho-padded">
          <h2 id="tabela-alunos" className="texto-secundario pequeno forte">
            {carregando
              ? 'A carregar alunos…'
              : `${lista.length} ${lista.length === 1 ? 'aluno apresentado' : 'alunos apresentados'}`}
          </h2>
          <span className="texto-secundario pequeno">
            Ordenar por: <strong>Nome (A-Z)</strong>
          </span>
        </div>

        <div className="tabela-wrap">
          <table className="tabela tabela-alunos">
            <caption className="sr-only">Lista de alunos matriculados</caption>
            <thead>
              <tr>
                <th scope="col">Aluno / processo</th>
                <th scope="col">Turma e curso</th>
                <th scope="col">Encarregado de educação</th>
                <th scope="col">Estado disciplinar</th>
                <th scope="col">Última ocorrência</th>
                <th scope="col" className="texto-direita">
                  Ação
                </th>
              </tr>
            </thead>
            <tbody>
              {lista.map((aluno) => {
                const turmaDoAluno = turmasPorId.get(aluno.classId);
                const resumo = resumoPorAluno.get(aluno.id);
                const estadoAluno = resumo && resumo.ativas > 0 ? 'Em acompanhamento' : 'Regular';

                return (
                  <tr key={aluno.id}>
                    <td>
                      <div className="celula-identidade">
                        <span className="avatar avatar-pequeno" aria-hidden="true">
                          {iniciais(aluno.name)}
                        </span>
                        <div>
                          <strong>{aluno.name}</strong>
                          <span className="mono pequeno texto-secundario">
                            Proc. {aluno.processNumber}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      {podeConsultarTurmas ? (
                        <>
                          <strong>{turmaDoAluno?.name ?? 'Sem turma'}</strong>
                          <span className="texto-secundario pequeno bloco">
                            {turmaDoAluno?.grade.name ?? 'Curso não disponível'}
                          </span>
                        </>
                      ) : (
                        <span className="texto-secundario pequeno">
                          Turma restrita ao seu perfil
                        </span>
                      )}
                    </td>
                    <td>
                      <span className="texto-secundario pequeno">
                        Disponível na ficha do aluno
                      </span>
                    </td>
                    <td>
                      {podeConsultarDisciplina ? (
                        <span className={classeChip(estadoAluno)}>{estadoAluno}</span>
                      ) : (
                        <span className="chip chip-neutro">Restrito</span>
                      )}
                    </td>
                    <td>
                      {podeConsultarDisciplina ? (
                        resumo?.ultima ? (
                          <span className="mono pequeno">{formatarData(resumo.ultima)}</span>
                        ) : (
                          <span className="texto-secundario pequeno">Nenhuma registada</span>
                        )
                      ) : (
                        <span className="texto-secundario pequeno">
                          Disponível para administradores e coordenadores
                        </span>
                      )}
                    </td>
                    <td className="texto-direita">
                      <a className="ligacao-acao" href={`#/alunos/${encodeURIComponent(aluno.id)}`}>
                        Abrir ficha
                        <Icone nome="avancar" tamanho={16} />
                      </a>
                    </td>
                  </tr>
                );
              })}

              {!carregando && lista.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="estado-vazio compacto">
                      <Icone nome="pesquisar" tamanho={26} />
                      <p>Nenhum aluno corresponde aos filtros aplicados.</p>
                      <button type="button" className="botao-acao botao-acao-secundario" onClick={limparFiltros}>
                        Restaurar listagem
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="tabela-rodape">
          <span className="texto-secundario pequeno">
            {lista.length > 0 ? (
              <>
                A mostrar <span className="mono">1</span> a <span className="mono">{lista.length}</span>{' '}
                de <span className="mono">{total}</span> alunos
              </>
            ) : (
              'Nenhum aluno apresentado'
            )}
          </span>
          {alunos.length < total && (
            <button
              type="button"
              className="botao-acao botao-acao-secundario botao-acao-pequeno"
              onClick={() => void carregarMais()}
              disabled={aCarregarMais}
            >
              {aCarregarMais ? 'A carregar…' : 'Carregar mais alunos'}
            </button>
          )}
          <span className="mono pequeno texto-secundario">ISPTEC · DADOS DA API</span>
        </div>
      </section>
    </PageContainer>
  );
}
