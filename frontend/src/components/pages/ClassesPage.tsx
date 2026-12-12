import { useEffect, useMemo, useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { listarTurmas } from '../features/api/turmasApi.ts';
import type { Turma } from '../features/api/tipos.ts';
import { ErroApi } from '../features/auth/authApi.ts';

export default function ClassesPage() {
  const [pesquisa, setPesquisa] = useState('');
  const [ano, setAno] = useState('');
  const [turno, setTurno] = useState('');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      setErro(null);

      try {
        const resposta = await listarTurmas();
        if (!ativo) return;
        setTurmas(resposta.data);
      } catch (falha) {
        if (!ativo) return;
        setErro(
          falha instanceof ErroApi
            ? falha.message
            : 'Não foi possível carregar as turmas.',
        );
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, []);

  const turnos = useMemo(
    () => [...new Set(turmas.map((item) => item.shift.name))].sort(),
    [turmas],
  );

  const anos = useMemo(
    () => [...new Set(turmas.map((item) => item.grade.name))].sort(),
    [turmas],
  );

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

  const totalAlunos = turmas.reduce((soma, turma) => soma + turma.studentCount, 0);

  return (
    <PageContainer
      etiqueta="M3 · TURMAS"
      titulo="Turmas"
      subtitulo="Gestão e visão consolidada das turmas, com os dados de alunos e turnos gravados na base de dados."
      acoes={
        <div className="acoes-cabecalho">
          <span className="chip chip-info">Ano letivo 2026/27</span>
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => setMensagem('A exportação da pauta será ligada numa próxima iteração.')}
          >
            <Icone nome="descarregar" tamanho={18} />
            Exportar pauta do turno
          </button>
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
