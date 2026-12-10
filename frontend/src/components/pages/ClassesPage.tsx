import { useCallback, useEffect, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import { mensagemDeErro } from '../features/api/client.ts';
import {
  apagarTurma,
  criarClasse,
  criarCurso,
  criarTurma,
  criarTurno,
  listarClasses,
  listarCursos,
  listarTurmas,
  listarTurnos,
  type Classe,
  type Curso,
  type Turma,
  type Turno,
} from '../features/academic/academicApi.ts';

type Props = {
  token: string;
  podeEscrever: boolean;
};

const ANO_LETIVO = '2026/2027';

export default function ClassesPage({ token, podeEscrever }: Props) {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);

  const [aCarregar, setACarregar] = useState(true);
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const [novoTurno, setNovoTurno] = useState('');
  const [novoCurso, setNovoCurso] = useState('');
  const [novaClasse, setNovaClasse] = useState({ name: '', courseId: '' });
  const [novaTurma, setNovaTurma] = useState({
    name: '',
    gradeId: '',
    shiftId: '',
  });

  const carregar = useCallback(async () => {
    try {
      const [turmasApi, turnosApi, cursosApi, classesApi] = await Promise.all([
        listarTurmas(token),
        listarTurnos(token),
        listarCursos(token),
        listarClasses(token),
      ]);
      setTurmas(turmasApi);
      setTurnos(turnosApi);
      setCursos(cursosApi);
      setClasses(classesApi);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setACarregar(false);
    }
  }, [token]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function executar(acao: () => Promise<unknown>, mensagem: string) {
    setAGuardar(true);
    setErro(null);
    setAviso(null);
    try {
      await acao();
      setAviso(mensagem);
      await carregar();
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setAGuardar(false);
    }
  }

  async function submeterTurno(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    await executar(async () => {
      await criarTurno(token, { name: novoTurno });
      setNovoTurno('');
    }, 'Turno criado.');
  }

  async function submeterCurso(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    await executar(async () => {
      await criarCurso(token, { name: novoCurso });
      setNovoCurso('');
    }, 'Curso criado.');
  }

  async function submeterClasse(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    await executar(async () => {
      await criarClasse(token, {
        name: novaClasse.name,
        courseId: novaClasse.courseId,
      });
      setNovaClasse({ name: '', courseId: '' });
    }, 'Classe criada.');
  }

  async function submeterTurma(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    await executar(async () => {
      await criarTurma(token, {
        name: novaTurma.name,
        academicYear: ANO_LETIVO,
        gradeId: novaTurma.gradeId,
        shiftId: novaTurma.shiftId,
      });
      setNovaTurma({ name: '', gradeId: '', shiftId: '' });
    }, 'Turma criada.');
  }

  return (
    <PageContainer
      etiqueta="M2 · Turmas e alunos"
      titulo="Turmas"
      subtitulo="Estrutura escolar do turno: turnos, cursos, classes e turmas. Os dados fictícios vêm do seed."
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

      {aCarregar ? (
        <p role="status">A carregar turmas…</p>
      ) : (
        <>
          <section className="cartao bloco" aria-labelledby="lista-turmas">
            <div className="bloco-cabecalho">
              <h2 id="lista-turmas">Turmas ({turmas.length})</h2>
            </div>

            {turmas.length === 0 ? (
              <p className="estado-vazio">
                Ainda não há turmas. Crie a estrutura abaixo e depois a turma.
              </p>
            ) : (
              <div className="tabela-envolvente">
                <table className="tabela">
                  <caption className="sr-only">
                    Lista de turmas com ano letivo, classe, turno e número de alunos
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Turma</th>
                      <th scope="col">Ano letivo</th>
                      <th scope="col">Classe</th>
                      <th scope="col">Curso</th>
                      <th scope="col">Turno</th>
                      <th scope="col">Alunos</th>
                      {podeEscrever && <th scope="col">Ações</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {turmas.map((turma) => (
                      <tr key={turma.id}>
                        <th scope="row">{turma.name}</th>
                        <td>{turma.academicYear}</td>
                        <td>{turma.grade.name}</td>
                        <td>{turma.grade.course.name}</td>
                        <td>{turma.shift.name}</td>
                        <td>{turma._count?.students ?? 0}</td>
                        {podeEscrever && (
                          <td>
                            <button
                              type="button"
                              className="botao-ligacao perigo"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Eliminar a turma ${turma.name}? Esta ação não pode ser anulada.`,
                                  )
                                ) {
                                  void executar(
                                    () => apagarTurma(token, turma.id),
                                    'Turma eliminada.',
                                  );
                                }
                              }}
                            >
                              Eliminar
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {podeEscrever ? (
            <div className="grelha-painel">
              <section className="cartao bloco" aria-labelledby="form-turno">
                <h2 id="form-turno">Novo turno</h2>
                <form className="formulario-linha" onSubmit={submeterTurno}>
                  <div className="campo">
                    <label htmlFor="turno-nome">Nome do turno</label>
                    <input
                      id="turno-nome"
                      value={novoTurno}
                      onChange={(e) => setNovoTurno(e.target.value)}
                      placeholder="Ex.: Manhã"
                      required
                    />
                  </div>
                  <button className="botao-primario" type="submit" disabled={aGuardar}>
                    Criar turno
                  </button>
                </form>
                <p className="nota-pequena">
                  Turnos existentes: {turnos.map((t) => t.name).join(', ') || 'nenhum'}.
                </p>
              </section>

              <section className="cartao bloco" aria-labelledby="form-curso">
                <h2 id="form-curso">Novo curso</h2>
                <form className="formulario-linha" onSubmit={submeterCurso}>
                  <div className="campo">
                    <label htmlFor="curso-nome">Nome do curso</label>
                    <input
                      id="curso-nome"
                      value={novoCurso}
                      onChange={(e) => setNovoCurso(e.target.value)}
                      placeholder="Ex.: Informática"
                      required
                    />
                  </div>
                  <button className="botao-primario" type="submit" disabled={aGuardar}>
                    Criar curso
                  </button>
                </form>
                <p className="nota-pequena">
                  Cursos existentes: {cursos.map((c) => c.name).join(', ') || 'nenhum'}.
                </p>
              </section>

              <section className="cartao bloco" aria-labelledby="form-classe">
                <h2 id="form-classe">Nova classe</h2>
                <form className="formulario-linha" onSubmit={submeterClasse}>
                  <div className="campo">
                    <label htmlFor="classe-curso">Curso</label>
                    <select
                      id="classe-curso"
                      value={novaClasse.courseId}
                      onChange={(e) =>
                        setNovaClasse({ ...novaClasse, courseId: e.target.value })
                      }
                      required
                    >
                      <option value="">Escolha um curso</option>
                      {cursos.map((curso) => (
                        <option key={curso.id} value={curso.id}>
                          {curso.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="campo">
                    <label htmlFor="classe-nome">Classe</label>
                    <input
                      id="classe-nome"
                      value={novaClasse.name}
                      onChange={(e) =>
                        setNovaClasse({ ...novaClasse, name: e.target.value })
                      }
                      placeholder="Ex.: 10.ª"
                      required
                    />
                  </div>
                  <button className="botao-primario" type="submit" disabled={aGuardar}>
                    Criar classe
                  </button>
                </form>
                <p className="nota-pequena">
                  Classes existentes:{' '}
                  {classes.map((c) => `${c.name} (${c.course?.name})`).join(', ') || 'nenhuma'}.
                </p>
              </section>

              <section className="cartao bloco" aria-labelledby="form-turma">
                <h2 id="form-turma">Nova turma</h2>
                <form className="formulario-grade" onSubmit={submeterTurma}>
                  <div className="campo">
                    <label htmlFor="turma-classe">Classe</label>
                    <select
                      id="turma-classe"
                      value={novaTurma.gradeId}
                      onChange={(e) =>
                        setNovaTurma({ ...novaTurma, gradeId: e.target.value })
                      }
                      required
                    >
                      <option value="">Escolha uma classe</option>
                      {classes.map((classe) => (
                        <option key={classe.id} value={classe.id}>
                          {classe.name} · {classe.course?.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="campo">
                    <label htmlFor="turma-turno">Turno</label>
                    <select
                      id="turma-turno"
                      value={novaTurma.shiftId}
                      onChange={(e) =>
                        setNovaTurma({ ...novaTurma, shiftId: e.target.value })
                      }
                      required
                    >
                      <option value="">Escolha um turno</option>
                      {turnos.map((turno) => (
                        <option key={turno.id} value={turno.id}>
                          {turno.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="campo">
                    <label htmlFor="turma-nome">Nome da turma</label>
                    <input
                      id="turma-nome"
                      value={novaTurma.name}
                      onChange={(e) =>
                        setNovaTurma({ ...novaTurma, name: e.target.value })
                      }
                      placeholder="Ex.: 10.ª I1"
                      required
                    />
                  </div>
                  <p className="nota-pequena">Ano letivo fixo: {ANO_LETIVO}.</p>
                  <button className="botao-primario" type="submit" disabled={aGuardar}>
                    Criar turma
                  </button>
                </form>
              </section>
            </div>
          ) : (
            <p className="nota-pequena">
              O seu perfil só pode consultar turmas. A criação está reservada ao
              coordenador e ao administrador.
            </p>
          )}
        </>
      )}
    </PageContainer>
  );
}
