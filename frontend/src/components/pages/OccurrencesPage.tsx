import { useCallback, useEffect, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import { mensagemDeErro } from '../features/api/client.ts';
import {
  listarAlunos,
  listarTurmas,
  type Aluno,
  type Turma,
} from '../features/academic/academicApi.ts';
import {
  NOMES_GRAVIDADE,
  NOMES_LIGACAO,
  NOMES_PAPEL,
  anularOcorrencia,
  criarOcorrencia,
  listarOcorrencias,
  type Gravidade,
  type LigacaoTestemunha,
  type Ocorrencia,
  type PapelAluno,
} from '../features/incidents/incidentsApi.ts';

type Props = {
  token: string;
  podeCoordenar: boolean;
};

const GRAVIDADES: Gravidade[] = ['LOW', 'MEDIUM', 'HIGH'];
const PAPEIS: PapelAluno[] = ['SUSPECT', 'VICTIM', 'WITNESS'];
const LIGACOES: LigacaoTestemunha[] = ['PARENT', 'TEACHER', 'STUDENT', 'OTHER'];

const hoje = () => new Date().toISOString().slice(0, 10);

const formatarData = (valor: string) =>
  new Date(valor).toLocaleDateString('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

export default function OccurrencesPage({ token, podeCoordenar }: Props) {
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);

  const [filtros, setFiltros] = useState({ classId: '', from: '', to: '' });
  const [aCarregar, setACarregar] = useState(true);
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const [formulario, setFormulario] = useState({
    description: '',
    local: '',
    severity: 'MEDIUM' as Gravidade,
    date: hoje(),
  });
  const [selecionados, setSelecionados] = useState<Record<string, PapelAluno>>({});
  const [testemunhas, setTestemunhas] = useState<
    { name: string; bond: LigacaoTestemunha }[]
  >([{ name: '', bond: 'TEACHER' }]);
  const [erroFormulario, setErroFormulario] = useState<string | null>(null);

  const carregarOcorrencias = useCallback(
    async (classId: string, from: string, to: string) => {
      try {
        const lista = await listarOcorrencias(token, {
          classId: classId || undefined,
          from: from || undefined,
          to: to || undefined,
        });
        setOcorrencias(lista);
        setErro(null);
      } catch (e) {
        setErro(mensagemDeErro(e));
      } finally {
        setACarregar(false);
      }
    },
    [token],
  );

  useEffect(() => {
    async function iniciar() {
      try {
        const [turmasApi, alunosApi, ocorrenciasApi] = await Promise.all([
          listarTurmas(token),
          listarAlunos(token),
          listarOcorrencias(token),
        ]);
        setTurmas(turmasApi);
        setAlunos(alunosApi);
        setOcorrencias(ocorrenciasApi);
      } catch (e) {
        setErro(mensagemDeErro(e));
      } finally {
        setACarregar(false);
      }
    }
    void iniciar();
  }, [token]);

  async function aplicarFiltros(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    await carregarOcorrencias(filtros.classId, filtros.from, filtros.to);
  }

  function limparFiltros() {
    setFiltros({ classId: '', from: '', to: '' });
    void carregarOcorrencias('', '', '');
  }

  function alternarAluno(id: string) {
    setSelecionados((atuais) => {
      const copia = { ...atuais };
      if (copia[id]) {
        delete copia[id];
      } else {
        copia[id] = 'SUSPECT';
      }
      return copia;
    });
    setErroFormulario(null);
  }

  function alterarPapel(id: string, papel: PapelAluno) {
    setSelecionados((atuais) => ({ ...atuais, [id]: papel }));
  }

  function alterarTestemunha(
    indice: number,
    campo: 'name' | 'bond',
    valor: string,
  ) {
    setTestemunhas((atuais) =>
      atuais.map((item, i) =>
        i === indice ? { ...item, [campo]: valor } : item,
      ),
    );
  }

  async function submeterOcorrencia(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    setAviso(null);

    const escolhidos = Object.entries(selecionados).map(([studentId, role]) => ({
      studentId,
      role,
    }));

    if (escolhidos.length === 0) {
      setErroFormulario(
        'Associe pelo menos um aluno à ocorrência antes de guardar.',
      );
      return;
    }

    setErroFormulario(null);
    setAGuardar(true);

    try {
      const criada = await criarOcorrencia(token, {
        description: formulario.description,
        local: formulario.local,
        severity: formulario.severity,
        date: formulario.date || undefined,
        students: escolhidos,
        witnesses: testemunhas
          .filter((item) => item.name.trim().length >= 2)
          .map((item) => ({ name: item.name.trim(), bond: item.bond })),
      });

      setAviso(
        `Ocorrência de ${formatarData(criada.date)} registada em ${criada.local}.`,
      );
      setFormulario({
        description: '',
        local: '',
        severity: 'MEDIUM',
        date: hoje(),
      });
      setSelecionados({});
      setTestemunhas([{ name: '', bond: 'TEACHER' }]);
      await carregarOcorrencias(filtros.classId, filtros.from, filtros.to);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setAGuardar(false);
    }
  }

  async function anular(ocorrencia: Ocorrencia) {
    const motivo = window.prompt(
      'Motivo da anulação (fica registado no histórico):',
    );
    if (!motivo || motivo.trim().length < 3) return;

    setErro(null);
    setAviso(null);
    try {
      await anularOcorrencia(token, ocorrencia.id, motivo.trim());
      setAviso('Ocorrência anulada.');
      await carregarOcorrencias(filtros.classId, filtros.from, filtros.to);
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  }

  const alunosDaTurma = filtros.classId
    ? alunos.filter((aluno) => aluno.classId === filtros.classId)
    : alunos;

  return (
    <PageContainer
      etiqueta="M3 · Ocorrências"
      titulo="Ocorrências"
      subtitulo="Registe o que aconteceu, associe os alunos envolvidos e consulte por turma ou período."
    >
      {erro && (
        <p className="alerta-erro" role="alert">
          {erro}
        </p>
      )}
      {aviso && (
        <p className="alerta-sucesso" role="status">
          {aviso}
        </p>
      )}

      <section className="cartao bloco" aria-labelledby="filtros">
        <h2 id="filtros">Filtrar</h2>
        <form className="formulario-pesquisa" onSubmit={aplicarFiltros}>
          <div className="campo">
            <label htmlFor="filtro-turma-oc">Turma</label>
            <select
              id="filtro-turma-oc"
              value={filtros.classId}
              onChange={(e) =>
                setFiltros({ ...filtros, classId: e.target.value })
              }
            >
              <option value="">Todas as turmas</option>
              {turmas.map((turma) => (
                <option key={turma.id} value={turma.id}>
                  {turma.name}
                </option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="filtro-de">De</label>
            <input
              id="filtro-de"
              type="date"
              value={filtros.from}
              onChange={(e) => setFiltros({ ...filtros, from: e.target.value })}
            />
          </div>
          <div className="campo">
            <label htmlFor="filtro-ate">Até</label>
            <input
              id="filtro-ate"
              type="date"
              value={filtros.to}
              onChange={(e) => setFiltros({ ...filtros, to: e.target.value })}
            />
          </div>
          <div className="acoes-formulario">
            <button className="botao-primario" type="submit">
              Aplicar
            </button>
            <button
              type="button"
              className="botao-secundario"
              onClick={limparFiltros}
            >
              Limpar
            </button>
          </div>
        </form>
      </section>

      <section className="cartao bloco" aria-labelledby="form-ocorrencia">
        <h2 id="form-ocorrencia">Registar ocorrência</h2>
        <form className="formulario-ocorrencia" onSubmit={submeterOcorrencia}>
          <div className="formulario-grade">
            <div className="campo">
              <label htmlFor="oc-data">Data</label>
              <input
                id="oc-data"
                type="date"
                max={hoje()}
                value={formulario.date}
                onChange={(e) =>
                  setFormulario({ ...formulario, date: e.target.value })
                }
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="oc-local">Local</label>
              <input
                id="oc-local"
                value={formulario.local}
                onChange={(e) =>
                  setFormulario({ ...formulario, local: e.target.value })
                }
                placeholder="Ex.: Pátio, Sala 3"
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="oc-gravidade">Gravidade</label>
              <select
                id="oc-gravidade"
                value={formulario.severity}
                onChange={(e) =>
                  setFormulario({
                    ...formulario,
                    severity: e.target.value as Gravidade,
                  })
                }
              >
                {GRAVIDADES.map((gravidade) => (
                  <option key={gravidade} value={gravidade}>
                    {NOMES_GRAVIDADE[gravidade]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="campo">
            <label htmlFor="oc-descricao">Descrição</label>
            <textarea
              id="oc-descricao"
              rows={3}
              value={formulario.description}
              onChange={(e) =>
                setFormulario({ ...formulario, description: e.target.value })
              }
              placeholder="Descreva o que aconteceu, com detalhe suficiente para reconstituir os factos."
              required
            />
          </div>

          <fieldset className="grupo-campo">
            <legend>Alunos envolvidos</legend>
            <p className="nota-pequena">
              Marque os alunos e indique o papel de cada um. A turma é registada
              no momento da ocorrência.
            </p>
            {alunosDaTurma.length === 0 ? (
              <p className="estado-vazio">
                Não há alunos nesta turma. Registe primeiro os alunos no módulo
                «Alunos».
              </p>
            ) : (
              <ul className="lista-selecao">
                {alunosDaTurma.map((aluno) => {
                  const marcado = Boolean(selecionados[aluno.id]);
                  return (
                    <li key={aluno.id}>
                      <label className="opcao-aluno">
                        <input
                          type="checkbox"
                          checked={marcado}
                          onChange={() => alternarAluno(aluno.id)}
                        />
                        <span>
                          <strong>{aluno.name}</strong>{' '}
                          <span className="texto-suave">
                            {aluno.processNumber}
                            {aluno.class ? ` · ${aluno.class.name}` : ''}
                          </span>
                        </span>
                      </label>
                      <select
                        aria-label={`Papel de ${aluno.name}`}
                        value={selecionados[aluno.id] ?? 'SUSPECT'}
                        disabled={!marcado}
                        onChange={(e) =>
                          alterarPapel(aluno.id, e.target.value as PapelAluno)
                        }
                      >
                        {PAPEIS.map((papel) => (
                          <option key={papel} value={papel}>
                            {NOMES_PAPEL[papel]}
                          </option>
                        ))}
                      </select>
                    </li>
                  );
                })}
              </ul>
            )}
            {erroFormulario && (
              <p className="mensagem-erro" role="alert">
                {erroFormulario}
              </p>
            )}
          </fieldset>

          <fieldset className="grupo-campo">
            <legend>Testemunhas</legend>
            <p className="nota-pequena">
              Opcional. Registe quem viu o sucedido e a ligação à escola.
            </p>
            <ul className="lista-testemunhas">
              {testemunhas.map((testemunha, indice) => (
                <li key={`testemunha-${indice}`}>
                  <div className="campo">
                    <label htmlFor={`testemunha-nome-${indice}`}>Nome</label>
                    <input
                      id={`testemunha-nome-${indice}`}
                      value={testemunha.name}
                      onChange={(e) =>
                        alterarTestemunha(indice, 'name', e.target.value)
                      }
                      placeholder="Ex.: Professor Silva"
                    />
                  </div>
                  <div className="campo">
                    <label htmlFor={`testemunha-ligacao-${indice}`}>
                      Ligação
                    </label>
                    <select
                      id={`testemunha-ligacao-${indice}`}
                      value={testemunha.bond}
                      onChange={(e) =>
                        alterarTestemunha(indice, 'bond', e.target.value)
                      }
                    >
                      {LIGACOES.map((ligacao) => (
                        <option key={ligacao} value={ligacao}>
                          {NOMES_LIGACAO[ligacao]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    className="botao-ligacao"
                    onClick={() =>
                      setTestemunhas((atuais) =>
                        atuais.filter((_, i) => i !== indice),
                      )
                    }
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="botao-secundario"
              onClick={() =>
                setTestemunhas((atuais) => [
                  ...atuais,
                  { name: '', bond: 'TEACHER' },
                ])
              }
            >
              Adicionar testemunha
            </button>
          </fieldset>

          <button className="botao-primario" type="submit" disabled={aGuardar}>
            {aGuardar ? 'A guardar…' : 'Registar ocorrência'}
          </button>
        </form>
      </section>

      <section className="cartao bloco" aria-labelledby="lista-ocorrencias">
        <h2 id="lista-ocorrencias">
          Registadas ({ocorrencias.length})
        </h2>

        {aCarregar ? (
          <p role="status">A carregar ocorrências…</p>
        ) : ocorrencias.length === 0 ? (
          <p className="estado-vazio">
            Não há ocorrências para estes filtros. Limpe os filtros ou registe a
            primeira.
          </p>
        ) : (
          <ul className="lista-ocorrencias">
            {ocorrencias.map((ocorrencia) => (
              <li key={ocorrencia.id} className="ocorrencia">
                <div className="ocorrencia-topo">
                  <span className="ocorrencia-data">
                    {formatarData(ocorrencia.date)}
                  </span>
                  <span
                    className={`selo selo-${ocorrencia.severity.toLowerCase()}`}
                  >
                    {NOMES_GRAVIDADE[ocorrencia.severity]}
                  </span>
                  <span className="texto-suave">{ocorrencia.local}</span>
                </div>

                <p className="ocorrencia-descricao">{ocorrencia.description}</p>

                <p className="ocorrencia-alunos">
                  {ocorrencia.incidentStudents.map((item) => (
                    <span key={item.student.id} className="etiqueta-aluno">
                      {item.student.name}
                      <span className="texto-suave">
                        {' '}
                        · {NOMES_PAPEL[item.role]} · {item.classAtIncident.name}
                      </span>
                    </span>
                  ))}
                </p>

                {ocorrencia.witnesses.length > 0 && (
                  <p className="nota-pequena">
                    Testemunhas:{' '}
                    {ocorrencia.witnesses
                      .map(
                        (testemunha) =>
                          `${testemunha.name} (${NOMES_LIGACAO[testemunha.bond]})`,
                      )
                      .join(', ')}
                    .
                  </p>
                )}

                {podeCoordenar && (
                  <button
                    type="button"
                    className="botao-ligacao perigo"
                    onClick={() => void anular(ocorrencia)}
                  >
                    Anular ocorrência
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageContainer>
  );
}
