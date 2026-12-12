import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { listarAlunos } from '../features/api/alunosApi.ts';
import { listarTurmas } from '../features/api/turmasApi.ts';
import { associarAluno, criarOcorrencia } from '../features/api/ocorrenciasApi.ts';
import type { Aluno, PapelAluno, Turma } from '../features/api/tipos.ts';
import { ErroApi } from '../features/auth/authApi.ts';

type Props = {
  alunoInicial?: string;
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

export default function NewOccurrencePage({ alunoInicial }: Props) {
  const [descricao, setDescricao] = useState('');
  const [local, setLocal] = useState(LOCAIS[0]);
  const [gravidade, setGravidade] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [papel, setPapel] = useState<PapelAluno>('SUSPECT');
  const [alunoId, setAlunoId] = useState(alunoInicial ?? '');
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

      const turmasOuErro = await Promise.resolve(listarTurmas()).catch(() => null);
      if (!ativo) return;
      if (turmasOuErro) setTurmas(turmasOuErro.data);
      setCarregando(false);
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, []);

  const alunoSelecionado = useMemo(
    () => alunos.find((item) => item.id === alunoId),
    [alunos, alunoId],
  );

  const turmaDoAluno = useMemo(
    () => turmas.find((item) => item.id === alunoSelecionado?.classId),
    [turmas, alunoSelecionado],
  );

  async function submeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!alunoSelecionado) {
      setErro('Selecione o aluno envolvido na ocorrência.');
      return;
    }

    if (!descricao.trim()) {
      setErro('Descreva os factos ocorridos.');
      return;
    }

    setAGuardar(true);
    setErro(null);
    setMensagem(null);

    try {
      const criada = await criarOcorrencia({
        description: descricao.trim(),
        local,
        severity: gravidade,
        date: new Date().toISOString(),
      });

      await associarAluno(criada.id, alunoSelecionado.id, papel);

      setMensagem('Ocorrência gravada na base de dados. A abrir o registo…');
      window.location.hash = `/ocorrencias/${encodeURIComponent(criada.id)}`;
    } catch (falha) {
      setErro(
        falha instanceof ErroApi ? falha.message : 'Não foi possível guardar a ocorrência.',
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
            <Icone nome="voltar" tamanho={16} />
            Voltar às ocorrências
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
                <span>1. Identificação do aluno e enquadramento</span>
                <span className="texto-primario pequeno">Obrigatório</span>
              </legend>

              <div className="campo-app">
                <label htmlFor="aluno-select">Aluno envolvido</label>
                <select
                  id="aluno-select"
                  name="aluno"
                  value={alunoId}
                  onChange={(evento) => setAlunoId(evento.target.value)}
                  required
                >
                  <option value="">
                    {carregando ? 'A carregar alunos…' : 'Selecione um aluno'}
                  </option>
                  {alunos.map((aluno) => (
                    <option key={aluno.id} value={aluno.id}>
                      {aluno.name} · {aluno.processNumber}
                    </option>
                  ))}
                </select>
              </div>

              {alunoSelecionado && (
                <div className="pre-visualizacao-aluno">
                  <div className="pre-visualizacao-identidade">
                    <span className="avatar avatar-pequeno" aria-hidden="true">
                      {alunoSelecionado.name
                        .split(' ')
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((parte) => parte.charAt(0))
                        .join('')}
                    </span>
                    <div>
                      <p>
                        <strong>{alunoSelecionado.name}</strong>
                        <span className="etiqueta-mono">
                          {turmaDoAluno?.name ?? 'SEM TURMA'}
                        </span>
                      </p>
                      <span className="texto-secundario pequeno">
                        Processo: <span className="mono">{alunoSelecionado.processNumber}</span>
                        {turmaDoAluno ? ` · ${turmaDoAluno.grade.name}` : ''}
                      </span>
                    </div>
                  </div>
                  <Icone nome="verificado" tamanho={18} className="icone-sucesso" />
                </div>
              )}

              <div className="grelha-2">
                <div className="campo-app">
                  <label htmlFor="select-local">Local do incidente</label>
                  <select
                    id="select-local"
                    name="local"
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
                  <label htmlFor="select-papel">Papel do aluno</label>
                  <select
                    id="select-papel"
                    name="papel"
                    value={papel}
                    onChange={(evento) => setPapel(evento.target.value as PapelAluno)}
                  >
                    {PAPEIS.map((item) => (
                      <option key={item.valor} value={item.valor}>
                        {item.rotulo}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </fieldset>

            <hr className="divisor" />

            <fieldset className="seccao-formulario" disabled={carregando || aGuardar}>
              <legend>
                <span>2. Classificação da ocorrência</span>
              </legend>

              <div className="campo-app">
                <label htmlFor="nivel-gravidade">Gravidade</label>
                <select
                  id="nivel-gravidade"
                  name="gravidade"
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

            <div className="campo-app">
              <div className="campo-cabecalho">
                <label htmlFor="descricao-factos">Descrição detalhada dos factos ocorridos</label>
                <span className="mono pequeno texto-secundario">
                  Caracteres: {descricao.length} / 1000
                </span>
              </div>
              <textarea
                id="descricao-factos"
                name="descricao"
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
                <dt>Aluno selecionado</dt>
                <dd>{alunoSelecionado?.name ?? 'Ainda não selecionado'}</dd>
              </div>
              <div>
                <dt>Turma</dt>
                <dd>{turmaDoAluno?.name ?? '—'}</dd>
              </div>
              <div>
                <dt>Local</dt>
                <dd>{local}</dd>
              </div>
              <div>
                <dt>Gravidade</dt>
                <dd>{gravidade === 'LOW' ? 'Leve' : gravidade === 'MEDIUM' ? 'Média' : 'Grave'}</dd>
              </div>
            </dl>
          </section>

          <section className="cartao" aria-labelledby="passos-seguintes">
            <div className="cartao-cabecalho-simples">
              <div>
                <h2 id="passos-seguintes">O que acontece a seguir</h2>
                <span className="texto-secundario pequeno">Procedimento regulamentar institucional</span>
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
                    A ocorrência entra de imediato no estado <strong>“Registada”</strong> para
                    acompanhamento e homologação de medidas.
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
                    O contacto com o encarregado de educação é registado manualmente após a
                    validação final da coordenação.
                  </p>
                </div>
              </li>
              <li>
                <span className="passo-numero" aria-hidden="true">
                  3
                </span>
                <div>
                  <strong>Medidas disciplinares</strong>
                  <p>
                    A aplicação de medidas será ligada quando esse módulo existir na API.
                  </p>
                </div>
              </li>
            </ol>

            <div className="nota-regulamentar">
              <Icone nome="aviso" tamanho={18} />
              <p>
                Em estrita conformidade com o <strong>Regulamento Interno do ISPTEC</strong> e o
                regime disciplinar da <strong>Lei n.º 22/11</strong>.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </PageContainer>
  );
}
