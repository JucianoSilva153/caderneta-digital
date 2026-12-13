import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import {
  atualizarTurma,
  apagarTurma,
  criarTurma,
  listarTurmas,
  type DadosTurma,
} from '../features/api/turmasApi.ts';
import { listarGraus, listarTurnos } from '../features/api/gestaoApi.ts';
import type { Grau, Turma, Turno } from '../features/api/tipos.ts';
import { ErroApi, type TipoUtilizador } from '../features/auth/authApi.ts';

type Props = {
  perfil: TipoUtilizador;
};

/** Ano letivo por omissão quando ainda não existem turmas. */
function anoLetivoSugerido(): string {
  const agora = new Date();
  const inicio = agora.getMonth() >= 8 ? agora.getFullYear() : agora.getFullYear() - 1;
  return `${inicio}/${String((inicio + 1) % 100).padStart(2, '0')}`;
}

export default function ClassesPage({ perfil }: Props) {
  const podeGerir = perfil === 'ADMIN' || perfil === 'COORDINATOR';

  const [pesquisa, setPesquisa] = useState('');
  const [ano, setAno] = useState('');
  const [turno, setTurno] = useState('');
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [graus, setGraus] = useState<Grau[]>([]);
  const [turnosCatalogo, setTurnosCatalogo] = useState<Turno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [formAberto, setFormAberto] = useState(false);
  const [emEdicao, setEmEdicao] = useState<Turma | null>(null);
  const [nome, setNome] = useState('');
  const [academicYear, setAcademicYear] = useState(anoLetivoSugerido());
  const [gradeId, setGradeId] = useState('');
  const [shiftId, setShiftId] = useState('');
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    try {
      const resposta = await listarTurmas();
      setTurmas(resposta.data);
      setAcademicYear((atual) => resposta.data[0]?.academicYear ?? atual);
    } catch (falha) {
      setErro(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível carregar as turmas.',
      );
      setCarregando(false);
      return;
    }

    const [grausOuErro, turnosOuErro] = await Promise.allSettled([
      listarGraus(),
      listarTurnos(),
    ]);

    if (grausOuErro.status === 'fulfilled') setGraus(grausOuErro.value.data);
    if (turnosOuErro.status === 'fulfilled') setTurnosCatalogo(turnosOuErro.value.data);

    setCarregando(false);
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const turnos = useMemo(
    () => [...new Set(turmas.map((item) => item.shift.name))].sort(),
    [turmas],
  );

  const anos = useMemo(
    () => [...new Set(turmas.map((item) => item.grade.name))].sort(),
    [turmas],
  );

  const grausPorCurso = useMemo(() => {
    const grupos = new Map<string, { nome: string; graus: Grau[] }>();

    for (const grau of graus) {
      const grupo = grupos.get(grau.course.id) ?? { nome: grau.course.name, graus: [] };
      grupo.graus.push(grau);
      grupos.set(grau.course.id, grupo);
    }

    return [...grupos.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  }, [graus]);

  const lista = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    return turmas.filter((turma) => {
      const correspondeAoTermo =
        !termo ||
        `${turma.name} ${turma.grade.name} ${turma.shift.name}`
          .toLowerCase()
          .includes(termo);

      return (
        correspondeAoTermo && (!ano || turma.grade.name === ano) && (!turno || turma.shift.name === turno)
      );
    });
  }, [turmas, pesquisa, ano, turno]);

  function limparFiltros() {
    setPesquisa('');
    setAno('');
    setTurno('');
  }

  function abrirFormulario(turma?: Turma) {
    setEmEdicao(turma ?? null);
    setNome(turma?.name ?? '');
    setAcademicYear(turma?.academicYear ?? anoLetivoSugerido());
    setGradeId(
      turma ? (graus.find((grau) => grau.name === turma.grade.name)?.id ?? '') : '',
    );
    setShiftId(
      turma
        ? (turnosCatalogo.find((item) => item.name === turma.shift.name)?.id ?? '')
        : '',
    );
    setErroForm(null);
    setMensagem(null);
    setFormAberto(true);
  }

  function fecharFormulario() {
    setFormAberto(false);
    setEmEdicao(null);
    setErroForm(null);
  }

  async function submeter(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErroForm(null);
    setMensagem(null);

    if (!nome.trim() || !academicYear.trim() || !gradeId || !shiftId) {
      setErroForm('Preencha o nome, o ano letivo, a classe/grau e o turno.');
      return;
    }

    const dados: DadosTurma = {
      name: nome.trim(),
      academicYear: academicYear.trim(),
      gradeId,
      shiftId,
    };

    if (!graus.length || !turnosCatalogo.length) {
      setErroForm(
        'A estrutura escolar (classes/graus e turnos) não está disponível para este perfil. Peça ao administrador para a configurar em Gestão escolar.',
      );
      return;
    }

    setAGuardar(true);

    try {
      if (emEdicao) {
        await atualizarTurma(emEdicao.id, dados);
        setMensagem(`Turma ${dados.name} atualizada.`);
      } else {
        await criarTurma(dados);
        setMensagem(`Turma ${dados.name} criada.`);
      }

      fecharFormulario();
      await carregar();
    } catch (falha) {
      setErroForm(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível guardar a turma. Tente novamente.',
      );
    } finally {
      setAGuardar(false);
    }
  }

  async function eliminar(turma: Turma) {
    setErro(null);
    setMensagem(null);

    if (
      !window.confirm(
        `Eliminar a turma ${turma.name}? Os alunos e ocorrências associados impedem a eliminação.`,
      )
    ) {
      return;
    }

    try {
      await apagarTurma(turma.id);
      setMensagem(`Turma ${turma.name} eliminada.`);
      if (emEdicao?.id === turma.id) fecharFormulario();
      await carregar();
    } catch (falha) {
      setErro(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível eliminar a turma. Verifique se tem alunos associados.',
      );
    }
  }

  const totalAlunos = turmas.reduce((soma, turma) => soma + turma.studentCount, 0);

  return (
    <PageContainer
      etiqueta="M3 · TURMAS"
      titulo="Turmas"
      subtitulo="Gestão e visão consolidada das turmas, com os dados de alunos e turnos gravados na base de dados."
      acoes={
        <div className="acoes-cabecalho">
          <span className="chip chip-info">
            {turmas[0]?.academicYear
              ? `Ano letivo ${turmas[0].academicYear}`
              : 'Sem ano letivo definido'}
          </span>
          {podeGerir && (
            <button
              type="button"
              className="botao-acao botao-acao-primario"
              onClick={() => abrirFormulario()}
            >
              <Icone nome="add" tamanho={18} />
              Nova turma
            </button>
          )}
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

      {formAberto && (
        <section className="cartao" aria-labelledby="formulario-turma">
          <div className="cartao-cabecalho">
            <h2 id="formulario-turma">{emEdicao ? 'Editar turma' : 'Nova turma'}</h2>
            <span className="etiqueta-mono">M3 · TURMAS</span>
          </div>

          {erroForm && (
            <p className="aviso-accoes" role="alert">
              {erroForm}
            </p>
          )}

          <form className="formulario-simples" onSubmit={submeter} noValidate>
            <div className="grelha-2">
              <div className="campo-app">
                <label htmlFor="turma-nome">Nome da turma</label>
                <input
                  id="turma-nome"
                  type="text"
                  maxLength={80}
                  value={nome}
                  onChange={(evento) => setNome(evento.target.value)}
                  placeholder="Ex.: 10.º I1"
                  required
                />
              </div>

              <div className="campo-app">
                <label htmlFor="turma-ano">Ano letivo</label>
                <input
                  id="turma-ano"
                  type="text"
                  maxLength={9}
                  value={academicYear}
                  onChange={(evento) => setAcademicYear(evento.target.value)}
                  placeholder="Ex.: 2026/27"
                  required
                />
              </div>
            </div>

            <div className="grelha-2">
              <div className="campo-app">
                <label htmlFor="turma-grau">Classe / grau</label>
                <select
                  id="turma-grau"
                  value={gradeId}
                  onChange={(evento) => setGradeId(evento.target.value)}
                  required
                >
                  <option value="">Selecione a classe/grau</option>
                  {grausPorCurso.map((grupo) => (
                    <optgroup key={grupo.nome} label={grupo.nome}>
                      {grupo.graus.map((grau) => (
                        <option key={grau.id} value={grau.id}>
                          {grau.name} · {grau.course.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="campo-app">
                <label htmlFor="turma-turno">Turno</label>
                <select
                  id="turma-turno"
                  value={shiftId}
                  onChange={(evento) => setShiftId(evento.target.value)}
                  required
                >
                  <option value="">Selecione o turno</option>
                  {turnosCatalogo.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(!graus.length || !turnosCatalogo.length) && (
              <p className="texto-secundario pequeno">
                Não foi possível obter as classes/graus ou os turnos da API. Confirme a estrutura em{' '}
                <a href="#/gestao-escolar">Gestão escolar</a>.
              </p>
            )}

            <div className="formulario-acoes">
              <button
                type="submit"
                className="botao-acao botao-acao-primario"
                disabled={aGuardar}
              >
                <Icone nome="verificado" tamanho={18} />
                {aGuardar ? 'A guardar…' : emEdicao ? 'Guardar alterações' : 'Criar turma'}
              </button>
              <button type="button" className="botao-texto" onClick={fecharFormulario}>
                Cancelar
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="grelha-metricas" aria-label="Indicadores de gestão das turmas">
        <article className="cartao metrica">
          <span className="metrica-icone" aria-hidden="true">
            <Icone nome="turmas" tamanho={20} />
          </span>
          <div>
            <span className="etiqueta-seccao">Total de turmas</span>
            <strong className="metrica-valor">{turmas.length} turmas</strong>
          </div>
          <span className="etiqueta-mono">{turnos.length} turnos</span>
        </article>

        <article className="cartao metrica">
          <span className="metrica-icone" aria-hidden="true">
            <Icone nome="alunos" tamanho={20} />
          </span>
          <div>
            <span className="etiqueta-seccao">Efetivo discente</span>
            <strong className="metrica-valor">{totalAlunos} alunos</strong>
          </div>
          <span className="etiqueta-mono">
            Média {turmas.length ? (totalAlunos / turmas.length).toFixed(1) : '0'} / turma
          </span>
        </article>

        <article className="cartao metrica metrica-destaque">
          <span className="metrica-icone" aria-hidden="true">
            <Icone nome="aviso" tamanho={20} />
          </span>
          <div>
            <span className="etiqueta-seccao">Turmas com alunos</span>
            <strong className="metrica-valor texto-primario">
              {turmas.filter((turma) => turma.studentCount > 0).length} turmas
            </strong>
          </div>
          <span className="chip chip-info">{turmas.length} registadas</span>
        </article>
      </section>

      <section className="cartao cartao-filtros" aria-label="Pesquisa e filtros de turmas">
        <div className="campo-pesquisa">
          <Icone nome="pesquisar" tamanho={18} />
          <label className="sr-only" htmlFor="pesquisa-turmas">
            Pesquisar turmas
          </label>
          <input
            id="pesquisa-turmas"
            type="search"
            placeholder="Filtrar por turma, curso ou turno..."
            value={pesquisa}
            onChange={(evento) => setPesquisa(evento.target.value)}
          />
        </div>

        <div className="filtro-campo">
          <label htmlFor="turmas-ano">Curso / ano</label>
          <select id="turmas-ano" value={ano} onChange={(evento) => setAno(evento.target.value)}>
            <option value="">Todos os cursos</option>
            {anos.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="turmas-turno">Turno</label>
          <select id="turmas-turno" value={turno} onChange={(evento) => setTurno(evento.target.value)}>
            <option value="">Todos os turnos</option>
            {turnos.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <button type="button" className="botao-texto" onClick={limparFiltros}>
          <Icone nome="fechar" tamanho={16} />
          Limpar
        </button>
      </section>

      {carregando ? (
        <section className="cartao estado-vazio" aria-live="polite">
          <p role="status">A carregar turmas da API…</p>
        </section>
      ) : lista.length === 0 ? (
        <section className="cartao estado-vazio" aria-live="polite">
          <Icone nome="pesquisar" tamanho={34} />
          <h2>Nenhuma turma encontrada</h2>
          <p>Não existem turmas que correspondam aos filtros ou termo de pesquisa aplicados.</p>
          <button type="button" className="botao-acao botao-acao-primario" onClick={limparFiltros}>
            Restaurar listagem
          </button>
        </section>
      ) : (
        <section className="grelha-turmas" aria-label="Turmas registadas">
          {lista.map((turma) => (
            <article key={turma.id} className="cartao turma-cartao">
              <div className="turma-cartao-topo">
                <div className="turma-identidade">
                  <span className="turma-codigo" aria-hidden="true">
                    {turma.name.slice(0, 3)}
                  </span>
                  <div>
                    <h2>Turma {turma.name}</h2>
                    <span className="texto-secundario pequeno">{turma.grade.name}</span>
                  </div>
                </div>
                <span className="etiqueta-mono">{turma.studentCount} alunos</span>
              </div>

              <dl className="turma-info">
                <div>
                  <dt>
                    <Icone nome="calendario" tamanho={16} />
                    Ano letivo
                  </dt>
                  <dd>{turma.academicYear}</dd>
                </div>
                <div>
                  <dt>
                    <Icone nome="relogio" tamanho={16} />
                    Turno
                  </dt>
                  <dd>{turma.shift.name}</dd>
                </div>
                <div>
                  <dt>
                    <Icone nome="turmas" tamanho={16} />
                    Curso
                  </dt>
                  <dd>{turma.grade.name}</dd>
                </div>
                <div>
                  <dt>
                    <Icone nome="alunos" tamanho={16} />
                    Alunos
                  </dt>
                  <dd className="mono pequeno">{turma.studentCount}</dd>
                </div>
              </dl>

              <div className={`turma-estado ${turma.studentCount > 0 ? 'regular' : 'alerta'}`}>
                <span className="linha-com-ponto">
                  <span
                    className={`ponto-estado ${
                      turma.studentCount > 0 ? 'ponto-verde' : 'ponto-vermelho'
                    }`}
                    aria-hidden="true"
                  />
                  <strong>
                    {turma.studentCount > 0 ? 'Turma com alunos' : 'Turma sem alunos'}
                  </strong>
                </span>
                <span className="mono pequeno">{turma.academicYear}</span>
              </div>

              <div className="turma-cartao-acoes">
                <a
                  className="botao-acao botao-acao-neutro"
                  href={`#/alunos?turma=${encodeURIComponent(turma.id)}`}
                >
                  Ver alunos ({turma.studentCount})
                  <Icone nome="avancar" tamanho={14} />
                </a>
                {podeGerir && (
                  <>
                    <button
                      type="button"
                      className="botao-acao botao-acao-secundario"
                      onClick={() => abrirFormulario(turma)}
                    >
                      <Icone nome="editar" tamanho={14} />
                      Editar
                    </button>
                    <button
                      type="button"
                      className="botao-acao botao-acao-neutro"
                      onClick={() => void eliminar(turma)}
                    >
                      <Icone nome="fechar" tamanho={14} />
                      Eliminar
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      <footer className="rodape-institucional">
        <span className="linha-com-icone">
          <Icone nome="verificado" tamanho={15} />
          Regime de Gestão Pedagógica em conformidade com o Regulamento Interno ISPTEC e Lei n.º
          22/11.
        </span>
        <span className="mono pequeno">ISPTEC · DADOS DA API</span>
      </footer>
    </PageContainer>
  );
}
