import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import { obterAluno } from '../features/api/alunosApi.ts';
import { listarOcorrencias } from '../features/api/ocorrenciasApi.ts';
import { listarTurmas } from '../features/api/turmasApi.ts';
import {
  alterarEstadoMedida,
  listarMedidasDoAluno,
} from '../features/api/medidasApi.ts';
import {
  NOMES_CONTACTO,
  obterHistorico,
  registarContacto,
  registarReuniao,
  type EntradaHistorico,
  type HistoricoAluno,
  type MetodoContacto,
} from '../features/api/historicoApi.ts';
import {
  NOMES_ESTADO,
  NOMES_ESTADO_MEDIDA,
  NOMES_GRAVIDADE,
  iniciais,
  type Aluno,
  type EstadoMedida,
  type Medida,
  type Ocorrencia,
  type Turma,
} from '../features/api/tipos.ts';
import { ErroApi, type TipoUtilizador } from '../features/auth/authApi.ts';

type Props = {
  alunoId?: string;
  perfil: TipoUtilizador;
};

const ESTADOS_MEDIDA: EstadoMedida[] = ['PENDING', 'FULFILLED', 'UNFULFILLED'];

function formatarData(dataIso: string): string {
  const data = new Date(dataIso);
  return Number.isNaN(data.getTime()) ? '—' : data.toLocaleDateString('pt-PT');
}

function formatarHora(dataIso: string): string {
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return '';
  return data.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
}

function resumir(texto: string, limite = 80): string {
  return texto.length > limite ? `${texto.slice(0, limite).trimEnd()}…` : texto;
}

function dentroDoPeriodo(dataIso: string, de: string, ate: string): boolean {
  const data = new Date(dataIso).getTime();
  if (Number.isNaN(data)) return false;
  if (de && data < new Date(de).getTime()) return false;
  if (ate && data > new Date(`${ate}T23:59:59`).getTime()) return false;
  return true;
}

type ItemMedidaProps = {
  medida: Medida;
  podeGerir: boolean;
  aoAtualizar: (medida: Medida) => void;
};

function ItemMedida({ medida, podeGerir, aoAtualizar }: ItemMedidaProps) {
  const [estado, setEstado] = useState<EstadoMedida>(medida.state);
  const [motivo, setMotivo] = useState('');
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    setAGuardar(true);

    try {
      const atualizada = await alterarEstadoMedida(
        medida.id,
        estado,
        motivo.trim() || undefined,
      );
      setMotivo('');
      aoAtualizar(atualizada);
    } catch (falha) {
      setErro(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível atualizar o estado da medida.',
      );
    } finally {
      setAGuardar(false);
    }
  }

  return (
    <li>
      <div className="linha-entre">
        <strong>{medida.description}</strong>
        <span className={classeChip(NOMES_ESTADO_MEDIDA[medida.state])}>
          {NOMES_ESTADO_MEDIDA[medida.state]}
        </span>
      </div>

      <span className="texto-secundario mini">
        Registada a {formatarData(medida.date)} por {medida.user.name}
        {medida.dueDate ? ` · Prazo ${formatarData(medida.dueDate)}` : ''}
      </span>

      {medida.isOverdue && (
        <span className="texto-erro mini forte">Prazo ultrapassado.</span>
      )}

      {medida.observation && (
        <span className="texto-secundario mini">{medida.observation}</span>
      )}

      {podeGerir && (
        <form className="formulario-estado-medida" onSubmit={guardar}>
          <div className="campo-app">
            <label htmlFor={`medida-estado-${medida.id}`}>Estado</label>
            <select
              id={`medida-estado-${medida.id}`}
              value={estado}
              onChange={(evento) => setEstado(evento.target.value as EstadoMedida)}
              disabled={aGuardar}
            >
              {ESTADOS_MEDIDA.map((valor) => (
                <option key={valor} value={valor}>
                  {NOMES_ESTADO_MEDIDA[valor]}
                </option>
              ))}
            </select>
          </div>

          <div className="campo-app">
            <label htmlFor={`medida-motivo-${medida.id}`}>Motivo (opcional)</label>
            <input
              id={`medida-motivo-${medida.id}`}
              type="text"
              maxLength={200}
              value={motivo}
              onChange={(evento) => setMotivo(evento.target.value)}
              placeholder="Ex.: cumprida na reunião com o encarregado"
              disabled={aGuardar}
            />
          </div>

          <button
            type="submit"
            className="botao-acao botao-acao-pequeno botao-acao-secundario"
            disabled={aGuardar || estado === medida.state}
          >
            {aGuardar ? 'A guardar…' : 'Atualizar'}
          </button>
        </form>
      )}

      {erro && (
        <span className="texto-erro mini" role="alert">
          {erro}
        </span>
      )}

      {medida.measureAudits.length > 0 && (
        <details className="auditoria-medida">
          <summary>
            Histórico de estados ({medida.measureAudits.length})
          </summary>
          <ol className="auditoria-lista">
            {medida.measureAudits.map((auditoria) => (
              <li key={auditoria.id}>
                <span className="mono pequeno">{formatarData(auditoria.changedAt)}</span>{' '}
                <strong>
                  {auditoria.previousState
                    ? `${NOMES_ESTADO_MEDIDA[auditoria.previousState]} → `
                    : ''}
                  {NOMES_ESTADO_MEDIDA[auditoria.newState]}
                </strong>{' '}
                · {auditoria.actor.name}
                {auditoria.reason ? ` — ${auditoria.reason}` : ''}
              </li>
            ))}
          </ol>
        </details>
      )}
    </li>
  );
}

export default function StudentRecordPage({ alunoId, perfil }: Props) {
  const podeGerir = perfil === 'ADMIN' || perfil === 'COORDINATOR';
  const [de, setDe] = useState('');
  const [ate, setAte] = useState('');
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [turmasRestritas, setTurmasRestritas] = useState(false);
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [ocorrenciasRestritas, setOcorrenciasRestritas] = useState(false);
  const [medidas, setMedidas] = useState<Medida[]>([]);
  const [historico, setHistorico] = useState<HistoricoAluno | null>(null);
  const [parentId, setParentId] = useState('');
  const [mostrarContacto, setMostrarContacto] = useState(false);
  const [mostrarReuniao, setMostrarReuniao] = useState(false);
  const [contactoData, setContactoData] = useState('');
  const [contactoMetodo, setContactoMetodo] = useState<MetodoContacto>('PHONE');
  const [contactoResultado, setContactoResultado] = useState('');
  const [contactoErro, setContactoErro] = useState<string | null>(null);
  const [aGuardarContacto, setAGuardarContacto] = useState(false);
  const [reuniaoData, setReuniaoData] = useState('');
  const [reuniaoResumo, setReuniaoResumo] = useState('');
  const [reuniaoErro, setReuniaoErro] = useState<string | null>(null);
  const [aGuardarReuniao, setAGuardarReuniao] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    tituloRef.current?.focus();
  }, [alunoId, carregando]);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      if (!alunoId) {
        setErro('Aluno não encontrado.');
        setCarregando(false);
        return;
      }

      setCarregando(true);
      setErro(null);
      setOcorrenciasRestritas(false);

      try {
        const dados = await obterAluno(alunoId);
        if (!ativo) return;
        setAluno(dados);
        setParentId(dados.parents?.[0]?.id ?? '');
      } catch (falha) {
        if (!ativo) return;
        setAluno(null);
        setErro(
          falha instanceof ErroApi && falha.estado === 404
            ? 'Aluno não encontrado.'
            : falha instanceof ErroApi
              ? falha.message
              : 'Não foi possível carregar a ficha do aluno.',
        );
        setCarregando(false);
        return;
      }

      const [turmasOuErro, ocorrenciasOuErro, medidasOuErro, historicoOuErro] =
        await Promise.allSettled([
          perfil === 'EMPLOYEE' ? Promise.resolve(null) : listarTurmas(),
          listarOcorrencias({ studentId: alunoId }),
          listarMedidasDoAluno(alunoId),
          obterHistorico(alunoId),
        ]);

      if (!ativo) return;

      if (perfil === 'EMPLOYEE') setTurmasRestritas(true);
      if (turmasOuErro.status === 'fulfilled' && turmasOuErro.value) {
        setTurmas(turmasOuErro.value.data);
      }

      if (ocorrenciasOuErro.status === 'fulfilled') {
        setOcorrencias(ocorrenciasOuErro.value);
      } else {
        const falha = ocorrenciasOuErro.reason;
        setOcorrenciasRestritas(falha instanceof ErroApi && falha.estado === 403);
      }

      if (medidasOuErro.status === 'fulfilled') setMedidas(medidasOuErro.value);
      if (historicoOuErro.status === 'fulfilled') setHistorico(historicoOuErro.value);

      setCarregando(false);
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [alunoId, perfil]);

  const turma = useMemo(
    () => turmas.find((item) => item.id === aluno?.classId),
    [turmas, aluno],
  );

  const itens = useMemo(
    () => ocorrencias.filter((ocorrencia) => dentroDoPeriodo(ocorrencia.date, de, ate)),
    [ocorrencias, de, ate],
  );

  const resumo = useMemo(() => {
    const total = itens.length;
    const registadas = itens.filter((item) => item.status === 'PENDING').length;
    const concluidas = itens.filter((item) => item.status === 'RESOLVED').length;
    const canceladas = itens.filter((item) => item.status === 'REJECTED').length;
    const graves = itens.filter((item) => item.severity === 'HIGH').length;

    return { total, registadas, concluidas, canceladas, graves };
  }, [itens]);

  function atualizarMedida(atualizada: Medida) {
    setMedidas((atuais) =>
      atuais.map((medida) => (medida.id === atualizada.id ? atualizada : medida)),
    );
  }

  async function recarregarHistorico() {
    if (!alunoId) return;
    const atualizado = await obterHistorico(alunoId).catch(() => null);
    if (atualizado) setHistorico(atualizado);
  }

  async function submeterContacto(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!alunoId) return;
    if (!parentId) {
      setContactoErro('Selecione o encarregado de educação.');
      return;
    }
    if (!contactoData || !contactoResultado.trim()) {
      setContactoErro('Indique a data e o resultado do contacto.');
      return;
    }

    setAGuardarContacto(true);
    setContactoErro(null);

    try {
      await registarContacto(alunoId, {
        parentId,
        date: new Date(`${contactoData}T12:00:00`).toISOString(),
        method: contactoMetodo,
        result: contactoResultado.trim(),
      });
      setContactoResultado('');
      setMostrarContacto(false);
      await recarregarHistorico();
    } catch (falha) {
      setContactoErro(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível registar o contacto.',
      );
    } finally {
      setAGuardarContacto(false);
    }
  }

  async function submeterReuniao(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!alunoId) return;
    if (!parentId) {
      setReuniaoErro('Selecione o encarregado de educação.');
      return;
    }
    if (!reuniaoData || !reuniaoResumo.trim()) {
      setReuniaoErro('Indique a data e o resumo da reunião.');
      return;
    }

    setAGuardarReuniao(true);
    setReuniaoErro(null);

    try {
      await registarReuniao(alunoId, {
        parentId,
        date: new Date(`${reuniaoData}T12:00:00`).toISOString(),
        summary: reuniaoResumo.trim(),
      });
      setReuniaoResumo('');
      setMostrarReuniao(false);
      await recarregarHistorico();
    } catch (falha) {
      setReuniaoErro(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível registar a reunião.',
      );
    } finally {
      setAGuardarReuniao(false);
    }
  }

  if (carregando) {
    return (
      <PageContainer etiqueta="M3 · ALUNOS" titulo="A carregar ficha do aluno…">
        <p role="status" className="texto-secundario">
          A obter os dados da API…
        </p>
      </PageContainer>
    );
  }

  if (!aluno) {
    return (
      <PageContainer
        etiqueta="M3 · ALUNOS"
        titulo="Aluno não encontrado"
        subtitulo={erro ?? 'O processo indicado não existe.'}
      >
        <p>
          <a className="ligacao-acao" href="#/alunos">
            <Icone nome="voltar" tamanho={16} />
            Voltar à lista de alunos
          </a>
        </p>
      </PageContainer>
    );
  }

  const encarregado = aluno.parents?.[0];
  const emAcompanhamento = ocorrencias.some((item) => item.status === 'PENDING');
  const estadoAluno = ocorrenciasRestritas
    ? 'Restrito'
    : emAcompanhamento
      ? 'Em acompanhamento'
      : 'Regular';
  const codigo = turma
    ? `ALU-${turma.name.replace(/[^0-9A-Za-z]/g, '')}`
    : `ALU-${aluno.processNumber}`;
  const medidasEmFalta = medidas.filter((medida) => medida.state !== 'FULFILLED').length;
  const hoje = new Date().toISOString().slice(0, 10);
  const entradas: EntradaHistorico[] = [
    ...(historico?.timeline.filter((item) => item.type === 'CONTACT') ?? []),
    ...(historico?.timeline.filter((item) => item.type === 'MEETING') ?? []),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <main className="conteudo-principal" id="conteudo" aria-labelledby="titulo-aluno">
      <div className="migalhas">
        <a href="#/alunos">
          <Icone nome="voltar" tamanho={16} />
          Voltar à lista de alunos
        </a>
        <span aria-hidden="true">/</span>
        <span>Alunos</span>
        <span aria-hidden="true">/</span>
        <strong>{aluno.name.split(' ').slice(0, 2).join(' ')}</strong>
        <span className="migalhas-meta">
          <span className={classeChip(estadoAluno)}>{estadoAluno}</span>
          <span className="etiqueta-mono">{turma?.academicYear ?? 'ANO LETIVO'}</span>
        </span>
      </div>

      {erro && (
        <p className="aviso-accoes" role="alert">
          {erro}
        </p>
      )}

      <section className="cartao identidade-aluno" aria-labelledby="titulo-aluno">
        <div className="identidade-aluno-principal">
          <span className="avatar avatar-grande" aria-hidden="true">
            {iniciais(aluno.name)}
          </span>
          <div className="identidade-aluno-texto">
            <div className="identidade-aluno-nome">
              <h1 id="titulo-aluno" ref={tituloRef} tabIndex={-1}>
                {aluno.name}
              </h1>
              <span className="etiqueta-mono">{codigo}</span>
            </div>
            <p className="identidade-aluno-meta">
              <strong>
                {turma
                  ? `Turma ${turma.name}`
                  : turmasRestritas
                    ? 'Turma restrita ao seu perfil'
                    : 'Sem turma atribuída'}
              </strong>
              <span aria-hidden="true">·</span>
              <span>
                {turma?.shift.name ?? (turmasRestritas ? 'Turno restrito' : 'Turno não disponível')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="mono">N.º {aluno.processNumber}</span>
            </p>
            <p className="texto-secundario pequeno linha-com-icone">
              <Icone nome="calendario" tamanho={16} />
              Data de nascimento: <strong>{formatarData(aluno.birthDate)}</strong>
            </p>
          </div>
        </div>

        <div className="acoes-cabecalho identidade-aluno-acoes">
          {podeGerir && (
            <a
              className="botao-acao botao-acao-neutro"
              href={`#/alunos/${encodeURIComponent(aluno.id)}/editar`}
            >
              <Icone nome="editar" tamanho={18} />
              Editar aluno
            </a>
          )}
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => window.print()}
          >
            <Icone nome="imprimir" tamanho={18} />
            Imprimir histórico
          </button>
          <a
            className="botao-acao botao-acao-primario"
            href={`#/ocorrencias/nova?aluno=${encodeURIComponent(aluno.id)}`}
          >
            <Icone nome="add" tamanho={18} />
            Registar ocorrência
          </a>
        </div>
      </section>

      <div className="grelha-12">
        <section className="col-8 cartao" aria-labelledby="historico-aluno">
          <div className="cartao-cabecalho">
            <div className="linha-com-icone">
              <h2 id="historico-aluno">Histórico</h2>
              <span className="contador">{itens.length}</span>
            </div>

            <div className="filtro-campo">
              <label htmlFor="historico-de">Período</label>
              <div className="linha-entre filtro-datas">
                <input
                  id="historico-de"
                  type="date"
                  aria-label="Data inicial do período"
                  value={de}
                  max={ate || undefined}
                  onChange={(evento) => setDe(evento.target.value)}
                />
                <span aria-hidden="true">—</span>
                <input
                  id="historico-ate"
                  type="date"
                  aria-label="Data final do período"
                  value={ate}
                  min={de || undefined}
                  onChange={(evento) => setAte(evento.target.value)}
                />
                {(de || ate) && (
                  <button
                    type="button"
                    className="botao-texto"
                    onClick={() => {
                      setDe('');
                      setAte('');
                    }}
                  >
                    <Icone nome="fechar" tamanho={14} />
                    Limpar
                  </button>
                )}
              </div>
            </div>
          </div>

          {itens.length > 0 && (
            <p className="linha-entre texto-secundario pequeno" aria-live="polite">
              <span className="linha-com-ponto">
                <strong>{resumo.total}</strong> no período
              </span>
              <span>
                {resumo.registadas} registadas · {resumo.concluidas} concluídas ·{' '}
                {resumo.canceladas} canceladas · {resumo.graves} graves
              </span>
            </p>
          )}

          {ocorrenciasRestritas ? (
            <div className="estado-vazio compacto">
              <Icone nome="aviso" tamanho={26} />
              <p>
                A consulta do histórico de ocorrências está reservada a administradores e
                coordenadores. O seu perfil pode registar ocorrências na mesma.
              </p>
            </div>
          ) : itens.length === 0 ? (
            <div className="estado-vazio compacto">
              <Icone nome="pesquisar" tamanho={26} />
              <p>
                {de || ate
                  ? 'Este aluno não tem ocorrências no período selecionado.'
                  : 'Este aluno ainda não tem ocorrências registadas.'}
              </p>
            </div>
          ) : (
            <ul className="historico">
              {itens.map((ocorrencia) => (
                <li key={ocorrencia.id} className="historico-linha">
                  <div className="historico-data">
                    <span className="mono forte">{formatarData(ocorrencia.date)}</span>
                    <span className="mono pequeno texto-secundario">
                      {formatarHora(ocorrencia.date)}
                    </span>
                  </div>

                  <span className="historico-tile tile-destaque" aria-hidden="true">
                    <Icone nome="forum" tamanho={17} />
                  </span>

                  <div className="historico-conteudo">
                    <div className="historico-topo">
                      <div>
                        <p className="historico-titulo">
                          <strong>{resumir(ocorrencia.description)}</strong>
                          <span className="mono pequeno texto-secundario">
                            #{ocorrencia.id.slice(0, 8)}
                          </span>
                        </p>
                        <p className="texto-secundario pequeno">{ocorrencia.description}</p>
                        <p className="texto-secundario mini">
                          {ocorrencia.local} · Gravidade{' '}
                          {NOMES_GRAVIDADE[ocorrencia.severity]} ·{' '}
                          {ocorrencia.registeredByUser.name}
                        </p>
                      </div>
                      <span className={classeChip(NOMES_ESTADO[ocorrencia.status])}>
                        {NOMES_ESTADO[ocorrencia.status]}
                      </span>
                    </div>
                    <p className="texto-secundario pequeno">
                      <a
                        className="ligacao-acao"
                        href={`#/ocorrencias/${encodeURIComponent(ocorrencia.id)}`}
                      >
                        Abrir ocorrência
                        <Icone nome="abrir" tamanho={14} />
                      </a>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="col-4 pilha" aria-label="Medidas e encarregado de educação">
          <section className="cartao" aria-labelledby="medidas-aluno">
            <div className="cartao-cabecalho">
              <div className="linha-com-icone">
                <h2 id="medidas-aluno">Medidas</h2>
                <span className="contador">{medidas.length}</span>
              </div>
              {medidasEmFalta > 0 ? (
                <span className="chip chip-erro">{medidasEmFalta} sem cumprimento</span>
              ) : (
                <span className="etiqueta-seccao">Pedagógicas</span>
              )}
            </div>

            {medidas.length === 0 ? (
              <div className="estado-vazio compacto">
                <p>Este aluno não tem medidas disciplinares registadas.</p>
              </div>
            ) : (
              <ul className="lista-medidas">
                {medidas.map((medida) => (
                  <ItemMedida
                    key={medida.id}
                    medida={medida}
                    podeGerir={podeGerir}
                    aoAtualizar={atualizarMedida}
                  />
                ))}
              </ul>
            )}

            {!podeGerir && medidas.length > 0 && (
              <p className="texto-secundario mini">
                A alteração do estado das medidas é feita por administradores e coordenadores.
              </p>
            )}
          </section>

          <section className="cartao" aria-labelledby="encarregado-aluno">
            <div className="cartao-cabecalho">
              <h2 id="encarregado-aluno">Encarregado</h2>
              <span className="etiqueta-seccao">Família</span>
            </div>

            {encarregado ? (
              <>
                <div className="linha-entre">
                  <div>
                    <strong className="texto-forte">{encarregado.name}</strong>
                    <span className="texto-secundario pequeno bloco">
                      Grau de parentesco: <strong>{encarregado.relationship}</strong>
                    </span>
                  </div>
                  <span className="avatar avatar-pequeno" aria-hidden="true">
                    <Icone nome="pessoa" tamanho={18} />
                  </span>
                </div>

                <div className="bloco-contacto">
                  <div className="linha-entre">
                    <span className="texto-secundario pequeno linha-com-icone">
                      <Icone nome="telefone" tamanho={15} />
                      Telefone
                    </span>
                    <a className="mono pequeno ligacao-acao" href={`tel:${encarregado.phone}`}>
                      {encarregado.phone}
                    </a>
                  </div>
                </div>
              </>
            ) : (
              <p className="texto-secundario pequeno">
                Sem encarregado de educação registado para este aluno.
              </p>
            )}

            {encarregado && (
              <a
                className="botao-acao botao-acao-secundario largura-total"
                href={`tel:${encarregado.phone}`}
              >
                <Icone nome="telefone" tamanho={18} />
                Ligar ao encarregado
              </a>
            )}

            <p className="texto-secundario mini">
              Os contactos e as reuniões ficam registados no histórico do aluno.
            </p>
          </section>

          <section className="cartao" aria-labelledby="contactos-aluno">
            <div className="cartao-cabecalho">
              <h2 id="contactos-aluno">Contactos e reuniões</h2>
              <span className="etiqueta-seccao">Família</span>
            </div>

            {entradas.length === 0 ? (
              <p className="texto-secundario pequeno">
                Sem contactos ou reuniões registados.
              </p>
            ) : (
              <ul className="pilha">
                {entradas.map((item, indice) => (
                  <li key={`${item.type}-${indice}`} className="pilha">
                    <span className="texto-secundario mini">
                      {formatarData(item.date)} ·{' '}
                      {item.type === 'CONTACT' ? 'Contacto' : 'Reunião'}
                    </span>
                    <strong>{item.title}</strong>
                    <p className="texto-secundario pequeno">{item.description}</p>
                    {item.meta && (
                      <span className="texto-secundario mini">{item.meta}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {podeGerir && (aluno.parents?.length ?? 0) > 0 && (
              <div className="formulario-acoes">
                <button
                  type="button"
                  className="botao-acao botao-acao-secundario"
                  onClick={() => {
                    setContactoData(hoje);
                    setMostrarContacto((valor) => !valor);
                  }}
                >
                  <Icone nome="telefone" tamanho={16} />
                  Registar contacto
                </button>
                <button
                  type="button"
                  className="botao-acao botao-acao-secundario"
                  onClick={() => {
                    setReuniaoData(hoje);
                    setMostrarReuniao((valor) => !valor);
                  }}
                >
                  <Icone nome="calendario" tamanho={16} />
                  Registar reunião
                </button>
              </div>
            )}

            {podeGerir && (aluno.parents?.length ?? 0) === 0 && (
              <p className="texto-secundario mini">
                Adicione um encarregado de educação para registar contactos e reuniões.
              </p>
            )}

            {mostrarContacto && (
              <form onSubmit={submeterContacto}>
                <div className="campo-app">
                  <label htmlFor="contacto-encarregado">Encarregado</label>
                  <select
                    id="contacto-encarregado"
                    value={parentId}
                    onChange={(evento) => setParentId(evento.target.value)}
                    required
                  >
                    {(aluno.parents ?? []).map((parente) => (
                      <option key={parente.id} value={parente.id}>
                        {parente.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grelha-2">
                  <div className="campo-app">
                    <label htmlFor="contacto-data">Data</label>
                    <input
                      id="contacto-data"
                      type="date"
                      max={hoje}
                      value={contactoData}
                      onChange={(evento) => setContactoData(evento.target.value)}
                      required
                    />
                  </div>

                  <div className="campo-app">
                    <label htmlFor="contacto-metodo">Método</label>
                    <select
                      id="contacto-metodo"
                      value={contactoMetodo}
                      onChange={(evento) =>
                        setContactoMetodo(evento.target.value as MetodoContacto)
                      }
                    >
                      {(Object.keys(NOMES_CONTACTO) as MetodoContacto[]).map(
                        (metodo) => (
                          <option key={metodo} value={metodo}>
                            {NOMES_CONTACTO[metodo]}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>

                <div className="campo-app">
                  <label htmlFor="contacto-resultado">Resultado</label>
                  <textarea
                    id="contacto-resultado"
                    rows={2}
                    maxLength={500}
                    value={contactoResultado}
                    onChange={(evento) => setContactoResultado(evento.target.value)}
                    required
                  />
                </div>

                {contactoErro && (
                  <p className="aviso-accoes" role="alert">
                    {contactoErro}
                  </p>
                )}

                <div className="formulario-acoes">
                  <button
                    type="submit"
                    className="botao-acao botao-acao-primario"
                    disabled={aGuardarContacto}
                  >
                    {aGuardarContacto ? 'A guardar…' : 'Guardar contacto'}
                  </button>
                  <button
                    type="button"
                    className="botao-texto"
                    onClick={() => setMostrarContacto(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {mostrarReuniao && (
              <form onSubmit={submeterReuniao}>
                <div className="campo-app">
                  <label htmlFor="reuniao-encarregado">Encarregado</label>
                  <select
                    id="reuniao-encarregado"
                    value={parentId}
                    onChange={(evento) => setParentId(evento.target.value)}
                    required
                  >
                    {(aluno.parents ?? []).map((parente) => (
                      <option key={parente.id} value={parente.id}>
                        {parente.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="campo-app">
                  <label htmlFor="reuniao-data">Data</label>
                  <input
                    id="reuniao-data"
                    type="date"
                    value={reuniaoData}
                    onChange={(evento) => setReuniaoData(evento.target.value)}
                    required
                  />
                </div>

                <div className="campo-app">
                  <label htmlFor="reuniao-resumo">Resumo</label>
                  <textarea
                    id="reuniao-resumo"
                    rows={3}
                    maxLength={2000}
                    value={reuniaoResumo}
                    onChange={(evento) => setReuniaoResumo(evento.target.value)}
                    required
                  />
                </div>

                {reuniaoErro && (
                  <p className="aviso-accoes" role="alert">
                    {reuniaoErro}
                  </p>
                )}

                <div className="formulario-acoes">
                  <button
                    type="submit"
                    className="botao-acao botao-acao-primario"
                    disabled={aGuardarReuniao}
                  >
                    {aGuardarReuniao ? 'A guardar…' : 'Guardar reunião'}
                  </button>
                  <button
                    type="button"
                    className="botao-texto"
                    onClick={() => setMostrarReuniao(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
