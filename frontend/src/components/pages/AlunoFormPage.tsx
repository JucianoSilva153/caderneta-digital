import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { atualizarAluno, criarAluno, obterAluno } from '../features/api/alunosApi.ts';
import { listarTurmas } from '../features/api/turmasApi.ts';
import type { Aluno, Turma } from '../features/api/tipos.ts';
import { ErroApi, type TipoUtilizador } from '../features/auth/authApi.ts';

type Props = {
  alunoId?: string;
  perfil: TipoUtilizador;
};

const PARENTESCOS = ['Mãe', 'Pai', 'Tutor legal', 'Avó/Avô', 'Outro'];

function dataParaCampo(dataIso: string): string {
  const data = new Date(dataIso);
  return Number.isNaN(data.getTime()) ? '' : data.toISOString().slice(0, 10);
}

export default function AlunoFormPage({ alunoId, perfil }: Props) {
  const edicao = Boolean(alunoId);
  const podeEscrever = perfil === 'ADMIN' || perfil === 'COORDINATOR';

  const [nome, setNome] = useState('');
  const [processo, setProcesso] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [turmaId, setTurmaId] = useState('');
  const [encarregado, setEncarregado] = useState({
    name: '',
    phone: '',
    relationship: PARENTESCOS[0],
    email: '',
  });
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [aCarregar, setACarregar] = useState(true);
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setACarregar(true);
      setErro(null);

      try {
        const respostaTurmas = await listarTurmas();
        if (!ativo) return;
        setTurmas(respostaTurmas.data);

        if (alunoId) {
          const dados = await obterAluno(alunoId);
          if (!ativo) return;
          setAluno(dados);
          setNome(dados.name);
          setProcesso(dados.processNumber);
          setNascimento(dataParaCampo(dados.birthDate));
          setTurmaId(dados.classId);
        }
      } catch (falha) {
        if (!ativo) return;
        setErro(
          falha instanceof ErroApi
            ? falha.message
            : 'Não foi possível preparar o formulário do aluno.',
        );
      } finally {
        if (ativo) setACarregar(false);
      }
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [alunoId]);

  const turmasAgrupadas = useMemo(() => {
    const grupos = new Map<string, { nome: string; turmas: Turma[] }>();

    for (const turma of turmas) {
      const chave = turma.grade.name;
      const grupo = grupos.get(chave) ?? { nome: chave, turmas: [] };
      grupo.turmas.push(turma);
      grupos.set(chave, grupo);
    }

    return [...grupos.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  }, [turmas]);

  async function submeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);

    if (!nome.trim() || !processo.trim() || !nascimento || !turmaId) {
      setErro('Preencha o nome, o número de processo, a data de nascimento e a turma.');
      return;
    }

    if (!edicao) {
      if (!encarregado.name.trim() || !encarregado.phone.trim()) {
        setErro('Indique o nome e o telefone do encarregado de educação.');
        return;
      }
    }

    setAGuardar(true);

    try {
      if (edicao && alunoId) {
        await atualizarAluno(alunoId, {
          name: nome.trim(),
          processNumber: processo.trim(),
          birthDate: nascimento,
          classId: turmaId,
        });
        window.location.hash = `/alunos/${encodeURIComponent(alunoId)}`;
        return;
      }

      const criado = await criarAluno({
        name: nome.trim(),
        processNumber: processo.trim(),
        birthDate: nascimento,
        classId: turmaId,
        parents: [
          {
            name: encarregado.name.trim(),
            phone: encarregado.phone.trim(),
            relationship: encarregado.relationship,
            ...(encarregado.email.trim() ? { email: encarregado.email.trim() } : {}),
          },
        ],
      });

      window.location.hash = `/alunos/${encodeURIComponent(criado.id)}`;
    } catch (falha) {
      setErro(
        falha instanceof ErroApi
          ? falha.message
          : `Não foi possível ${edicao ? 'atualizar' : 'criar'} o aluno.`,
      );
    } finally {
      setAGuardar(false);
    }
  }

  if (!podeEscrever) {
    return (
      <PageContainer
        etiqueta="M2 · ALUNOS"
        titulo="Sem permissão para alterar alunos"
        subtitulo="Apenas administradores e coordenadores podem criar ou editar registos de alunos."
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

  return (
    <PageContainer
      antes={
        <div className="migalhas">
          <a href="#/alunos">
            <Icone nome="voltar" tamanho={16} />
            Voltar à lista de alunos
          </a>
          <span aria-hidden="true">/</span>
          <span>{edicao ? 'Editar aluno' : 'Novo aluno'}</span>
        </div>
      }
      etiqueta="M2 · ALUNOS"
      titulo={edicao ? 'Editar aluno' : 'Novo aluno'}
      subtitulo={
        edicao
          ? 'Atualize a identificação e a turma. Os encarregados de educação mantêm-se os do registo original.'
          : 'Registe o aluno, a turma e o encarregado de educação. O aluno fica disponível de imediato na lista e nos filtros das ocorrências.'
      }
    >
      {erro && (
        <p className="aviso-accoes" role="alert">
          {erro}
        </p>
      )}

      {aCarregar ? (
        <section className="cartao estado-vazio" aria-live="polite">
          <p role="status">A carregar turmas e dados do aluno…</p>
        </section>
      ) : (
        <div className="grelha-12">
          <section className="col-8 cartao" aria-labelledby="formulario-aluno">
            <h2 id="formulario-aluno" className="sr-only">
              Formulário de {edicao ? 'edição' : 'registo'} de aluno
            </h2>

            <form className="formulario-ocorrencia" onSubmit={submeter} noValidate>
              <fieldset className="seccao-formulario" disabled={aGuardar}>
                <legend>
                  <span>1. Identificação do aluno</span>
                  <span className="texto-primario pequeno">Obrigatório</span>
                </legend>

                <div className="campo-app">
                  <label htmlFor="aluno-nome">Nome completo</label>
                  <input
                    id="aluno-nome"
                    name="nome"
                    type="text"
                    maxLength={100}
                    value={nome}
                    onChange={(evento) => setNome(evento.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="grelha-2">
                  <div className="campo-app">
                    <label htmlFor="aluno-processo">Número de processo</label>
                    <input
                      id="aluno-processo"
                      name="processo"
                      type="text"
                      maxLength={8}
                      value={processo}
                      onChange={(evento) => setProcesso(evento.target.value)}
                      placeholder="Ex.: 20260012"
                      required
                    />
                    <span className="texto-secundario mini">Até 8 caracteres, sem espaços.</span>
                  </div>

                  <div className="campo-app">
                    <label htmlFor="aluno-nascimento">Data de nascimento</label>
                    <input
                      id="aluno-nascimento"
                      name="nascimento"
                      type="date"
                      value={nascimento}
                      max={new Date().toISOString().slice(0, 10)}
                      onChange={(evento) => setNascimento(evento.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="campo-app">
                  <label htmlFor="aluno-turma">Turma</label>
                  <select
                    id="aluno-turma"
                    name="turma"
                    value={turmaId}
                    onChange={(evento) => setTurmaId(evento.target.value)}
                    required
                  >
                    <option value="">Selecione a turma</option>
                    {turmasAgrupadas.map((grupo) => (
                      <optgroup key={grupo.nome} label={grupo.nome}>
                        {grupo.turmas.map((turma) => (
                          <option key={turma.id} value={turma.id}>
                            {turma.name} · {turma.shift.name} · {turma.academicYear}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </fieldset>

              <hr className="divisor" />

              {edicao ? (
                <fieldset className="seccao-formulario" disabled>
                  <legend>
                    <span>2. Encarregado de educação</span>
                    <span className="texto-secundario pequeno">Registo original</span>
                  </legend>

                  {aluno?.parents?.length ? (
                    <ul className="lista-contactos">
                      {aluno.parents.map((parente) => (
                        <li key={parente.id}>
                          <span className="linha-contacto">
                            <Icone nome="pessoa" tamanho={17} />
                            <strong>{parente.name}</strong>
                          </span>
                          <span className="texto-secundario pequeno">
                            {parente.relationship} · <span className="mono">{parente.phone}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="texto-secundario pequeno">
                      Este aluno não tem encarregado de educação registado.
                    </p>
                  )}

                  <p className="texto-secundario mini">
                    A API de atualização de alunos não aceita alterações ao encarregado; esse
                    registo é feito na criação do aluno.
                  </p>
                </fieldset>
              ) : (
                <fieldset className="seccao-formulario" disabled={aGuardar}>
                  <legend>
                    <span>2. Encarregado de educação</span>
                    <span className="texto-primario pequeno">Obrigatório</span>
                  </legend>

                  <div className="grelha-2">
                    <div className="campo-app">
                      <label htmlFor="encarregado-nome">Nome do encarregado</label>
                      <input
                        id="encarregado-nome"
                        name="encarregado-nome"
                        type="text"
                        maxLength={100}
                        value={encarregado.name}
                        onChange={(evento) =>
                          setEncarregado((atual) => ({ ...atual, name: evento.target.value }))
                        }
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="campo-app">
                      <label htmlFor="encarregado-parentesco">Grau de parentesco</label>
                      <select
                        id="encarregado-parentesco"
                        name="parentesco"
                        value={encarregado.relationship}
                        onChange={(evento) =>
                          setEncarregado((atual) => ({
                            ...atual,
                            relationship: evento.target.value,
                          }))
                        }
                      >
                        {PARENTESCOS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grelha-2">
                    <div className="campo-app">
                      <label htmlFor="encarregado-telefone">Telefone</label>
                      <input
                        id="encarregado-telefone"
                        name="telefone"
                        type="tel"
                        maxLength={30}
                        value={encarregado.phone}
                        onChange={(evento) =>
                          setEncarregado((atual) => ({ ...atual, phone: evento.target.value }))
                        }
                        placeholder="+244 923 000 000"
                        autoComplete="tel"
                        required
                      />
                    </div>

                    <div className="campo-app">
                      <label htmlFor="encarregado-email">E-mail (opcional)</label>
                      <input
                        id="encarregado-email"
                        name="email"
                        type="email"
                        value={encarregado.email}
                        onChange={(evento) =>
                          setEncarregado((atual) => ({ ...atual, email: evento.target.value }))
                        }
                        autoComplete="email"
                      />
                    </div>
                  </div>
                </fieldset>
              )}

              <div className="formulario-acoes">
                <button
                  type="submit"
                  className="botao-acao botao-acao-primario"
                  disabled={aGuardar}
                >
                  <Icone nome="verificado" tamanho={18} />
                  {aGuardar
                    ? 'A guardar…'
                    : edicao
                      ? 'Guardar alterações'
                      : 'Criar aluno'}
                </button>
                <a className="botao-texto" href="#/alunos">
                  Cancelar
                </a>
              </div>
            </form>
          </section>

          <aside className="col-4 pilha" aria-label="Apoio ao registo do aluno">
            <section className="cartao">
              <div className="cartao-cabecalho">
                <h2>Resumo do registo</h2>
                <span className="etiqueta-mono">API</span>
              </div>
              <dl className="lista-resumo lista-resumo-vertical">
                <div>
                  <dt>Aluno</dt>
                  <dd>{nome.trim() || 'Ainda não preenchido'}</dd>
                </div>
                <div>
                  <dt>Processo</dt>
                  <dd className="mono">{processo.trim() || '—'}</dd>
                </div>
                <div>
                  <dt>Turma</dt>
                  <dd>{turmas.find((turma) => turma.id === turmaId)?.name ?? '—'}</dd>
                </div>
                <div>
                  <dt>Encarregado</dt>
                  <dd>{edicao ? aluno?.parents?.[0]?.name ?? '—' : encarregado.name || '—'}</dd>
                </div>
              </dl>
            </section>

            <section className="cartao">
              <h2 className="titulo-cartao">O que acontece ao guardar</h2>
              <ul className="lista-simples texto-secundario pequeno">
                <li>O aluno é criado com o processo único e a turma escolhida.</li>
                <li>O encarregado fica associado ao aluno com telefone e parentesco.</li>
                <li>Passa a aparecer na lista de alunos e nos filtros por turma.</li>
              </ul>
            </section>
          </aside>
        </div>
      )}
    </PageContainer>
  );
}
