import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import {
  adicionarTestemunha,
  associarAluno,
  cancelarOcorrencia,
  obterOcorrencia,
  removerTestemunha,
} from '../features/api/ocorrenciasApi.ts';
import { listarAlunos } from '../features/api/alunosApi.ts';
import {
  atualizarEstadoMedida,
  criarMedida,
  listarMedidas,
} from '../features/api/medidasApi.ts';
import { listarTurmas } from '../features/api/turmasApi.ts';
import {
  NOMES_ESTADO,
  NOMES_GRAVIDADE,
  NOMES_LIGACAO,
  NOMES_MEDIDA,
  NOMES_PAPEL,
  iniciais,
  type Aluno,
  type EstadoMedida,
  type LigacaoTestemunha,
  type Medida,
  type Ocorrencia,
  type PapelAluno,
  type Turma,
} from '../features/api/tipos.ts';
import { ErroApi, type TipoUtilizador } from '../features/auth/authApi.ts';

type Props = {
  ocorrenciaId?: string;
  perfil?: TipoUtilizador;
};

function formatarDataHora(dataIso: string): string {
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return '—';
  return `${data.toLocaleDateString('pt-PT')} · ${data.toLocaleTimeString('pt-PT', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export default function OccurrenceDetailPage({ ocorrenciaId, perfil }: Props) {
  const [ocorrencia, setOcorrencia] = useState<Ocorrencia | null>(null);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [motivo, setMotivo] = useState('');
  const [mostrarAnulacao, setMostrarAnulacao] = useState(false);
  const [aAnular, setAAnular] = useState(false);
  const [erroAnulacao, setErroAnulacao] = useState<string | null>(null);
  const [medidas, setMedidas] = useState<Medida[]>([]);
  const [carregandoMedidas, setCarregandoMedidas] = useState(true);
  const [erroMedidas, setErroMedidas] = useState<string | null>(null);
  const [aGuardarMedida, setAGuardarMedida] = useState(false);
  const [medidaEmCurso, setMedidaEmCurso] = useState<string | null>(null);
  const [medidaAlunoId, setMedidaAlunoId] = useState('');
  const [medidaDescricao, setMedidaDescricao] = useState('');
  const [medidaObservacao, setMedidaObservacao] = useState('');
  const [medidaPrazo, setMedidaPrazo] = useState('');
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [alunoNovoId, setAlunoNovoId] = useState('');
  const [papelNovo, setPapelNovo] = useState<PapelAluno>('SUSPECT');
  const [testemunhaNome, setTestemunhaNome] = useState('');
  const [testemunhaLigacao, setTestemunhaLigacao] =
    useState<LigacaoTestemunha>('TEACHER');
  const [aGuardarInterveniente, setAGuardarInterveniente] = useState(false);
  const [erroIntervenientes, setErroIntervenientes] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      if (!ocorrenciaId) {
        setErro('Ocorrência não encontrada.');
        setCarregando(false);
        return;
      }

      setCarregando(true);
      setErro(null);

      try {
        const [dados, listaTurmas] = await Promise.all([
          obterOcorrencia(ocorrenciaId),
          listarTurmas(),
        ]);

        if (!ativo) return;
        setOcorrencia(dados);
        setTurmas(listaTurmas.data);
        setMedidaAlunoId(dados.incidentStudents[0]?.studentId ?? '');

        const respostaMedidas = await listarMedidas({
          incidentId: ocorrenciaId,
          limit: 100,
        }).catch(() => null);

        if (!ativo) return;
        if (respostaMedidas) {
          setMedidas(respostaMedidas.data);
        } else {
          setErroMedidas('Não foi possível carregar as medidas desta ocorrência.');
        }
        setCarregandoMedidas(false);

        if (perfil === 'ADMIN' || perfil === 'COORDINATOR') {
          const respostaAlunos = await listarAlunos({ limit: 100 }).catch(
            () => null,
          );
          if (!ativo) return;
          if (respostaAlunos) setAlunos(respostaAlunos.data);
        }
      } catch (falha) {
        if (!ativo) return;
        setOcorrencia(null);
        setErro(
          falha instanceof ErroApi && falha.estado === 404
            ? 'Ocorrência não encontrada.'
            : falha instanceof ErroApi
              ? falha.message
              : 'Não foi possível carregar a ocorrência.',
        );
      } finally {
        if (ativo) {
          setCarregando(false);
          setCarregandoMedidas(false);
        }
      }
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [ocorrenciaId]);

  const nomesTurmas = useMemo(() => {
    const mapa = new Map<string, string>();
    turmas.forEach((item) => mapa.set(item.id, item.name));
    return mapa;
  }, [turmas]);

  const podeAnular =
    !ocorrencia?.canceled && (perfil === 'ADMIN' || perfil === 'COORDINATOR');

  async function anular(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!ocorrenciaId) return;

    if (!motivo.trim()) {
      setErroAnulacao('Indique o motivo da anulação.');
      return;
    }

    setAAnular(true);
    setErroAnulacao(null);

    try {
      const atualizada = await cancelarOcorrencia(ocorrenciaId, motivo.trim());
      setOcorrencia(atualizada);
      setMotivo('');
      setMostrarAnulacao(false);
      setMensagem('Ocorrência anulada com o motivo registado.');
    } catch (falha) {
      setErroAnulacao(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível anular a ocorrência.',
      );
    } finally {
      setAAnular(false);
    }
  }

  const podeGerirMedidas = perfil === 'ADMIN' || perfil === 'COORDINATOR';

  async function registarMedida(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!ocorrenciaId) return;

    if (!medidaAlunoId) {
      setErroMedidas('Selecione o aluno a que se aplica a medida.');
      return;
    }

    if (!medidaDescricao.trim()) {
      setErroMedidas('Descreva a medida aplicada.');
      return;
    }

    setAGuardarMedida(true);
    setErroMedidas(null);

    try {
      const nova = await criarMedida({
        incidentId: ocorrenciaId,
        studentId: medidaAlunoId,
        description: medidaDescricao.trim(),
        observation: medidaObservacao.trim() || undefined,
        dueDate: medidaPrazo
          ? new Date(`${medidaPrazo}T12:00:00`).toISOString()
          : undefined,
      });

      setMedidas((atual) => [nova, ...atual]);
      setMedidaDescricao('');
      setMedidaObservacao('');
      setMedidaPrazo('');
      setMensagem('Medida registada com sucesso.');
    } catch (falha) {
      setErroMedidas(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível registar a medida.',
      );
    } finally {
      setAGuardarMedida(false);
    }
  }

  async function mudarEstadoMedida(medida: Medida, novo: EstadoMedida) {
    if (novo === medida.state) return;

    setMedidaEmCurso(medida.id);
    setErroMedidas(null);

    try {
      const atualizada = await atualizarEstadoMedida(medida.id, novo);
      setMedidas((atual) =>
        atual.map((item) => (item.id === atualizada.id ? atualizada : item)),
      );
      setMensagem(`Medida atualizada para «${NOMES_MEDIDA[atualizada.state]}».`);
    } catch (falha) {
      setErroMedidas(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível actualizar a medida.',
      );
    } finally {
      setMedidaEmCurso(null);
    }
  }

  async function recarregarOcorrencia() {
    if (!ocorrenciaId) return null;
    const atual = await obterOcorrencia(ocorrenciaId);
    setOcorrencia(atual);
    return atual;
  }

  async function adicionarAlunoOcorrencia(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!alunoNovoId) {
      setErroIntervenientes('Selecione o aluno a associar.');
      return;
    }

    setAGuardarInterveniente(true);
    setErroIntervenientes(null);

    try {
      await associarAluno(ocorrenciaId!, alunoNovoId, papelNovo);
      await recarregarOcorrencia();
      if (!medidaAlunoId) setMedidaAlunoId(alunoNovoId);
      setAlunoNovoId('');
      setMensagem('Aluno associado à ocorrência.');
    } catch (falha) {
      setErroIntervenientes(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível associar o aluno.',
      );
    } finally {
      setAGuardarInterveniente(false);
    }
  }

  async function adicionarNovaTestemunha(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!testemunhaNome.trim()) {
      setErroIntervenientes('Indique o nome da testemunha.');
      return;
    }

    setAGuardarInterveniente(true);
    setErroIntervenientes(null);

    try {
      await adicionarTestemunha(ocorrenciaId!, {
        name: testemunhaNome.trim(),
        bond: testemunhaLigacao,
      });
      await recarregarOcorrencia();
      setTestemunhaNome('');
      setMensagem('Testemunha adicionada.');
    } catch (falha) {
      setErroIntervenientes(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível adicionar a testemunha.',
      );
    } finally {
      setAGuardarInterveniente(false);
    }
  }

  async function removerTestemunhaOcorrencia(witnessId: string, nome: string) {
    if (!window.confirm(`Remover a testemunha ${nome}?`)) return;

    setAGuardarInterveniente(true);
    setErroIntervenientes(null);

    try {
      await removerTestemunha(ocorrenciaId!, witnessId);
      await recarregarOcorrencia();
      setMensagem('Testemunha removida.');
    } catch (falha) {
      setErroIntervenientes(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível remover a testemunha.',
      );
    } finally {
      setAGuardarInterveniente(false);
    }
  }

  if (carregando) {
    return (
      <PageContainer etiqueta="M3 · OCORRÊNCIAS" titulo="A carregar ocorrência…">
        <p role="status" className="texto-secundario">
          A obter o registo da API…
        </p>
      </PageContainer>
    );
  }

  if (!ocorrencia) {
    return (
      <PageContainer
        etiqueta="M3 · OCORRÊNCIAS"
        titulo="Ocorrência não encontrada"
        subtitulo={erro ?? 'O registo indicado não existe.'}
      >
        <p>
          <a className="ligacao-acao" href="#/ocorrencias">
            <Icone nome="voltar" tamanho={16} />
            Voltar à lista de ocorrências
          </a>
        </p>
      </PageContainer>
    );
  }

  const estado = NOMES_ESTADO[ocorrencia.status];
  const totalAlunos = ocorrencia.incidentStudents.length;

  return (
    <PageContainer
      antes={
        <div className="migalhas">
          <a href="#/ocorrencias">
            <Icone nome="voltar" tamanho={16} />
            Voltar às ocorrências
          </a>
          <span aria-hidden="true">/</span>
          <span className="mono pequeno">Ocorrência #{ocorrencia.id.slice(0, 8)}</span>
        </div>
      }
      etiqueta={`OCORRÊNCIA #${ocorrencia.id.slice(0, 8)}`}
      titulo={`Ocorrência em ${ocorrencia.local}`}
      subtitulo={`${formatarDataHora(ocorrencia.date)} · Relatado por ${ocorrencia.registeredByUser.name}`}
      acoes={
        <div className="acoes-cabecalho">
          <span className={classeChip(estado)}>{estado}</span>
          {podeAnular && (
            <button
              type="button"
              className="botao-acao botao-acao-secundario"
              onClick={() => setMostrarAnulacao((valor) => !valor)}
            >
              <Icone nome="aviso" tamanho={18} />
              Anular ocorrência
            </button>
          )}
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => window.print()}
          >
            <Icone nome="imprimir" tamanho={18} />
            Imprimir ficha
          </button>
        </div>
      }
    >
      {mensagem && (
        <p className="aviso-accoes" role="status">
          {mensagem}
        </p>
      )}

      <div className="grelha-12">
        <div className="col-8 pilha">
          <section className="cartao" aria-labelledby="descricao-factos">
            <div className="cartao-cabecalho">
              <h2 id="descricao-factos">Descrição dos factos</h2>
              <span className="chip chip-neutro">
                Gravidade {NOMES_GRAVIDADE[ocorrencia.severity].toLowerCase()}
              </span>
            </div>

            <p className="texto-corpo">{ocorrencia.description}</p>

            <div className="metadados">
              <div>
                <span>Local</span>
                <strong>{ocorrencia.local}</strong>
              </div>
              <div>
                <span>Data e hora</span>
                <strong className="mono">{formatarDataHora(ocorrencia.date)}</strong>
              </div>
              <div>
                <span>Gravidade</span>
                <strong className="linha-com-ponto">
                  <span className="ponto-estado ponto-vermelho" aria-hidden="true" />
                  {NOMES_GRAVIDADE[ocorrencia.severity]}
                </strong>
              </div>
              <div>
                <span>Registado por</span>
                <strong>{ocorrencia.registeredByUser.name}</strong>
              </div>
            </div>

            {ocorrencia.canceled && (
              <div className="nota-regulamentar">
                <Icone nome="aviso" tamanho={18} />
                <p>
                  Ocorrência cancelada
                  {ocorrencia.canceledReason ? `: ${ocorrencia.canceledReason}` : '.'}
                </p>
              </div>
            )}
          </section>

          <section className="cartao" aria-labelledby="envolvidos">
            <div className="cartao-cabecalho">
              <h2 id="envolvidos">Alunos envolvidos e testemunhas</h2>
              <span className="texto-secundario pequeno">
                {totalAlunos} {totalAlunos === 1 ? 'aluno' : 'alunos'} ·{' '}
                {ocorrencia.witnesses.length}{' '}
                {ocorrencia.witnesses.length === 1 ? 'testemunha' : 'testemunhas'}
              </span>
            </div>

            {totalAlunos === 0 ? (
              <div className="estado-vazio compacto">
                <p>Esta ocorrência ainda não tem alunos associados.</p>
              </div>
            ) : (
              <ul className="lista-testemunhas">
                {ocorrencia.incidentStudents.map((item) => (
                  <li key={item.id}>
                    <span className="avatar avatar-pequeno" aria-hidden="true">
                      {iniciais(item.student.name)}
                    </span>
                    <div>
                      <strong>{item.student.name}</strong>
                      <span>
                        {NOMES_PAPEL[item.role]} · Proc. {item.student.processNumber} ·{' '}
                        {nomesTurmas.get(item.classId) ?? 'Turma não identificada'}
                      </span>
                    </div>
                    <a
                      className="ligacao-acao"
                      href={`#/alunos/${encodeURIComponent(item.student.id)}`}
                    >
                      Abrir ficha
                      <Icone nome="avancar" tamanho={16} />
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {podeGerirMedidas && (
              <form onSubmit={adicionarAlunoOcorrencia}>
                <span className="etiqueta-seccao">Adicionar aluno</span>
                <div className="grelha-2">
                  <div className="campo-app">
                    <label htmlFor="novo-aluno-incidente">Aluno</label>
                    <select
                      id="novo-aluno-incidente"
                      value={alunoNovoId}
                      onChange={(evento) => setAlunoNovoId(evento.target.value)}
                      disabled={aGuardarInterveniente}
                    >
                      <option value="">Selecione um aluno…</option>
                      {alunos
                        .filter(
                          (aluno) =>
                            !ocorrencia.incidentStudents.some(
                              (item) => item.student.id === aluno.id,
                            ),
                        )
                        .map((aluno) => (
                          <option key={aluno.id} value={aluno.id}>
                            {aluno.name} — {aluno.processNumber}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="campo-app">
                    <label htmlFor="novo-papel-incidente">Papel</label>
                    <select
                      id="novo-papel-incidente"
                      value={papelNovo}
                      onChange={(evento) =>
                        setPapelNovo(evento.target.value as PapelAluno)
                      }
                      disabled={aGuardarInterveniente}
                    >
                      <option value="SUSPECT">Suspeito</option>
                      <option value="VICTIM">Vítima</option>
                      <option value="WITNESS">Testemunha</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="botao-acao botao-acao-secundario"
                  disabled={aGuardarInterveniente || !alunoNovoId}
                >
                  Adicionar aluno
                </button>
              </form>
            )}

            <span className="etiqueta-seccao">Testemunhas e corpo técnico</span>
            {ocorrencia.witnesses.length === 0 ? (
              <p className="texto-secundario pequeno">Sem testemunhas registadas.</p>
            ) : (
              <ul className="lista-testemunhas">
                {ocorrencia.witnesses.map((testemunha) => (
                  <li key={testemunha.id}>
                    <Icone nome="pessoa" tamanho={20} />
                    <div>
                      <strong>{testemunha.name}</strong>
                      <span>{NOMES_LIGACAO[testemunha.bond]}</span>
                    </div>
                    {podeGerirMedidas && (
                      <button
                        type="button"
                        className="botao-texto"
                        onClick={() =>
                          void removerTestemunhaOcorrencia(
                            testemunha.id,
                            testemunha.name,
                          )
                        }
                        disabled={aGuardarInterveniente}
                      >
                        Remover
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {podeGerirMedidas && (
              <form onSubmit={adicionarNovaTestemunha}>
                <span className="etiqueta-seccao">Adicionar testemunha</span>
                <div className="grelha-2">
                  <div className="campo-app">
                    <label htmlFor="nova-testemunha-nome">Nome</label>
                    <input
                      id="nova-testemunha-nome"
                      type="text"
                      maxLength={120}
                      value={testemunhaNome}
                      onChange={(evento) => setTestemunhaNome(evento.target.value)}
                      disabled={aGuardarInterveniente}
                    />
                  </div>

                  <div className="campo-app">
                    <label htmlFor="nova-testemunha-ligacao">Ligação à escola</label>
                    <select
                      id="nova-testemunha-ligacao"
                      value={testemunhaLigacao}
                      onChange={(evento) =>
                        setTestemunhaLigacao(
                          evento.target.value as LigacaoTestemunha,
                        )
                      }
                      disabled={aGuardarInterveniente}
                    >
                      <option value="TEACHER">Professor</option>
                      <option value="PARENT">Encarregado de educação</option>
                      <option value="STUDENT">Aluno</option>
                      <option value="OTHER">Outro</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="botao-acao botao-acao-secundario"
                  disabled={aGuardarInterveniente || !testemunhaNome.trim()}
                >
                  Adicionar testemunha
                </button>
              </form>
            )}

            {erroIntervenientes && (
              <p className="aviso-accoes" role="alert">
                {erroIntervenientes}
              </p>
            )}
          </section>

          <section className="cartao" aria-labelledby="historico-intervencoes">
            <div className="cartao-cabecalho">
              <h2 id="historico-intervencoes">Linha de acompanhamento</h2>
              <span className="texto-secundario pequeno">Registos do sistema</span>
            </div>

            <ol className="linha-tempo">
              <li className="linha-tempo-item">
                <span className="linha-tempo-ponto ponto-sucesso" aria-hidden="true" />
                <div>
                  <p className="linha-tempo-topo">
                    <span className="mono">{formatarDataHora(ocorrencia.date)}</span>
                    <strong>Registo criado na caderneta digital</strong>
                  </p>
                  <p className="texto-secundario pequeno">
                    Ocorrência lavrada por {ocorrencia.registeredByUser.name}, no local{' '}
                    {ocorrencia.local}.
                  </p>
                </div>
              </li>

              {totalAlunos > 0 && (
                <li className="linha-tempo-item">
                  <span className="linha-tempo-ponto ponto-info" aria-hidden="true" />
                  <div>
                    <p className="linha-tempo-topo">
                      <span className="mono">{formatarDataHora(ocorrencia.date)}</span>
                      <strong>Alunos associados ao processo</strong>
                    </p>
                    <p className="texto-secundario pequeno">
                      {ocorrencia.incidentStudents
                        .map((item) => item.student.name)
                        .join(', ')}
                      .
                    </p>
                  </div>
                </li>
              )}

              <li className="linha-tempo-item">
                <span className="linha-tempo-ponto ponto-neutro" aria-hidden="true" />
                <div>
                  <p className="linha-tempo-topo">
                    <span className="mono">Estado atual</span>
                    <strong>{estado}</strong>
                  </p>
                  <p className="texto-secundario pequeno">
                    Situação do registo na base de dados da escola.
                  </p>
                </div>
              </li>
            </ol>
          </section>
        </div>

        <aside className="col-4 pilha" aria-label="Medidas e resumo">
          {podeAnular && mostrarAnulacao && (
            <section className="cartao" aria-labelledby="anular-ocorrencia">
              <div className="cartao-cabecalho">
                <h2 id="anular-ocorrencia">Anular ocorrência</h2>
                <span className="etiqueta-mono">ADMIN/COORD</span>
              </div>

              <form onSubmit={anular}>
                <div className="campo-app">
                  <label htmlFor="motivo-anulacao">Motivo da anulação</label>
                  <textarea
                    id="motivo-anulacao"
                    rows={3}
                    maxLength={500}
                    value={motivo}
                    onChange={(evento) => setMotivo(evento.target.value)}
                    placeholder="Explique porque este registo está a ser anulado."
                    required
                  />
                </div>

                {erroAnulacao && (
                  <p className="aviso-accoes" role="alert">
                    {erroAnulacao}
                  </p>
                )}

                <div className="formulario-acoes">
                  <button
                    type="submit"
                    className="botao-acao botao-acao-primario"
                    disabled={aAnular}
                  >
                    {aAnular ? 'A anular…' : 'Confirmar anulação'}
                  </button>
                  <button
                    type="button"
                    className="botao-texto"
                    onClick={() => {
                      setMostrarAnulacao(false);
                      setErroAnulacao(null);
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </section>
          )}

          <section className="cartao" aria-labelledby="medidas-prazos">
            <div className="cartao-cabecalho">
              <div className="linha-com-icone">
                <h2 id="medidas-prazos">Medidas disciplinares</h2>
                <span className="contador">{medidas.length}</span>
              </div>
              <span className="etiqueta-mono">API</span>
            </div>

            {carregandoMedidas ? (
              <p className="texto-secundario pequeno" role="status">
                A carregar medidas…
              </p>
            ) : medidas.length === 0 ? (
              <div className="estado-vazio compacto">
                <p>Ainda não há medidas registadas para esta ocorrência.</p>
              </div>
            ) : (
              <ul className="pilha">
                {medidas.map((medida) => (
                  <li key={medida.id} className="pilha">
                    <div className="linha-entre">
                      <strong>{medida.description}</strong>
                      <span className={classeChip(NOMES_MEDIDA[medida.state])}>
                        {NOMES_MEDIDA[medida.state]}
                      </span>
                    </div>
                    <span className="texto-secundario pequeno">
                      {medida.incidentStudent.student.name}
                      {medida.dueDate
                        ? ` · Prazo: ${formatarDataHora(medida.dueDate)}`
                        : ' · Sem prazo'}
                    </span>
                    {medida.isOverdue && (
                      <span className="texto-erro pequeno">Medida em atraso</span>
                    )}
                    {medida.observation && (
                      <p className="texto-secundario pequeno">{medida.observation}</p>
                    )}

                    {podeGerirMedidas && (
                      <div className="campo-app">
                        <label htmlFor={`estado-${medida.id}`}>Estado da medida</label>
                        <select
                          id={`estado-${medida.id}`}
                          value={medida.state}
                          disabled={medidaEmCurso === medida.id}
                          onChange={(evento) =>
                            void mudarEstadoMedida(
                              medida,
                              evento.target.value as EstadoMedida,
                            )
                          }
                        >
                          <option value="PENDING">Por cumprir</option>
                          <option value="FULFILLED">Cumprida</option>
                          <option value="UNFULFILLED">Não cumprida</option>
                        </select>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {erroMedidas && (
              <p className="aviso-accoes" role="alert">
                {erroMedidas}
              </p>
            )}

            {podeGerirMedidas && ocorrencia.incidentStudents.length > 0 && (
              <form onSubmit={registarMedida}>
                <span className="etiqueta-seccao">Nova medida</span>

                <div className="campo-app">
                  <label htmlFor="medida-aluno">Aluno</label>
                  <select
                    id="medida-aluno"
                    value={medidaAlunoId}
                    onChange={(evento) => setMedidaAlunoId(evento.target.value)}
                  >
                    {ocorrencia.incidentStudents.map((item) => (
                      <option key={item.studentId} value={item.studentId}>
                        {item.student.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="campo-app">
                  <label htmlFor="medida-descricao">Medida aplicada</label>
                  <input
                    id="medida-descricao"
                    type="text"
                    maxLength={200}
                    value={medidaDescricao}
                    onChange={(evento) => setMedidaDescricao(evento.target.value)}
                    required
                  />
                </div>

                <div className="campo-app">
                  <label htmlFor="medida-observacao">Observação</label>
                  <textarea
                    id="medida-observacao"
                    rows={2}
                    maxLength={500}
                    value={medidaObservacao}
                    onChange={(evento) => setMedidaObservacao(evento.target.value)}
                  />
                </div>

                <div className="campo-app">
                  <label htmlFor="medida-prazo">Prazo</label>
                  <input
                    id="medida-prazo"
                    type="date"
                    value={medidaPrazo}
                    onChange={(evento) => setMedidaPrazo(evento.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="botao-acao botao-acao-primario largura-total"
                  disabled={aGuardarMedida}
                >
                  {aGuardarMedida ? 'A guardar…' : 'Registar medida'}
                </button>
              </form>
            )}
          </section>

          <section className="cartao" aria-labelledby="resumo-procedimento">
            <div className="cartao-cabecalho">
              <h2 id="resumo-procedimento">Resumo do registo</h2>
            </div>

            <dl className="lista-resumo lista-resumo-vertical">
              <div>
                <dt>Estado</dt>
                <dd>
                  <span className={classeChip(estado)}>{estado}</span>
                </dd>
              </div>
              <div>
                <dt>Gravidade</dt>
                <dd>{NOMES_GRAVIDADE[ocorrencia.severity]}</dd>
              </div>
              <div>
                <dt>Alunos associados</dt>
                <dd className="mono forte">{totalAlunos}</dd>
              </div>
              <div>
                <dt>Testemunhas</dt>
                <dd className="mono forte">{ocorrencia.witnesses.length}</dd>
              </div>
              <div>
                <dt>Identificador</dt>
                <dd className="mono pequeno">{ocorrencia.id}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </PageContainer>
  );
}
