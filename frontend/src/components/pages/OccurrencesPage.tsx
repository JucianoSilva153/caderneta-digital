import { useMemo, useState, type FormEvent } from 'react';
import Navbar from '../layout/Navbar.tsx';
import PageContainer from '../layout/PageContainer.tsx';
import { type Utilizador } from '../features/auth/authApi.ts';
import {
  ALUNOS,
  NOMES_GRAVIDADE,
  NOMES_LIGACAO,
  NOMES_PAPEL,
  OCORRENCIAS,
  TURMAS,
  turmaDoAluno,
  type Gravidade,
  type LigacaoTestemunha,
  type Ocorrencia,
  type PapelAluno,
} from '../features/incidents/dadosFicticios.ts';

type Props = {
  utilizador: Utilizador;
  aoTerminarSessao: () => void;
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

const proximoId = (prefixo: string) =>
  `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** Filtros aplicados: `null` devolve tudo. */
type Filtros = { classId: string; from: string; to: string };

const SEM_FILTROS: Filtros = { classId: '', from: '', to: '' };

/**
 * M3 — ocorrências.
 *
 * Lista, filtros, registo com vários alunos e testemunhas, e anulação com
 * motivo. A API do M3 (issue #47) ainda não existe, por isso a página trabalha
 * sobre dados fictícios em memória (`dadosFicticios.ts`). O ecrã já segue o
 * contrato previsto para `/api/incidents`.
 */
export default function OccurrencesPage({ utilizador, aoTerminarSessao }: Props) {
  const podeCoordenar =
    utilizador.userType === 'ADMIN' || utilizador.userType === 'COORDINATOR';

  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>(() => [
    ...OCORRENCIAS,
  ]);

  const [filtros, setFiltros] = useState<Filtros>(SEM_FILTROS);
  const [aplicados, setAplicados] = useState<Filtros>(SEM_FILTROS);

  const [aviso, setAviso] = useState<string | null>(null);
  const [erroFormulario, setErroFormulario] = useState<string | null>(null);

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

  const [aAnular, setAAnular] = useState<string | null>(null);
  const [motivo, setMotivo] = useState('');
  const [erroAnulacao, setErroAnulacao] = useState<string | null>(null);

  const visiveis = useMemo(() => {
    return ocorrencias
      .filter((ocorrencia) => {
        if (aplicados.classId) {
          const pertence = ocorrencia.incidentStudents.some(
            (item) => item.classAtIncident.id === aplicados.classId,
          );
          if (!pertence) return false;
        }
        if (aplicados.from && ocorrencia.date < aplicados.from) return false;
        if (aplicados.to && ocorrencia.date > aplicados.to) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [ocorrencias, aplicados]);

  const alunosDaTurma = filtros.classId
    ? ALUNOS.filter((aluno) => aluno.classId === filtros.classId)
    : ALUNOS;

  function aplicarFiltros(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAplicados(filtros);
    setAviso(null);
  }

  function limparFiltros() {
    setFiltros(SEM_FILTROS);
    setAplicados(SEM_FILTROS);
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

  function submeterOcorrencia(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAviso(null);

    const escolhidos = Object.entries(selecionados);
    if (escolhidos.length === 0) {
      setErroFormulario(
        'Associe pelo menos um aluno à ocorrência antes de guardar.',
      );
      return;
    }

    setErroFormulario(null);

    const alunosEnvolvidos = escolhidos.flatMap(([studentId, role]) => {
      const aluno = ALUNOS.find((item) => item.id === studentId);
      if (!aluno) return [];
      return [
        {
          student: aluno,
          classAtIncident: turmaDoAluno(aluno),
          role,
        },
      ];
    });

    const nova: Ocorrencia = {
      id: proximoId('oc'),
      description: formulario.description.trim(),
      local: formulario.local.trim(),
      severity: formulario.severity,
      date: formulario.date || hoje(),
      canceled: false,
      incidentStudents: alunosEnvolvidos,
      witnesses: testemunhas
        .filter((item) => item.name.trim().length >= 2)
        .map((item) => ({
          id: proximoId('test'),
          name: item.name.trim(),
          bond: item.bond,
        })),
    };

    setOcorrencias((atuais) => [...atuais, nova]);
    setAviso(
      `Ocorrência de ${formatarData(nova.date)} registada em ${nova.local}.`,
    );
    setFormulario({
      description: '',
      local: '',
      severity: 'MEDIUM',
      date: hoje(),
    });
    setSelecionados({});
    setTestemunhas([{ name: '', bond: 'TEACHER' }]);
  }

  function confirmarAnulacao(ocorrencia: Ocorrencia) {
    const texto = motivo.trim();
    if (texto.length < 3) {
      setErroAnulacao('Indique o motivo da anulação (pelo menos 3 caracteres).');
      return;
    }

    setOcorrencias((atuais) =>
      atuais.map((item) =>
        item.id === ocorrencia.id
          ? {
              ...item,
              canceled: true,
              cancelReason: texto,
              canceladaPor: utilizador.name,
            }
          : item,
      ),
    );
    setAAnular(null);
    setMotivo('');
    setErroAnulacao(null);
    setAviso(`Ocorrência de ${formatarData(ocorrencia.date)} anulada.`);
  }

  return (
    <div className="aplicacao">
      <a className="skip-link" href="#conteudo-principal">
        Saltar para o conteúdo
      </a>

      <Navbar utilizador={utilizador} aoTerminarSessao={aoTerminarSessao} />

      <PageContainer
        etiqueta="M3 · Ocorrências"
        titulo="Ocorrências"
        subtitulo="Registe o que aconteceu, associe os alunos envolvidos e consulte por turma ou período."
      >
        <p className="nota-ficticia" role="note">
          Ecrã em dados fictícios (RNF-05). A API do Módulo 3 ainda não está
          ligada — ver issue #47. Recarregar repõe os dados iniciais.
        </p>

        {aviso && (
          <p className="alerta-sucesso" role="status">
            {aviso}
          </p>
        )}

        <section className="cartao bloco" aria-labelledby="filtros">
          <h2 id="filtros">Filtrar</h2>
          <form className="formulario-pesquisa" onSubmit={aplicarFiltros}>
            <div className="campo">
              <label htmlFor="filtro-turma">Turma</label>
              <select
                id="filtro-turma"
                value={filtros.classId}
                onChange={(e) =>
                  setFiltros({ ...filtros, classId: e.target.value })
                }
              >
                <option value="">Todas as turmas</option>
                {TURMAS.map((turma) => (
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
                Marque os alunos e indique o papel de cada um. A turma fica
                registada no momento da ocorrência.
              </p>
              {alunosDaTurma.length === 0 ? (
                <p className="estado-vazio">
                  Não há alunos nesta turma na lista fictícia.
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
                              {aluno.processNumber} ·{' '}
                              {turmaDoAluno(aluno).name}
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

            <button className="botao-primario" type="submit">
              Registar ocorrência
            </button>
          </form>
        </section>

        <section className="cartao bloco" aria-labelledby="lista-ocorrencias">
          <h2 id="lista-ocorrencias">Registadas ({visiveis.length})</h2>

          {visiveis.length === 0 ? (
            <p className="estado-vazio">
              Não há ocorrências para estes filtros. Limpe os filtros ou registe
              a primeira.
            </p>
          ) : (
            <ul className="lista-ocorrencias">
              {visiveis.map((ocorrencia) => (
                <li
                  key={ocorrencia.id}
                  className={
                    ocorrencia.canceled ? 'ocorrencia cancelada' : 'ocorrencia'
                  }
                >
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
                    {ocorrencia.canceled && (
                      <span className="selo selo-anulada">Anulada</span>
                    )}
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

                  {ocorrencia.canceled && ocorrencia.cancelReason && (
                    <p className="nota-pequena texto-anulada">
                      Motivo da anulação: {ocorrencia.cancelReason}
                      {ocorrencia.canceladaPor
                        ? ` — ${ocorrencia.canceladaPor}`
                        : ''}
                    </p>
                  )}

                  {podeCoordenar && !ocorrencia.canceled && (
                    <>
                      {aAnular === ocorrencia.id ? (
                        <div className="caixa-anulacao">
                          <div className="campo">
                            <label htmlFor={`motivo-${ocorrencia.id}`}>
                              Motivo da anulação
                            </label>
                            <textarea
                              id={`motivo-${ocorrencia.id}`}
                              rows={2}
                              value={motivo}
                              onChange={(e) => {
                                setMotivo(e.target.value);
                                setErroAnulacao(null);
                              }}
                              placeholder="Ex.: registo duplicado"
                            />
                          </div>
                          {erroAnulacao && (
                            <p className="mensagem-erro" role="alert">
                              {erroAnulacao}
                            </p>
                          )}
                          <div className="acoes-formulario">
                            <button
                              type="button"
                              className="botao-primario"
                              onClick={() => confirmarAnulacao(ocorrencia)}
                            >
                              Confirmar anulação
                            </button>
                            <button
                              type="button"
                              className="botao-secundario"
                              onClick={() => {
                                setAAnular(null);
                                setMotivo('');
                                setErroAnulacao(null);
                              }}
                            >
                              Desistir
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="botao-ligacao perigo"
                          onClick={() => {
                            setAAnular(ocorrencia.id);
                            setMotivo('');
                            setErroAnulacao(null);
                          }}
                        >
                          Anular ocorrência
                        </button>
                      )}
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </PageContainer>
    </div>
  );
}
