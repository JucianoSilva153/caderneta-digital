import { useEffect, useMemo, useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import { listarOcorrencias } from '../features/api/ocorrenciasApi.ts';
import { listarTurmas } from '../features/api/turmasApi.ts';
import {
  NOMES_ESTADO,
  NOMES_GRAVIDADE,
  iniciais,
  type Ocorrencia,
  type Turma,
} from '../features/api/tipos.ts';
import { ErroApi, type TipoUtilizador } from '../features/auth/authApi.ts';

type Props = {
  perfil: TipoUtilizador;
};

type Periodo = 'hoje' | '7' | '30';

const MS_POR_DIA = 86_400_000;

function diferencaEmDias(dataIso: string): number {
  const registo = new Date(dataIso);
  if (Number.isNaN(registo.getTime())) return Number.POSITIVE_INFINITY;

  const hoje = new Date();
  const meiaNoiteHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const meiaNoiteRegisto = new Date(
    registo.getFullYear(),
    registo.getMonth(),
    registo.getDate(),
  );

  return Math.round((meiaNoiteHoje.getTime() - meiaNoiteRegisto.getTime()) / MS_POR_DIA);
}

function formatarData(dataIso: string): string {
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return '—';
  return data.toLocaleDateString('pt-PT');
}

function formatarHora(dataIso: string): string {
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return '';
  return data.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
}

function resumir(texto: string, limite = 90): string {
  return texto.length > limite ? `${texto.slice(0, limite).trimEnd()}…` : texto;
}

export default function OccurrencesPage({ perfil }: Props) {
  const [periodo, setPeriodo] = useState<Periodo>('7');
  const [turma, setTurma] = useState('');
  const [estado, setEstado] = useState('');
  const [gravidade, setGravidade] = useState('');
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [restrito, setRestrito] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      setErro(null);
      setRestrito(false);

      const [ocorrenciasOuErro, turmasOuErro] = await Promise.allSettled([
        listarOcorrencias(),
        // A listagem de turmas também está reservada a ADMIN/COORDINATOR; o
        // perfil EMPLOYEE nem chega a mostrar os filtros.
        perfil === 'EMPLOYEE' ? Promise.resolve(null) : listarTurmas(),
      ]);

      if (!ativo) return;

      if (turmasOuErro.status === 'fulfilled' && turmasOuErro.value) {
        setTurmas(turmasOuErro.value.data);
      }

      if (ocorrenciasOuErro.status === 'rejected') {
        const falha = ocorrenciasOuErro.reason;

        if (falha instanceof ErroApi && falha.estado === 403) {
          setRestrito(true);
        } else {
          setErro(
            falha instanceof ErroApi
              ? falha.message
              : 'Não foi possível carregar as ocorrências.',
          );
        }
      } else {
        setOcorrencias(ocorrenciasOuErro.value);
      }

      setCarregando(false);
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [perfil]);

  const nomesTurmas = useMemo(() => {
    const mapa = new Map<string, string>();
    turmas.forEach((item) => mapa.set(item.id, item.name));
    return mapa;
  }, [turmas]);

  const lista = useMemo(() => {
    return ocorrencias.filter((ocorrencia) => {
      const dias = diferencaEmDias(ocorrencia.date);
      const dentroDoPeriodo =
        periodo === 'hoje' ? dias === 0 : dias <= Number(periodo);

      const turmasDaOcorrencia = new Set(
        ocorrencia.incidentStudents.map((item) => item.classId),
      );

      return (
        dentroDoPeriodo &&
        (!turma || turmasDaOcorrencia.has(turma)) &&
        (!estado || ocorrencia.status === estado) &&
        (!gravidade || ocorrencia.severity === gravidade)
      );
    });
  }, [ocorrencias, periodo, turma, estado, gravidade]);

  const registadas = ocorrencias.filter((item) => item.status === 'PENDING').length;
  const concluidas = ocorrencias.filter((item) => item.status === 'RESOLVED').length;

  const turmasComOcorrencias = useMemo(() => {
    const contagem = new Map<string, number>();

    for (const ocorrencia of ocorrencias) {
      const ids = new Set(ocorrencia.incidentStudents.map((item) => item.classId));
      for (const id of ids) contagem.set(id, (contagem.get(id) ?? 0) + 1);
    }

    return [...contagem.entries()]
      .map(([id, total]) => ({ nome: nomesTurmas.get(id) ?? 'Turma sem nome', total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 4);
  }, [ocorrencias, nomesTurmas]);

  function limparFiltros() {
    setTurma('');
    setEstado('');
    setGravidade('');
    setPeriodo('7');
  }

  return (
    <PageContainer
      etiqueta="M3 · OCORRÊNCIAS"
      titulo="Ocorrências"
      subtitulo="Acompanhe as ocorrências registadas no turno, com os dados gravados na base de dados da escola."
      acoes={
        restrito ? undefined : (
          <div className="acoes-cabecalho">
          <div className="segmentado" role="group" aria-label="Período">
            {(
              [
                ['hoje', 'Hoje'],
                ['7', '7 dias'],
                ['30', '30 dias'],
              ] as const
            ).map(([valor, rotulo]) => (
              <button
                key={valor}
                type="button"
                aria-pressed={periodo === valor}
                onClick={() => setPeriodo(valor)}
              >
                {rotulo}
              </button>
            ))}
          </div>

          <a
            className="botao-acao botao-acao-primario acao-movel"
            href="#/ocorrencias/nova"
          >
            <Icone nome="add" tamanho={18} />
            Nova ocorrência
          </a>
          </div>
        )
      }
    >
      {restrito && (
        <section className="cartao estado-vazio" aria-live="polite">
          <Icone nome="aviso" tamanho={34} />
          <h2>Consulta de ocorrências restrita</h2>
          <p>
            A listagem e a abertura de ocorrências estão reservadas a administradores e
            coordenadores. O seu perfil continua a poder registar ocorrências e consultar alunos e
            relatórios.
          </p>
          <a className="botao-acao botao-acao-primario" href="#/ocorrencias/nova">
            <Icone nome="add" tamanho={18} />
            Registar ocorrência
          </a>
        </section>
      )}

      {!restrito && (
        <>
      <div className="filtros" role="group" aria-label="Filtros de ocorrências">
        <div className="filtro-campo">
          <label htmlFor="filtro-turma">Turma</label>
          <select id="filtro-turma" value={turma} onChange={(evento) => setTurma(evento.target.value)}>
            <option value="">Todas as turmas</option>
            {turmas.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="filtro-estado">Estado</label>
          <select id="filtro-estado" value={estado} onChange={(evento) => setEstado(evento.target.value)}>
            <option value="">Todos</option>
            <option value="PENDING">Registada</option>
            <option value="RESOLVED">Concluída</option>
            <option value="REJECTED">Cancelada</option>
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="filtro-gravidade">Gravidade</label>
          <select
            id="filtro-gravidade"
            value={gravidade}
            onChange={(evento) => setGravidade(evento.target.value)}
          >
            <option value="">Todas</option>
            <option value="LOW">Leve</option>
            <option value="MEDIUM">Média</option>
            <option value="HIGH">Grave</option>
          </select>
        </div>

        <button type="button" className="botao-texto" onClick={limparFiltros}>
          Limpar filtros
        </button>
      </div>

      {erro && (
        <p className="aviso-accoes" role="alert">
          {erro}
        </p>
      )}

      <div className="grelha-12">
        <section className="col-8 cartao cartao-lista" aria-labelledby="lista-ocorrencias">
          <div className="cartao-cabecalho cartao-cabecalho-padded">
            <h2 id="lista-ocorrencias">
              {carregando
                ? 'A carregar ocorrências…'
                : `${lista.length} ${lista.length === 1 ? 'ocorrência' : 'ocorrências'}`}
            </h2>
            <span className="texto-secundario pequeno">
              <Icone nome="relogio" tamanho={16} />
              Mais recentes primeiro
            </span>
          </div>

          {carregando ? (
            <div className="estado-vazio">
              <p role="status">A obter os registos da API…</p>
            </div>
          ) : lista.length === 0 ? (
            <div className="estado-vazio">
              <Icone nome="pesquisar" tamanho={28} />
              <p>Nenhuma ocorrência corresponde aos filtros aplicados.</p>
              <button type="button" className="botao-acao botao-acao-secundario" onClick={limparFiltros}>
                Restaurar listagem
              </button>
            </div>
          ) : (
            <ul className="lista-ocorrencias">
              {lista.map((ocorrencia) => {
                const nomes = [
                  ...new Set(
                    ocorrencia.incidentStudents.map(
                      (item) => nomesTurmas.get(item.classId) ?? 'Sem turma',
                    ),
                  ),
                ];

                return (
                  <li key={ocorrencia.id} className="ocorrencia-linha">
                    <div className="ocorrencia-identidade">
                      <span className="ocorrencia-tile tile-destaque" aria-hidden="true">
                        <Icone nome="forum" tamanho={20} />
                      </span>
                      <div className="ocorrencia-texto">
                        <span className="ocorrencia-titulo">
                          {resumir(ocorrencia.description)}
                        </span>
                        <span className="ocorrencia-meta">
                          #{ocorrencia.id.slice(0, 8)} · {nomes.join(' · ') || 'Sem turma'} ·{' '}
                          {formatarData(ocorrencia.date)} {formatarHora(ocorrencia.date)}
                        </span>
                      </div>
                    </div>

                    <div className="ocorrencia-lado">
                      <span className={classeChip(NOMES_ESTADO[ocorrencia.status])}>
                        {NOMES_ESTADO[ocorrencia.status]}
                      </span>
                      <span className="avatares" aria-hidden="true">
                        {ocorrencia.incidentStudents.slice(0, 3).map((item) => (
                          <span key={item.id} className="avatar-mini">
                            {iniciais(item.student.name)}
                          </span>
                        ))}
                      </span>
                      <a
                        className="ligacao-acao ocorrencia-acao"
                        href={`#/ocorrencias/${encodeURIComponent(ocorrencia.id)}`}
                      >
                        Abrir ocorrência
                        <Icone nome="abrir" tamanho={14} />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside className="col-4 pilha" aria-label="Resumo do turno">
          <section className="cartao" aria-labelledby="resumo-turno">
            <h2 id="resumo-turno" className="titulo-cartao">
              Resumo do turno
            </h2>
            <dl className="lista-resumo">
              <div>
                <dt>Ocorrências registadas</dt>
                <dd className="mono forte">{ocorrencias.length}</dd>
              </div>
              <div>
                <dt>Registadas (por resolver)</dt>
                <dd className="mono forte texto-info">{registadas}</dd>
              </div>
              <div>
                <dt>Concluídas</dt>
                <dd className="mono forte texto-sucesso">{concluidas}</dd>
              </div>
            </dl>
          </section>

          <section className="cartao" aria-labelledby="turmas-ocorrencias">
            <div className="cartao-cabecalho-simples">
              <h2 id="turmas-ocorrencias" className="titulo-cartao">
                Turmas com ocorrências
              </h2>
            </div>

            {turmasComOcorrencias.length === 0 ? (
              <p className="texto-secundario pequeno">Sem ocorrências registadas.</p>
            ) : (
              <ul className="lista-contactos">
                {turmasComOcorrencias.map((item) => (
                  <li key={item.nome}>
                    <span className="linha-contacto">
                      <Icone nome="turmas" tamanho={17} />
                      <strong>{item.nome}</strong>
                    </span>
                    <span className="mono pequeno texto-secundario">
                      {item.total} {item.total === 1 ? 'ocorrência' : 'ocorrências'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="cartao" aria-labelledby="gravidades">
            <h2 id="gravidades" className="titulo-cartao">
              Distribuição por gravidade
            </h2>
            <dl className="lista-resumo">
              {(['LOW', 'MEDIUM', 'HIGH'] as const).map((nivel) => (
                <div key={nivel}>
                  <dt>{NOMES_GRAVIDADE[nivel]}</dt>
                  <dd className="mono forte">
                    {ocorrencias.filter((item) => item.severity === nivel).length}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>
        </>
      )}
    </PageContainer>
  );
}
