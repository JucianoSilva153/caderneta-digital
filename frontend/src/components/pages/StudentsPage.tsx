import { useCallback, useEffect, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import { mensagemDeErro } from '../features/api/client.ts';
import {
  apagarAluno,
  criarAluno,
  listarAlunos,
  listarTurmas,
  type Aluno,
  type Turma,
} from '../features/academic/academicApi.ts';

type Props = {
  token: string;
  podeEscrever: boolean;
};

const ANO_LETIVO = '2026/2027';

export default function StudentsPage({ token, podeEscrever }: Props) {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);

  const [pesquisa, setPesquisa] = useState('');
  const [turmaFiltro, setTurmaFiltro] = useState('');

  const [aCarregar, setACarregar] = useState(true);
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const [novoAluno, setNovoAluno] = useState({
    name: '',
    processNumber: '',
    birthYear: '',
    classId: '',
  });

  const carregarAlunos = useCallback(
    async (search: string, classId: string) => {
      try {
        const lista = await listarAlunos(token, { search, classId });
        setAlunos(lista);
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
        const [turmasApi, alunosApi] = await Promise.all([
          listarTurmas(token),
          listarAlunos(token),
        ]);
        setTurmas(turmasApi);
        setAlunos(alunosApi);
      } catch (e) {
        setErro(mensagemDeErro(e));
      } finally {
        setACarregar(false);
      }
    }
    void iniciar();
  }, [token]);

  async function pesquisar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    await carregarAlunos(pesquisa, turmaFiltro);
  }

  function limparFiltros() {
    setPesquisa('');
    setTurmaFiltro('');
    void carregarAlunos('', '');
  }

  async function submeterAluno(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAGuardar(true);
    setErro(null);
    setAviso(null);
    try {
      const criado = await criarAluno(token, novoAluno);
      setAviso(`Aluno ${criado.name} registado.`);
      setNovoAluno({ name: '', processNumber: '', birthYear: '', classId: '' });
      await carregarAlunos(pesquisa, turmaFiltro);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setAGuardar(false);
    }
  }

  async function eliminar(aluno: Aluno) {
    if (!window.confirm(`Eliminar o aluno ${aluno.name}?`)) return;

    setErro(null);
    setAviso(null);
    try {
      await apagarAluno(token, aluno.id);
      setAviso(`Aluno ${aluno.name} eliminado.`);
      await carregarAlunos(pesquisa, turmaFiltro);
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  }

  return (
    <PageContainer
      etiqueta="M2 · Turmas e alunos"
      titulo="Alunos"
      subtitulo="Registe alunos na turma e encontre-os pelo nome ou número de processo."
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

      <section className="cartao bloco" aria-labelledby="pesquisa-alunos">
        <h2 id="pesquisa-alunos">Pesquisar</h2>
        <form className="formulario-pesquisa" onSubmit={pesquisar} role="search">
          <div className="campo">
            <label htmlFor="pesquisa">Nome ou número de processo</label>
            <input
              id="pesquisa"
              type="search"
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              placeholder="Ex.: Ana ou 2026/001"
            />
          </div>
          <div className="campo">
            <label htmlFor="filtro-turma">Turma</label>
            <select
              id="filtro-turma"
              value={turmaFiltro}
              onChange={(e) => setTurmaFiltro(e.target.value)}
            >
              <option value="">Todas as turmas</option>
              {turmas.map((turma) => (
                <option key={turma.id} value={turma.id}>
                  {turma.name} ({turma.academicYear})
                </option>
              ))}
            </select>
          </div>
          <div className="acoes-formulario">
            <button className="botao-primario" type="submit">
              Pesquisar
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

      {podeEscrever && (
        <section className="cartao bloco" aria-labelledby="form-aluno">
          <h2 id="form-aluno">Novo aluno</h2>
          <form className="formulario-grade" onSubmit={submeterAluno}>
            <div className="campo">
              <label htmlFor="aluno-nome">Nome completo</label>
              <input
                id="aluno-nome"
                value={novoAluno.name}
                onChange={(e) =>
                  setNovoAluno({ ...novoAluno, name: e.target.value })
                }
                placeholder="Ex.: Ana Costa"
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="aluno-processo">Número de processo</label>
              <input
                id="aluno-processo"
                value={novoAluno.processNumber}
                onChange={(e) =>
                  setNovoAluno({ ...novoAluno, processNumber: e.target.value })
                }
                placeholder="Ex.: 2026/001"
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="aluno-nascimento">Ano de nascimento</label>
              <input
                id="aluno-nascimento"
                inputMode="numeric"
                maxLength={4}
                value={novoAluno.birthYear}
                onChange={(e) =>
                  setNovoAluno({ ...novoAluno, birthYear: e.target.value })
                }
                placeholder="Ex.: 2009"
                required
              />
            </div>
            <div className="campo">
              <label htmlFor="aluno-turma">Turma</label>
              <select
                id="aluno-turma"
                value={novoAluno.classId}
                onChange={(e) =>
                  setNovoAluno({ ...novoAluno, classId: e.target.value })
                }
                required
              >
                <option value="">Escolha uma turma</option>
                {turmas.map((turma) => (
                  <option key={turma.id} value={turma.id}>
                    {turma.name} · {turma.grade.course.name} · {turma.shift.name}
                  </option>
                ))}
              </select>
            </div>
            <button className="botao-primario" type="submit" disabled={aGuardar}>
              Registar aluno
            </button>
          </form>
          <p className="nota-pequena">Ano letivo corrente: {ANO_LETIVO}.</p>
        </section>
      )}

      <section className="cartao bloco" aria-labelledby="lista-alunos">
        <h2 id="lista-alunos">Resultados ({alunos.length})</h2>

        {aCarregar ? (
          <p role="status">A carregar alunos…</p>
        ) : alunos.length === 0 ? (
          <p className="estado-vazio">
            Nenhum aluno encontrado. Verifique o número de processo ou a turma e
            tente novamente.
          </p>
        ) : (
          <div className="tabela-envolvente">
            <table className="tabela">
              <caption className="sr-only">
                Lista de alunos com processo, ano de nascimento e turma
              </caption>
              <thead>
                <tr>
                  <th scope="col">Processo</th>
                  <th scope="col">Nome</th>
                  <th scope="col">Nascimento</th>
                  <th scope="col">Turma</th>
                  <th scope="col">Curso</th>
                  {podeEscrever && <th scope="col">Ações</th>}
                </tr>
              </thead>
              <tbody>
                {alunos.map((aluno) => (
                  <tr key={aluno.id}>
                    <th scope="row">{aluno.processNumber}</th>
                    <td>{aluno.name}</td>
                    <td>{aluno.birthYear}</td>
                    <td>{aluno.class?.name ?? '—'}</td>
                    <td>{aluno.class?.grade.course.name ?? '—'}</td>
                    {podeEscrever && (
                      <td>
                        <button
                          type="button"
                          className="botao-ligacao perigo"
                          onClick={() => void eliminar(aluno)}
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
    </PageContainer>
  );
}
