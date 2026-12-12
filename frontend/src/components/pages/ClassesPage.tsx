import { useMemo, useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { TURMAS } from '../features/dados/ficticios.ts';

const AREAS = [
  'Ciências Físicas e Biológicas',
  'Ciências Económicas e Jurídicas',
  'Ciências Sociais',
  'Ciências Sociais e Humanidades',
];

export default function ClassesPage() {
  const [pesquisa, setPesquisa] = useState('');
  const [ano, setAno] = useState('');
  const [area, setArea] = useState('');
  const [situacao, setSituacao] = useState('');
  const [mensagem, setMensagem] = useState<string | null>(null);

  const lista = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    return TURMAS.filter((turma) => {
      const correspondeAoTermo =
        !termo || `${turma.nome} ${turma.area} ${turma.dt}`.toLowerCase().includes(termo);
      const correspondeASituacao =
        !situacao || (situacao === 'alerta' ? Boolean(turma.alerta) : !turma.alerta);

      return (
        correspondeAoTermo &&
        (!ano || turma.ano === ano) &&
        (!area || turma.area === area) &&
        correspondeASituacao
      );
    });
  }, [pesquisa, ano, area, situacao]);

  function limparFiltros() {
    setPesquisa('');
    setAno('');
    setArea('');
    setSituacao('');
  }

  return (
    <PageContainer
      etiqueta="M3 · TURMAS"
      titulo="Turmas"
      subtitulo="Gestão e visão consolidada das turmas do turno da manhã. Acompanhamento disciplinar, diretores de turma e distribuição de alunos."
      acoes={
        <div className="acoes-cabecalho">
          <span className="chip chip-info">Ano letivo 2026/27</span>
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => setMensagem('Exportação da pauta será ligada à API na próxima sprint.')}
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

      <section className="grelha-metricas" aria-label="Indicadores de gestão das turmas">
        <article className="cartao metrica">
          <span className="metrica-icone" aria-hidden="true">
            <Icone nome="turmas" tamanho={20} />
          </span>
          <div>
            <span className="etiqueta-seccao">Total de turmas</span>
            <strong className="metrica-valor">6 turmas</strong>
          </div>
          <span className="etiqueta-mono">100% matutino</span>
        </article>

        <article className="cartao metrica">
          <span className="metrica-icone" aria-hidden="true">
            <Icone nome="alunos" tamanho={20} />
          </span>
          <div>
            <span className="etiqueta-seccao">Efetivo discente</span>
            <strong className="metrica-valor">148 alunos</strong>
          </div>
          <span className="etiqueta-mono">Média 24,6 / turma</span>
        </article>

        <article className="cartao metrica metrica-destaque">
          <span className="metrica-icone" aria-hidden="true">
            <Icone nome="aviso" tamanho={20} />
          </span>
          <div>
            <span className="etiqueta-seccao">Acompanhamento ativo</span>
            <strong className="metrica-valor texto-primario">4 turmas</strong>
          </div>
          <span className="chip chip-erro">3 ocorrências</span>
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
            placeholder="Filtrar por turma, ano ou diretor de turma..."
            value={pesquisa}
            onChange={(evento) => setPesquisa(evento.target.value)}
          />
        </div>

        <div className="filtro-campo">
          <label htmlFor="turmas-ano">Ano</label>
          <select id="turmas-ano" value={ano} onChange={(evento) => setAno(evento.target.value)}>
            <option value="">Todos os anos (10.º, 11.º, 12.º)</option>
            <option value="10">10.º ano</option>
            <option value="11">11.º ano</option>
            <option value="12">12.º ano</option>
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="turmas-area">Área</label>
          <select id="turmas-area" value={area} onChange={(evento) => setArea(evento.target.value)}>
            <option value="">Todas as áreas</option>
            {AREAS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="turmas-situacao">Situação</label>
          <select
            id="turmas-situacao"
            value={situacao}
            onChange={(evento) => setSituacao(evento.target.value)}
          >
            <option value="">Todas as situações</option>
            <option value="regular">Situação regular</option>
            <option value="alerta">Com ocorrência / pendência</option>
          </select>
        </div>

        <button type="button" className="botao-texto" onClick={limparFiltros}>
          <Icone nome="fechar" tamanho={16} />
          Limpar
        </button>
      </section>

      {lista.length === 0 ? (
        <section className="cartao estado-vazio" aria-live="polite">
          <Icone nome="pesquisar" tamanho={34} />
          <h2>Nenhuma turma encontrada</h2>
          <p>
            Não existem turmas do turno da manhã que correspondam aos filtros ou termo de pesquisa
            aplicados.
          </p>
          <button type="button" className="botao-acao botao-acao-primario" onClick={limparFiltros}>
            Restaurar listagem
          </button>
        </section>
      ) : (
        <section className="grelha-turmas" aria-label="Turmas do turno da manhã">
          {lista.map((turma) => (
            <article key={turma.id} className="cartao turma-cartao">
              <div className="turma-cartao-topo">
                <div className="turma-identidade">
                  <span className="turma-codigo" aria-hidden="true">
                    {turma.codigo}
                  </span>
                  <div>
                    <h2>Turma {turma.nome}</h2>
                    <span className="texto-secundario pequeno">{turma.area}</span>
                  </div>
                </div>
                <span className="etiqueta-mono">{turma.alunos} alunos</span>
              </div>

              <dl className="turma-info">
                <div>
                  <dt>
                    <Icone nome="turmas" tamanho={16} />
                    Local habitual
                  </dt>
                  <dd>{turma.sala}</dd>
                </div>
                <div>
                  <dt>
                    <Icone nome="pessoa" tamanho={16} />
                    Diretor de turma
                  </dt>
                  <dd>{turma.dt}</dd>
                </div>
                <div>
                  <dt>
                    <Icone nome="telefone" tamanho={16} />
                    Contacto DT
                  </dt>
                  <dd className="mono pequeno">{turma.tel}</dd>
                </div>
                <div>
                  <dt>
                    <Icone nome="pessoa" tamanho={16} />
                    Delegado
                  </dt>
                  <dd>{turma.delegado}</dd>
                </div>
              </dl>

              <div className={`turma-estado ${turma.alerta ? 'alerta' : 'regular'}`}>
                <span className="linha-com-ponto">
                  <span
                    className={`ponto-estado ${turma.alerta ? 'ponto-vermelho' : 'ponto-verde'}`}
                    aria-hidden="true"
                  />
                  <strong>{turma.alerta ?? 'Situação regular'}</strong>
                </span>
                <span className="mono pequeno">
                  {turma.ocorr > 0 ? `${turma.ocorr} no total` : 'Histórico OK'}
                </span>
              </div>

              <div className="turma-cartao-acoes">
                <a className="botao-acao botao-acao-neutro" href={`#/alunos?turma=${encodeURIComponent(turma.nome)}`}>
                  Ver alunos ({turma.alunos})
                  <Icone nome="avancar" tamanho={14} />
                </a>
                <a
                  className="botao-acao botao-acao-secundario botao-acao-pequeno"
                  href={`#/alunos?turma=${encodeURIComponent(turma.nome)}`}
                >
                  <Icone nome="editar" tamanho={16} />
                  Ficha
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
        <span className="mono pequeno">SECRETARIA PEDAGÓGICA · ATUALIZADO ÀS 11:45</span>
      </footer>
    </PageContainer>
  );
}
