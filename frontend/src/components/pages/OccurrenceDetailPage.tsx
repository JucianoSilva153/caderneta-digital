import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import {
  adicionarTestemunha,
  associarAluno,
  obterOcorrencia,
  removerTestemunha,
} from '../features/api/ocorrenciasApi.ts';
import { listarTurmas } from '../features/api/turmasApi.ts';
import { listarAlunos } from '../features/api/alunosApi.ts';
import { listarMedidasDaOcorrencia } from '../features/api/medidasApi.ts';
import {
  NOMES_ESTADO,
  NOMES_ESTADO_MEDIDA,
  NOMES_GRAVIDADE,
  NOMES_LIGACAO,
  NOMES_PAPEL,
  iniciais,
  type Aluno,
  type LigacaoTestemunha,
  type Medida,
  type Ocorrencia,
  type PapelAluno,
  type Turma,
} from '../features/api/tipos.ts';
import { ErroApi, type TipoUtilizador } from '../features/auth/authApi.ts';

type Props = {
  ocorrenciaId?: string;
  perfil: TipoUtilizador;
};

const PAPEIS: PapelAluno[] = ['SUSPECT', 'VICTIM', 'WITNESS'];
const LIGACOES: LigacaoTestemunha[] = ['PARENT', 'TEACHER', 'STUDENT', 'OTHER'];

function formatarDataHora(dataIso: string): string {
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return '—';
  return `${data.toLocaleDateString('pt-PT')} · ${data.toLocaleTimeString('pt-PT', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

function formatarData(dataIso: string): string {
  const data = new Date(dataIso);
  return Number.isNaN(data.getTime()) ? '—' : data.toLocaleDateString('pt-PT');
}

export default function OccurrenceDetailPage({ ocorrenciaId, perfil }: Props) {
  const podeGerir = perfil === 'ADMIN' || perfil === 'COORDINATOR';

  const [ocorrencia, setOcorrencia] = useState<Ocorrencia | null>(null);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [medidas, setMedidas] = useState<Medida[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const [alunoSelecionado, setAlunoSelecionado] = useState('');
  const [papel, setPapel] = useState<PapelAluno>('SUSPECT');
  const [testemunhaNome, setTestemunhaNome] = useState('');
  const [ligacao, setLigacao] = useState<LigacaoTestemunha>('PARENT');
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
          // `GET /class` está reservado a ADMIN/COORDINATOR; o perfil EMPLOYEE
          // nunca chega a ver esta página (o detalhe também exige esse perfil).
          podeGerir ? listarTurmas() : Promise.resolve(null),
        ]);

        if (!ativo) return;
        setOcorrencia(dados);
        setTurmas(listaTurmas?.data ?? []);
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
        setCarregando(false);
        return;
      }

      const [medidasOuErro] = await Promise.allSettled([
        listarMedidasDaOcorrencia(ocorrenciaId),
      ]);

      if (!ativo) return;
      if (medidasOuErro.status === 'fulfilled') setMedidas(medidasOuErro.value);

      if (podeGerir) {
        const alunosOuErro = await Promise.allSettled([listarAlunos({ limit: 100 })]);
        if (!ativo) return;
        if (alunosOuErro[0].status === 'fulfilled') setAlunos(alunosOuErro[0].value.data);
      }

      setCarregando(false);
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [ocorrenciaId, podeGerir]);

  const nomesTurmas = useMemo(() => {
    const mapa = new Map<string, string>();
    turmas.forEach((item) => mapa.set(item.id, item.name));
    return mapa;
  }, [turmas]);

  const alunosDisponiveis = useMemo(() => {
    if (!ocorrencia) return [];
    const associados = new Set(ocorrencia.incidentStudents.map((item) => item.student.id));
    return alunos.filter((aluno) => !associados.has(aluno.id));
  }, [alunos, ocorrencia]);

  async function recarregarOcorrencia() {
    if (!ocorrenciaId) return;
    const dados = await obterOcorrencia(ocorrenciaId);
    setOcorrencia(dados);
  }

  async function adicionarAluno(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErroIntervenientes(null);
    setMensagem(null);

    if (!ocorrenciaId || !alunoSelecionado) {
      setErroIntervenientes('Escolha o aluno a associar à ocorrência.');
      return;
    }

    setAGuardarInterveniente(true);

    try {
      await associarAluno(ocorrenciaId, alunoSelecionado, papel);
      await recarregarOcorrencia();
      setAlunoSelecionado('');
      setMensagem('Aluno associado à ocorrência.');
    } catch (falha) {
      setErroIntervenientes(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível associar o aluno à ocorrência.',
      );
    } finally {
      setAGuardarInterveniente(false);
    }
  }

  async function adicionarNovaTestemunha(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErroIntervenientes(null);
    setMensagem(null);

    if (!ocorrenciaId || !testemunhaNome.trim()) {
      setErroIntervenientes('Indique o nome da testemunha.');
      return;
    }

    setAGuardarInterveniente(true);

    try {
      const criada = await adicionarTestemunha(ocorrenciaId, {
        name: testemunhaNome.trim(),
        bond: ligacao,
      });
      setOcorrencia((atual) =>
        atual ? { ...atual, witnesses: [...atual.witnesses, criada] } : atual,
      );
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

  async function remover(witnessId: string, nome: string) {
    if (!ocorrenciaId) return;
    if (!window.confirm(`Remover a testemunha ${nome}?`)) return;

    setErroIntervenientes(null);
    setMensagem(null);

    try {
      await removerTestemunha(ocorrenciaId, witnessId);
      setOcorrencia((atual) =>
        atual
          ? { ...atual, witnesses: atual.witnesses.filter((item) => item.id !== witnessId) }
          : atual,
      );
      setMensagem('Testemunha removida.');
    } catch (falha) {
      setErroIntervenientes(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível remover a testemunha.',
      );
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

      {erroIntervenientes && (
        <p className="aviso-accoes" role="alert">
          {erroIntervenientes}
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

            {podeGerir && (
              <form className="formulario-estado-medida" onSubmit={adicionarAluno}>
                <div className="campo-app">
                  <label htmlFor="interveniente-aluno">Adicionar aluno</label>
                  <select
                    id="interveniente-aluno"
                    value={alunoSelecionado}
                    onChange={(evento) => setAlunoSelecionado(evento.target.value)}
                    disabled={aGuardarInterveniente || alunosDisponiveis.length === 0}
                  >
                    <option value="">
                      {alunosDisponiveis.length === 0
                        ? 'Todos os alunos já estão associados'
                        : 'Escolha o aluno'}
                    </option>
                    {alunosDisponiveis.map((aluno) => (
                      <option key={aluno.id} value={aluno.id}>
                        {aluno.name} · {aluno.processNumber}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="campo-app">
                  <label htmlFor="interveniente-papel">Papel</label>
                  <select
                    id="interveniente-papel"
                    value={papel}
                    onChange={(evento) => setPapel(evento.target.value as PapelAluno)}
                    disabled={aGuardarInterveniente}
                  >
                    {PAPEIS.map((valor) => (
                      <option key={valor} value={valor}>
                        {NOMES_PAPEL[valor]}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="botao-acao botao-acao-pequeno botao-acao-secundario"
                  disabled={aGuardarInterveniente || !alunoSelecionado}
                >
                  {aGuardarInterveniente ? 'A guardar…' : 'Associar'}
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
                    {podeGerir && (
                      <button
                        type="button"
                        className="botao-acao botao-acao-pequeno botao-acao-neutro"
                        onClick={() => void remover(testemunha.id, testemunha.name)}
                        aria-label={`Remover testemunha ${testemunha.name}`}
                      >
                        <Icone nome="fechar" tamanho={14} />
                        Remover
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {podeGerir && (
              <form className="formulario-estado-medida" onSubmit={adicionarNovaTestemunha}>
                <div className="campo-app">
                  <label htmlFor="testemunha-nome">Nome da testemunha</label>
                  <input
                    id="testemunha-nome"
                    type="text"
                    maxLength={100}
                    value={testemunhaNome}
                    onChange={(evento) => setTestemunhaNome(evento.target.value)}
                    placeholder="Ex.: Professora Ana Costa"
                    disabled={aGuardarInterveniente}
                  />
                </div>

                <div className="campo-app">
                  <label htmlFor="testemunha-ligacao">Ligação à escola</label>
                  <select
                    id="testemunha-ligacao"
                    value={ligacao}
                    onChange={(evento) =>
                      setLigacao(evento.target.value as LigacaoTestemunha)
                    }
                    disabled={aGuardarInterveniente}
                  >
                    {LIGACOES.map((valor) => (
                      <option key={valor} value={valor}>
                        {NOMES_LIGACAO[valor]}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="botao-acao botao-acao-pequeno botao-acao-secundario"
                  disabled={aGuardarInterveniente || !testemunhaNome.trim()}
                >
                  <Icone nome="add" tamanho={14} />
                  Adicionar
                </button>
              </form>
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
          <section className="cartao" aria-labelledby="medidas-prazos">
            <div className="cartao-cabecalho">
              <div className="linha-com-icone">
                <h2 id="medidas-prazos">Medidas disciplinares</h2>
                <span className="contador">{medidas.length}</span>
              </div>
              <span className="etiqueta-seccao">Pedagógicas</span>
            </div>

            {medidas.length === 0 ? (
              <div className="estado-vazio compacto">
                <p>Ainda não foram registadas medidas para os alunos desta ocorrência.</p>
              </div>
            ) : (
              <ul className="lista-medidas">
                {medidas.map((medida) => (
                  <li key={medida.id}>
                    <div className="linha-entre">
                      <strong>{medida.description}</strong>
                      <span className={classeChip(NOMES_ESTADO_MEDIDA[medida.state])}>
                        {NOMES_ESTADO_MEDIDA[medida.state]}
                      </span>
                    </div>
                    <span className="texto-secundario mini">
                      {medida.incidentStudent.student.name} · registada a{' '}
                      {formatarData(medida.date)}
                      {medida.dueDate ? ` · prazo ${formatarData(medida.dueDate)}` : ''}
                    </span>
                    {medida.isOverdue && (
                      <span className="texto-erro mini forte">Prazo ultrapassado.</span>
                    )}
                    <a
                      className="ligacao-acao pequeno"
                      href={`#/alunos/${encodeURIComponent(medida.incidentStudent.student.id)}`}
                    >
                      Gerir na ficha do aluno
                      <Icone nome="abrir" tamanho={14} />
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <p className="texto-secundario mini">
              O estado e o histórico de cada medida são geridos na ficha do aluno, por
              administradores e coordenadores.
            </p>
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
                <dt>Medidas</dt>
                <dd className="mono forte">{medidas.length}</dd>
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
