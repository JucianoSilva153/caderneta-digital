import { useCallback, useEffect, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import {
  apagarCurso,
  apagarGrau,
  apagarTurno,
  atualizarCurso,
  atualizarGrau,
  atualizarTurno,
  criarCurso,
  criarGrau,
  criarTurno,
  listarCursos,
  listarGraus,
  listarTurnos,
} from '../features/api/gestaoApi.ts';
import type { Curso, Grau, Turno } from '../features/api/tipos.ts';
import { ErroApi, type TipoUtilizador } from '../features/auth/authApi.ts';

type Props = {
  perfil: TipoUtilizador;
};

type Aba = 'cursos' | 'graus' | 'turnos';

type ItemLista = {
  id: string;
  nome: string;
  detalhe: string;
  cursoId?: string;
};

const ABAS: { valor: Aba; rotulo: string }[] = [
  { valor: 'cursos', rotulo: 'Cursos' },
  { valor: 'graus', rotulo: 'Classes e graus' },
  { valor: 'turnos', rotulo: 'Turnos' },
];

const ETIQUETAS_REGISTO: Record<Aba, string> = {
  cursos: 'CURSO',
  graus: 'CLASSE',
  turnos: 'TURNO',
};

export default function GestaoEscolarPage({ perfil }: Props) {
  const [aba, setAba] = useState<Aba>('cursos');
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [graus, setGraus] = useState<Grau[]>([]);
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [nome, setNome] = useState('');
  const [cursoId, setCursoId] = useState('');
  const [emEdicao, setEmEdicao] = useState<{ id: string; nome: string; cursoId?: string } | null>(
    null,
  );
  const [aCarregar, setACarregar] = useState(true);
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setACarregar(true);
    setErro(null);

    try {
      const [listaCursos, listaGraus, listaTurnos] = await Promise.all([
        listarCursos(),
        listarGraus(),
        listarTurnos(),
      ]);
      setCursos(listaCursos.data);
      setGraus(listaGraus.data);
      setTurnos(listaTurnos.data);
      setCursoId((atual) => atual || (listaCursos.data[0]?.id ?? ''));
    } catch (falha) {
      setErro(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível carregar a estrutura escolar.',
      );
    } finally {
      setACarregar(false);
    }
  }, []);

  useEffect(() => {
    if (perfil !== 'ADMIN') {
      setACarregar(false);
      return;
    }
    void carregar();
  }, [perfil, carregar]);

  function limparFormulario() {
    setNome('');
    setEmEdicao(null);
    setCursoId(cursos[0]?.id ?? '');
  }

  async function submeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const valor = nome.trim();
    setErro(null);
    setMensagem(null);

    if (!valor) {
      setErro('Indique o nome do registo.');
      return;
    }

    if (aba === 'graus' && !cursoId) {
      setErro('Escolha o curso da classe/grau.');
      return;
    }

    setAGuardar(true);

    try {
      if (aba === 'cursos') {
        if (emEdicao) await atualizarCurso(emEdicao.id, valor);
        else await criarCurso(valor);
      } else if (aba === 'graus') {
        if (emEdicao) await atualizarGrau(emEdicao.id, { name: valor, courseId: cursoId });
        else await criarGrau(valor, cursoId);
      } else {
        if (emEdicao) await atualizarTurno(emEdicao.id, valor);
        else await criarTurno(valor);
      }

      setMensagem(
        `${emEdicao ? 'Registo atualizado' : 'Registo criado'} com sucesso: ${valor}.`,
      );
      limparFormulario();
      await carregar();
    } catch (falha) {
      setErro(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível guardar o registo. Tente novamente.',
      );
    } finally {
      setAGuardar(false);
    }
  }

  async function eliminar(id: string, rotulo: string) {
    setErro(null);
    setMensagem(null);

    if (!window.confirm(`Eliminar «${rotulo}»? Esta ação não pode ser anulada.`)) return;

    try {
      if (aba === 'cursos') await apagarCurso(id);
      else if (aba === 'graus') await apagarGrau(id);
      else await apagarTurno(id);

      setMensagem(`«${rotulo}» eliminado.`);
      if (emEdicao?.id === id) limparFormulario();
      await carregar();
    } catch (falha) {
      setErro(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível eliminar. Verifique se o registo está a ser usado por turmas.',
      );
    }
  }

  function editar(id: string, rotulo: string, cursoDoGrau?: string) {
    setEmEdicao({ id, nome: rotulo, cursoId: cursoDoGrau });
    setNome(rotulo);
    if (cursoDoGrau) setCursoId(cursoDoGrau);
  }

  if (perfil !== 'ADMIN') {
    return (
      <PageContainer
        etiqueta="M5 · GESTÃO ESCOLAR"
        titulo="Gestão escolar reservada ao administrador"
        subtitulo="A estrutura de cursos, classes e turnos é mantida pelo perfil de administração."
      >
        <p>
          <a className="ligacao-acao" href="#/turmas">
            <Icone nome="voltar" tamanho={16} />
            Voltar às turmas
          </a>
        </p>
      </PageContainer>
    );
  }

  const listaAtual: ItemLista[] =
    aba === 'cursos'
      ? cursos.map((item) => ({ id: item.id, nome: item.name, detalhe: 'Curso' }))
      : aba === 'graus'
        ? graus.map((item) => ({
            id: item.id,
            nome: item.name,
            detalhe: item.course.name,
            cursoId: item.course.id,
          }))
        : turnos.map((item) => ({ id: item.id, nome: item.name, detalhe: 'Turno' }));

  return (
    <PageContainer
      etiqueta="M5 · GESTÃO ESCOLAR"
      titulo="Gestão escolar"
      subtitulo="Crie e mantenha a estrutura da escola: cursos, classes/graus e turnos usados nas turmas e nos filtros das ocorrências."
      acoes={
        <div className="acoes-cabecalho">
          <span className="chip chip-neutro">
            {cursos.length} cursos · {graus.length} classes · {turnos.length} turnos
          </span>
          <a className="botao-acao botao-acao-secundario" href="#/turmas">
            <Icone nome="turmas" tamanho={18} />
            Ver turmas
          </a>
        </div>
      }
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

      <div className="segmentado" role="group" aria-label="Estrutura escolar">
        {ABAS.map((item) => (
          <button
            key={item.valor}
            type="button"
            aria-pressed={aba === item.valor}
            onClick={() => {
              setAba(item.valor);
              limparFormulario();
            }}
          >
            {item.rotulo}
          </button>
        ))}
      </div>

      <div className="grelha-12">
        <section className="col-4 cartao" aria-labelledby="formulario-estrutura">
          <div className="cartao-cabecalho">
            <h2 id="formulario-estrutura">
              {emEdicao ? 'Editar registo' : 'Novo registo'}
            </h2>
            <span className="etiqueta-mono">{ETIQUETAS_REGISTO[aba]}</span>
          </div>

          <form className="formulario-simples" onSubmit={submeter} noValidate>
            {aba === 'graus' && (
              <div className="campo-app">
                <label htmlFor="estrutura-curso">Curso</label>
                <select
                  id="estrutura-curso"
                  value={cursoId}
                  onChange={(evento) => setCursoId(evento.target.value)}
                  required
                >
                  <option value="">Selecione o curso</option>
                  {cursos.map((curso) => (
                    <option key={curso.id} value={curso.id}>
                      {curso.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="campo-app">
              <label htmlFor="estrutura-nome">
                {aba === 'cursos'
                  ? 'Nome do curso'
                  : aba === 'graus'
                    ? 'Nome da classe/grau'
                    : 'Nome do turno'}
              </label>
              <input
                id="estrutura-nome"
                type="text"
                value={nome}
                maxLength={80}
                onChange={(evento) => setNome(evento.target.value)}
                placeholder={
                  aba === 'cursos' ? 'Ex.: Informática' : aba === 'graus' ? 'Ex.: 10.º' : 'Ex.: Manhã'
                }
                required
              />
            </div>

            <div className="formulario-acoes">
              <button
                type="submit"
                className="botao-acao botao-acao-primario largura-total"
                disabled={aGuardar}
              >
                <Icone nome="verificado" tamanho={18} />
                {aGuardar ? 'A guardar…' : emEdicao ? 'Guardar alterações' : 'Criar registo'}
              </button>
              {emEdicao && (
                <button type="button" className="botao-texto" onClick={limparFormulario}>
                  Cancelar edição
                </button>
              )}
            </div>
          </form>

          <p className="texto-secundario mini">
            A ordem recomendada é criar o curso, depois a classe/grau, depois o turno e, por fim,
            a turma em <a href="#/turmas">Turmas</a>.
          </p>
        </section>

        <section className="col-8 cartao cartao-tabela" aria-labelledby="lista-estrutura">
          <div className="cartao-cabecalho cartao-cabecalho-padded">
            <h2 id="lista-estrutura">
              {aba === 'cursos'
                ? 'Cursos registados'
                : aba === 'graus'
                  ? 'Classes e graus registados'
                  : 'Turnos registados'}
            </h2>
            <span className="texto-secundario pequeno">
              {aCarregar ? 'A carregar…' : `${listaAtual.length} registos`}
            </span>
          </div>

          {aCarregar ? (
            <div className="estado-vazio" aria-live="polite">
              <p role="status">A obter a estrutura da API…</p>
            </div>
          ) : listaAtual.length === 0 ? (
            <div className="estado-vazio compacto">
              <p>Ainda não existem registos nesta categoria.</p>
            </div>
          ) : (
            <div className="tabela-wrap">
              <table className="tabela tabela-estrutura">
                <caption className="sr-only">
                  {aba === 'cursos'
                    ? 'Cursos registados'
                    : aba === 'graus'
                      ? 'Classes e graus registados'
                      : 'Turnos registados'}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Nome</th>
                    <th scope="col">
                      {aba === 'graus' ? 'Curso' : aba === 'cursos' ? 'Tipo' : 'Tipo'}
                    </th>
                    <th scope="col" className="texto-direita">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {listaAtual.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.nome}</strong>
                      </td>
                      <td>
                        <span className="texto-secundario pequeno">{item.detalhe}</span>
                      </td>
                      <td>
                        <div className="tabela-acoes">
                          <button
                            type="button"
                            className="botao-acao botao-acao-pequeno botao-acao-neutro"
                            onClick={() =>
                              editar(
                                item.id,
                                item.nome,
                                'cursoId' in item ? item.cursoId : undefined,
                              )
                            }
                          >
                            <Icone nome="editar" tamanho={14} />
                            Editar
                          </button>
                          <button
                            type="button"
                            className="botao-acao botao-acao-pequeno botao-acao-secundario"
                            onClick={() => void eliminar(item.id, item.nome)}
                          >
                            <Icone nome="fechar" tamanho={14} />
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="tabela-rodape">
            <span className="texto-secundario pequeno">
              {aba === 'graus'
                ? 'As classes/graus ligam cada turma a um curso.'
                : 'Estes registos alimentam os formulários de turmas e de alunos.'}
            </span>
            <span className="mono pequeno texto-secundario">ISPTEC · API</span>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
