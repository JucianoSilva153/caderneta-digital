import { useMemo, useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import { OCORRENCIAS, TURMAS } from '../features/dados/ficticios.ts';

type Periodo = 'hoje' | '7' | '30';

const DATA_REFERENCIA = new Date(2026, 10, 30);

function diferencaEmDias(data: string): number {
  const [dia, mes, ano] = data.split('/').map(Number);
  const registo = new Date(ano, mes - 1, dia);
  return Math.round((DATA_REFERENCIA.getTime() - registo.getTime()) / 86_400_000);
}

const CONTACTOS = [
  { data: '18/11', nome: 'Maria Costa', duracao: '4 min' },
  { data: '17/11', nome: 'António Pena', duracao: '2 min' },
];

export default function OccurrencesPage() {
  const [periodo, setPeriodo] = useState<Periodo>('7');
  const [turma, setTurma] = useState('');
  const [estado, setEstado] = useState('');
  const [gravidade, setGravidade] = useState('');

  const lista = useMemo(() => {
    return OCORRENCIAS.filter((ocorrencia) => {
      const dias = diferencaEmDias(ocorrencia.data);
      const dentroDoPeriodo = periodo === 'hoje' ? dias === 0 : dias <= Number(periodo);
      return (
        dentroDoPeriodo &&
        (!turma || ocorrencia.turma === turma) &&
        (!estado || ocorrencia.estado === estado) &&
        (!gravidade || ocorrencia.gravidade === gravidade)
      );
    });
  }, [periodo, turma, estado, gravidade]);

  function limparFiltros() {
    setTurma('');
    setEstado('');
    setGravidade('');
    setPeriodo('7');
  }

  return (
    <PageContainer
      etiqueta="M3 · OCORRÊNCIAS"
      titulo="Ocorrências"
      subtitulo="Acompanhe as ocorrências registadas no turno. Todos os nomes apresentados são fictícios."
      acoes={
        <div className="segmentado" role="group" aria-label="Período">
          {(
            [
              ['hoje', 'Hoje'],
              ['7', '7 dias'],
              ['30', '30 dias'],
            ] as const
          ).map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              aria-pressed={periodo === valor}
              onClick={() => setPeriodo(valor)}
            >
              {rotulo}
            </button>
          ))}
        </div>
      }
    >
      <div className="filtros" role="group" aria-label="Filtros de ocorrências">
        <div className="filtro-campo">
          <label htmlFor="filtro-turma">Turma</label>
          <select id="filtro-turma" value={turma} onChange={(evento) => setTurma(evento.target.value)}>
            <option value="">Todas as turmas</option>
            {TURMAS.map((item) => (
              <option key={item.id} value={item.nome}>
                {item.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="filtro-estado">Estado</label>
          <select id="filtro-estado" value={estado} onChange={(evento) => setEstado(evento.target.value)}>
            <option value="">Todos</option>
            <option value="Registada">Registada</option>
            <option value="Em acompanhamento">Em acompanhamento</option>
            <option value="Concluída">Concluída</option>
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="filtro-gravidade">Gravidade</label>
          <select
            id="filtro-gravidade"
            value={gravidade}
            onChange={(evento) => setGravidade(evento.target.value)}
          >
            <option value="">Todas</option>
            <option value="Leve">Leve</option>
            <option value="Média">Média</option>
            <option value="Grave">Grave</option>
          </select>
        </div>

        <button type="button" className="botao-texto" onClick={limparFiltros}>
          Limpar filtros
        </button>
      </div>

      <div className="grelha-12">
        <section className="col-8 cartao cartao-lista" aria-labelledby="lista-ocorrencias">
          <div className="cartao-cabecalho cartao-cabecalho-padded">
            <h2 id="lista-ocorrencias">
              {lista.length} {lista.length === 1 ? 'ocorrência' : 'ocorrências'}
            </h2>
            <span className="texto-secundario pequeno">
              <Icone nome="relogio" tamanho={16} />
              Mais recentes primeiro
            </span>
          </div>

          {lista.length === 0 ? (
            <div className="estado-vazio">
              <Icone nome="pesquisar" tamanho={28} />
              <p>Nenhuma ocorrência corresponde aos filtros aplicados.</p>
              <button type="button" className="botao-acao botao-acao-secundario" onClick={limparFiltros}>
                Restaurar listagem
              </button>
            </div>
          ) : (
            <ul className="lista-ocorrencias">
              {lista.map((ocorrencia) => (
                <li key={ocorrencia.id} className="ocorrencia-linha">
                  <div className="ocorrencia-identidade">
                    <span className={`ocorrencia-tile tile-${ocorrencia.tom}`} aria-hidden="true">
                      <Icone nome={ocorrencia.icone} tamanho={20} />
                    </span>
                    <div className="ocorrencia-texto">
                      <span className="ocorrencia-titulo">{ocorrencia.titulo}</span>
                      <span className="ocorrencia-meta">
                        #{ocorrencia.id} · {ocorrencia.turma} · {ocorrencia.data} {ocorrencia.hora}
                      </span>
                    </div>
                  </div>

                  <div className="ocorrencia-lado">
                    <span className={classeChip(ocorrencia.estado)}>{ocorrencia.estado}</span>
                    <span className="avatares" aria-hidden="true">
                      {ocorrencia.avatares.map((avatar) => (
                        <span key={avatar} className="avatar-mini">
                          {avatar}
                        </span>
                      ))}
                    </span>
                    <a className="ligacao-acao ocorrencia-acao" href={`#/ocorrencias/${ocorrencia.id}`}>
                      Abrir ocorrência
                      <Icone nome="abrir" tamanho={14} />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="col-4 pilha" aria-label="Resumo do turno">
          <section className="cartao" aria-labelledby="resumo-turno">
            <h2 id="resumo-turno" className="titulo-cartao">
              Resumo do turno
            </h2>
            <dl className="lista-resumo">
              <div>
                <dt>Ocorrências registadas</dt>
                <dd className="mono forte">5</dd>
              </div>
              <div>
                <dt>Em acompanhamento</dt>
                <dd className="mono forte texto-info">2</dd>
              </div>
              <div>
                <dt>Medidas em atraso</dt>
                <dd className="mono forte texto-erro">1</dd>
              </div>
            </dl>
          </section>

          <section className="cartao" aria-labelledby="medidas-atraso">
            <div className="cartao-cabecalho-simples">
              <h2 id="medidas-atraso" className="titulo-cartao">
                Medidas em atraso
              </h2>
              <span className="ponto-estado ponto-vermelho" aria-hidden="true" />
            </div>
            <div className="alerta-medida">
              <div className="alerta-medida-topo">
                <strong>Sofia Lopes</strong>
                <span className="mono pequeno texto-erro">9 dias em atraso</span>
              </div>
              <p className="texto-secundario pequeno">Conversa de orientação com encarregado</p>
              <div className="alerta-medida-acao">
                <a className="ligacao-acao" href="#/alunos/5">
                  Ver medida
                </a>
              </div>
            </div>
          </section>

          <section className="cartao" aria-labelledby="ultimos-contactos">
            <h2 id="ultimos-contactos" className="titulo-cartao">
              Últimos contactos
            </h2>
            <ul className="lista-contactos">
              {CONTACTOS.map((contacto) => (
                <li key={contacto.nome}>
                  <span className="linha-contacto">
                    <Icone nome="telefone" tamanho={17} />
                    <span className="mono pequeno">{contacto.data}</span>
                    <span aria-hidden="true">·</span>
                    <strong>{contacto.nome}</strong>
                  </span>
                  <span className="mono pequeno texto-secundario">{contacto.duracao}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </PageContainer>
  );
}
