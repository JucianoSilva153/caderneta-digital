import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { listarAlunos } from '../features/api/alunosApi.ts';
import { listarTurmas } from '../features/api/turmasApi.ts';
import { criarOcorrencia } from '../features/api/ocorrenciasApi.ts';
import type {
  Aluno,
  LigacaoTestemunha,
  PapelAluno,
  Turma,
} from '../features/api/tipos.ts';
import { ErroApi, type TipoUtilizador } from '../features/auth/authApi.ts';

type Props = {
  alunoInicial?: string;
  perfil?: TipoUtilizador;
};

type Envolvido = {
  chave: string;
  alunoId: string;
  papel: PapelAluno;
};

type Testemunha = {
  chave: string;
  nome: string;
  ligacao: LigacaoTestemunha;
};

const LOCAIS = [
  'Sala de aula',
  'Pátio',
  'Corredor',
  'Portaria',
  'Refeitório',
  'Laboratório',
  'Sala de estudo',
  'Outro',
];

const PAPEIS: { valor: PapelAluno; rotulo: string }[] = [
  { valor: 'SUSPECT', rotulo: 'Suspeito' },
  { valor: 'VICTIM', rotulo: 'Vítima' },
  { valor: 'WITNESS', rotulo: 'Testemunha' },
];

const LIGACOES: { valor: LigacaoTestemunha; rotulo: string }[] = [
  { valor: 'TEACHER', rotulo: 'Professor' },
  { valor: 'PARENT', rotulo: 'Encarregado de educação' },
  { valor: 'STUDENT', rotulo: 'Aluno' },
  { valor: 'OTHER', rotulo: 'Outro' },
];

let contador = 0;
function novaChave(): string {
  contador += 1;
  return `linha-${Date.now()}-${contador}`;
}

function hojeIso(): string {
  const agora = new Date();
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export default function NewOccurrencePage({ alunoInicial, perfil }: Props) {
  const [descricao, setDescricao] = useState('');
  const [local, setLocal] = useState(LOCAIS[0]);
  const [data, setData] = useState(hojeIso());
  const [gravidade, setGravidade] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [envolvidos, setEnvolvidos] = useState<Envolvido[]>([
    { chave: novaChave(), alunoId: alunoInicial ?? '', papel: 'SUSPECT' },
  ]);
  const [testemunhas, setTestemunhas] = useState<Testemunha[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      setErro(null);

      try {
        const respostaAlunos = await listarAlunos({ limit: 100 });
        if (!ativo) return;
        setAlunos(respostaAlunos.data);
      } catch (falha) {
        if (!ativo) return;
        setErro(
          falha instanceof ErroApi
            ? falha.message
            : 'Não foi possível carregar os alunos.',
        );
        setCarregando(false);
        return;
      }

      // GET /class está reservado a ADMIN/COORDINATOR; o EMPLOYEE não o pede.
      const turmasOuErro =
        perfil === 'EMPLOYEE'
          ? null
          : await Promise.resolve(listarTurmas()).catch(() => null);
      if (!ativo) return;
      if (turmasOuErro) setTurmas(turmasOuErro.data);
      setCarregando(false);
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, []);

  const nomeTurma = useMemo(() => {
    const mapa = new Map<string, string>();
    turmas.forEach((turma) => mapa.set(turma.id, turma.name));
    return mapa;
  }, [turmas]);

  const alunosSelecionados = envolvidos.filter((item) => item.alunoId);

  function actualizarEnvolvido(
    chave: string,
    campos: Partial<Omit<Envolvido, 'chave'>>,
  ) {
    setEnvolvidos((actual) =>
      actual.map((item) =>
        item.chave === chave ? { ...item, ...campos } : item,
      ),
    );
  }

  function adicionarEnvolvido() {
    setEnvolvidos((actual) => [
      ...actual,
      { chave: novaChave(), alunoId: '', papel: 'SUSPECT' },
    ]);
  }

  function removerEnvolvido(chave: string) {
    setEnvolvidos((actual) =>
      actual.length === 1 ? actual : actual.filter((item) => item.chave !== chave),
    );
  }

  function actualizarTestemunha(
    chave: string,
    campos: Partial<Omit<Testemunha, 'chave'>>,
  ) {
    setTestemunhas((actual) =>
      actual.map((item) =>
        item.chave === chave ? { ...item, ...campos } : item,
      ),
    );
  }

  function adicionarTestemunha() {
    setTestemunhas((actual) => [
      ...actual,
      { chave: novaChave(), nome: '', ligacao: 'TEACHER' },
    ]);
  }

  function removerTestemunha(chave: string) {
    setTestemunhas((actual) => actual.filter((item) => item.chave !== chave));
  }

  async function submeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    setMensagem(null);

    const comAluno = envolvidos.filter((item) => item.alunoId);

    if (comAluno.length === 0) {
      setErro('Selecione pelo menos um aluno envolvido na ocorrência.');
      return;
    }

    if (new Set(comAluno.map((item) => item.alunoId)).size !== comAluno.length) {
      setErro('O mesmo aluno não pode ser associado duas vezes.');
      return;
    }

    if (!descricao.trim()) {
      setErro('Descreva os factos ocorridos.');
      return;
    }

    if (!data) {
      setErro('Indique a data da ocorrência.');
      return;
    }

    const testemunhasValidas = testemunhas
      .filter((item) => item.nome.trim())
      .map((item) => ({ name: item.nome.trim(), bond: item.ligacao }));

    setAGuardar(true);

    try {
      const ocorrenciaCriada = await criarOcorrencia({
        description: descricao.trim(),
        local,
        severity: gravidade,
        date: new Date(`${data}T12:00:00`).toISOString(),
        students: comAluno.map((item) => ({
          studentId: item.alunoId,
          role: item.papel,
        })),
        witnesses: testemunhasValidas.length ? testemunhasValidas : undefined,
      });

      setMensagem('Ocorrência gravada na base de dados. A abrir o registo…');
      window.location.hash = `/ocorrencias/${encodeURIComponent(ocorrenciaCriada.id)}`;
    } catch (falha) {
      setErro(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível guardar a ocorrência.',
      );
    } finally {
      setAGuardar(false);
    }
  }

  return (
    <PageContainer
      antes={
        <div className="migalhas">
          <a href="#/ocorrencias">
            <Icone nome="voltar" tamanho={16} /> Voltar às ocorrências
          </a>
          <span aria-hidden="true">/</span>
          <span>Nova ocorrência</span>
        </div>
      }
      etiqueta="M3 · NOVA OCORRÊNCIA"
      titulo="Nova ocorrência"
      subtitulo="Preencha os dados da ocorrência disciplinar ou incidente reportado no turno."
    >
      {mensagem && (
        <p className="aviso-accoes" role="status">
          {mensagem}
        </p>
      )}

      {erro && (
        <p className="aviso-accoes" role="alert">
          {erro}
        </p>
      )}

      <div className="grelha-12">
        <section className="col-7 cartao" aria-labelledby="formulario-ocorrencia">
          <h2 id="formulario-ocorrencia" className="sr-only">
            Formulário de registo de ocorrência
          </h2>

          <form className="formulario-ocorrencia" onSubmit={submeter} noValidate>
            <fieldset className="seccao-formulario" disabled={carregando || aGuardar}>
              <legend>
                <span>1. Alunos envolvidos</span>
                <span className="texto-primario pequeno">Obrigatório</span>
              </legend>

              {envolvidos.map((item, indice) => (
                <div key={item.chave} className="pilha">
                  <div className="grelha-2">
                    <div className="campo-app">
                      <label htmlFor={`aluno-${item.chave}`}>
                        Aluno {envolvidos.length > 1 ? indice + 1 : 'envolvido'}
                      </label>
                      <select
                        id={`aluno-${item.chave}`}
                        value={item.alunoId}
                        onChange={(evento) =>
                          actualizarEnvolvido(item.chave, {
                            alunoId: evento.target.value,
                          })
                        }
                        required
                      >
                        <option value="">
                          {carregando ? 'A carregar alunos…' : 'Selecione um aluno'}
                        </option>
                        {alunos.map((aluno) => (
                          <option key={aluno.id} value={aluno.id}>
                            {aluno.name} — {aluno.processNumber}
                            {nomeTurma.get(aluno.classId)
                              ? ` (${nomeTurma.get(aluno.classId)})`
                              : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="campo-app">
                      <label htmlFor={`papel-${item.chave}`}>Papel</label>
                      <select
                        id={`papel-${item.chave}`}
                        value={item.papel}
                        onChange={(evento) =>
                          actualizarEnvolvido(item.chave, {
                            papel: evento.target.value as PapelAluno,
                          })
                        }
                      >
                        {PAPEIS.map((papel) => (
                          <option key={papel.valor} value={papel.valor}>
                            {papel.rotulo}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {envolvidos.length > 1 && (
                    <button
                      type="button"
                      className="botao-texto"
                      onClick={() => removerEnvolvido(item.chave)}
                      aria-label={`Remover aluno ${indice + 1}`}
                    >
                      Remover aluno
                    </button>
                  )}
                </div>
              ))}

              <button type="button" className="botao-texto" onClick={adicionarEnvolvido}>
                <Icone nome="add" tamanho={16} /> Adicionar outro aluno
              </button>
            </fieldset>

            <hr className="divisor" />

            <fieldset className="seccao-formulario" disabled={carregando || aGuardar}>
              <legend>
                <span>2. Enquadramento</span>
              </legend>

              <div className="grelha-2">
                <div className="campo-app">
                  <label htmlFor="select-local">Local do incidente</label>
                  <select
                    id="select-local"
                    value={local}
                    onChange={(evento) => setLocal(evento.target.value)}
                  >
                    {LOCAIS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="campo-app">
                  <label htmlFor="data-ocorrencia">Data da ocorrência</label>
                  <input
                    id="data-ocorrencia"
                    type="date"
                    max={hojeIso()}
                    value={data}
                    onChange={(evento) => setData(evento.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="campo-app">
                <label htmlFor="nivel-gravidade">Gravidade</label>
                <select
                  id="nivel-gravidade"
                  value={gravidade}
                  onChange={(evento) =>
                    setGravidade(evento.target.value as 'LOW' | 'MEDIUM' | 'HIGH')
                  }
                >
                  <option value="LOW">Leve / Advertência verbal simples</option>
                  <option value="MEDIUM">Média / Notificação ao encarregado</option>
                  <option value="HIGH">Grave / Medida corretiva formal</option>
                </select>
              </div>
            </fieldset>

            <hr className="divisor" />

            <fieldset className="seccao-formulario" disabled={carregando || aGuardar}>
              <legend>
                <span>3. Testemunhas</span>
                <span className="texto-secundario pequeno">Opcional</span>
              </legend>

              {testemunhas.length === 0 ? (
                <p className="texto-secundario pequeno">
                  Sem testemunhas registadas.
                </p>
              ) : (
                testemunhas.map((item, indice) => (
                  <div key={item.chave} className="pilha">
                    <div className="grelha-2">
                      <div className="campo-app">
                        <label htmlFor={`testemunha-${item.chave}`}>
                          Nome da testemunha {indice + 1}
                        </label>
                        <input
                          id={`testemunha-${item.chave}`}
                          type="text"
                          maxLength={120}
                          value={item.nome}
                          onChange={(evento) =>
                            actualizarTestemunha(item.chave, {
                              nome: evento.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="campo-app">
                        <label htmlFor={`ligacao-${item.chave}`}>Ligação à escola</label>
                        <select
                          id={`ligacao-${item.chave}`}
                          value={item.ligacao}
                          onChange={(evento) =>
                            actualizarTestemunha(item.chave, {
                              ligacao: evento.target.value as LigacaoTestemunha,
                            })
                          }
                        >
                          {LIGACOES.map((ligacao) => (
                            <option key={ligacao.valor} value={ligacao.valor}>
                              {ligacao.rotulo}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="botao-texto"
                      onClick={() => removerTestemunha(item.chave)}
                      aria-label={`Remover testemunha ${indice + 1}`}
                    >
                      Remover testemunha
                    </button>
                  </div>
                ))
              )}

              <button type="button" className="botao-texto" onClick={adicionarTestemunha}>
                <Icone nome="add" tamanho={16} /> Adicionar testemunha
              </button>
            </fieldset>

            <hr className="divisor" />

            <div className="campo-app">
              <div className="campo-cabecalho">
                <label htmlFor="descricao-factos">
                  Descrição detalhada dos factos ocorridos
                </label>
                <span className="mono pequeno texto-secundario">
                  Caracteres: {descricao.length} / 1000
                </span>
              </div>
              <textarea
                id="descricao-factos"
                rows={5}
                maxLength={1000}
                value={descricao}
                onChange={(evento) => setDescricao(evento.target.value)}
                placeholder="Descreva de forma clara e factual o comportamento observado, circunstâncias e intervenção inicial do turno..."
                required
              />
            </div>

            <div className="formulario-acoes">
              <button
                type="submit"
                className="botao-acao botao-acao-primario"
                disabled={carregando || aGuardar}
              >
                <Icone nome="verificado" tamanho={18} />
                {aGuardar ? 'A guardar…' : 'Guardar ocorrência'}
              </button>
              <a className="botao-texto" href="#/ocorrencias">
                Cancelar
              </a>
            </div>
          </form>
        </section>

        <aside className="col-5 pilha" aria-label="Apoio ao registo">
          <section className="cartao" aria-labelledby="resumo-registo">
            <div className="cartao-cabecalho">
              <h2 id="resumo-registo">Resumo do registo</h2>
              <span className="etiqueta-mono">API</span>
            </div>

            <dl className="lista-resumo lista-resumo-vertical">
              <div>
                <dt>Alunos envolvidos</dt>
                <dd>
                  {alunosSelecionados.length === 0
                    ? 'Ainda nenhum selecionado'
                    : alunosSelecionados
                        .map(
                          (item) =>
                            alunos.find((aluno) => aluno.id === item.alunoId)?.name,
                        )
                        .filter(Boolean)
                        .join(', ')}
                </dd>
              </div>
              <div>
                <dt>Testemunhas</dt>
                <dd>{testemunhas.filter((item) => item.nome.trim()).length}</dd>
              </div>
              <div>
                <dt>Data</dt>
                <dd className="mono">{data || '—'}</dd>
              </div>
              <div>
                <dt>Local</dt>
                <dd>{local}</dd>
              </div>
              <div>
                <dt>Gravidade</dt>
                <dd>
                  {gravidade === 'LOW'
                    ? 'Leve'
                    : gravidade === 'MEDIUM'
                      ? 'Média'
                      : 'Grave'}
                </dd>
              </div>
            </dl>
          </section>

          <section className="cartao" aria-labelledby="passos-seguintes">
            <div className="cartao-cabecalho-simples">
              <div>
                <h2 id="passos-seguintes">O que acontece a seguir</h2>
                <span className="texto-secundario pequeno">
                  Procedimento regulamentar institucional
                </span>
              </div>
            </div>

            <ol className="passos">
              <li>
                <span className="passo-numero" aria-hidden="true">
                  1
                </span>
                <div>
                  <strong>Validação da coordenação</strong>
                  <p>
                    A ocorrência entra de imediato no estado{' '}
                    <strong>«Registada»</strong> para acompanhamento e homologação
                    de medidas.
                  </p>
                </div>
              </li>
              <li>
                <span className="passo-numero" aria-hidden="true">
                  2
                </span>
                <div>
                  <strong>Comunicação à família</strong>
                  <p>
                    O contacto com o encarregado de educação é registado manualmente
                    após a validação final da coordenação.
                  </p>
                </div>
              </li>
              <li>
                <span className="passo-numero" aria-hidden="true">
                  3
                </span>
                <div>
                  <strong>Medidas disciplinares</strong>
                </div>
              </li>
            </ol>

            <div className="nota-regulamentar">
              <Icone nome="aviso" tamanho={18} />
              <p>
                Em estrita conformidade com o{' '}
                <strong>Regulamento Interno do ISPTEC</strong> e o regime
                disciplinar da <strong>Lei n.º 22/11</strong>.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </PageContainer>
  );
}
