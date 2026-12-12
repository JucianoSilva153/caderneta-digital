import { useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import {
  EFICACIA_MEDIDAS,
  RELATORIOS_OFICIAIS,
  TIPOS_OCORRENCIA,
  TURMAS,
} from '../features/dados/ficticios.ts';

const KPIS = [
  {
    rotulo: 'Total de ocorrências',
    valor: '28',
    destaque: '-14%',
    destaqueTom: 'sucesso',
    nota: 'Face ao mês anterior',
    extra: '92% resolvidas/em curso',
  },
  {
    rotulo: 'Taxa de reincidência',
    valor: '7,1%',
    destaque: '3 alunos',
    destaqueTom: 'neutro',
    nota: 'Corresponde a 3 reincidentes',
    extra: '148 matriculados',
  },
  {
    rotulo: 'Cumprimento de medidas',
    valor: '89,3%',
    destaque: '25 no prazo',
    destaqueTom: 'sucesso',
    nota: '2 em atraso (#144 Sofia Lopes)',
    extra: '',
  },
  {
    rotulo: 'Maior incidência',
    valor: '10.º A',
    destaque: '7 ocorrências',
    destaqueTom: 'neutro',
    nota: 'Ciências Físicas e Biológicas',
    extra: 'Motivo: telemóvel / pontualidade',
  },
];

export default function ReportsPage() {
  const [mensagem, setMensagem] = useState<string | null>(null);

  return (
    <PageContainer
      etiqueta="M3 · RELATÓRIOS"
      titulo="Relatórios e estatísticas do turno"
      subtitulo="Análise consolidada da disciplina discente, cumprimento de medidas pedagógicas e indicadores por turma. Dados atualizados a 30/11/2026 às 10:15."
      acoes={
        <div className="acoes-cabecalho">
          <span className="chip chip-neutro">Ano letivo 2026/27 · 1.º trimestre</span>
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => setMensagem('Exportação PDF preparada (demonstração).')}
          >
            <Icone nome="relatorios" tamanho={18} />
            PDF mensal
          </button>
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => setMensagem('Exportação XLSX preparada (demonstração).')}
          >
            <Icone nome="grafico" tamanho={18} />
            Dados brutos (XLSX)
          </button>
        </div>
      }
    >
      {mensagem && (
        <p className="aviso-accoes" role="status">
          {mensagem}
        </p>
      )}

      <section className="grelha-kpis" aria-label="Indicadores chave de desempenho disciplinar">
        {KPIS.map((kpi) => (
          <article key={kpi.rotulo} className="cartao kpi">
            <div className="linha-entre">
              <span className="etiqueta-seccao">{kpi.rotulo}</span>
              <Icone nome="grafico" tamanho={20} className="texto-secundario" />
            </div>
            <div className="kpi-valor-linha">
              <strong className="kpi-valor">{kpi.valor}</strong>
              <span className={`chip chip-${kpi.destaqueTom}`}>{kpi.destaque}</span>
            </div>
            <div className="kpi-rodape">
              <span className={kpi.rotulo === 'Cumprimento de medidas' ? 'texto-erro pequeno forte' : 'texto-secundario pequeno'}>
                {kpi.nota}
              </span>
              {kpi.extra && <span className="mono pequeno texto-secundario">{kpi.extra}</span>}
            </div>
          </article>
        ))}
      </section>

      <div className="grelha-12">
        <div className="col-7 pilha">
          <section className="cartao" aria-labelledby="distribuicao-tipos">
            <div className="cartao-cabecalho">
              <div className="linha-com-icone">
                <Icone nome="grafico" tamanho={20} className="texto-primario" />
                <h2 id="distribuicao-tipos">Distribuição por tipo de ocorrência</h2>
              </div>
              <span className="mono pequeno texto-secundario">N = 28 registos</span>
            </div>

            <p className="texto-secundario pequeno">
              Ponderação relativa com base nas disposições do Regime Disciplinar Escolar do ISPTEC.
            </p>

            <div className="distribuicao">
              {TIPOS_OCORRENCIA.map((tipo) => (
                <div key={tipo.nome} className="distribuicao-item">
                  <div className="linha-entre">
                    <span className="linha-com-ponto">
                      <span className={`ponto-estado ponto-${tipo.tom}`} aria-hidden="true" />
                      <strong>{tipo.nome}</strong>
                    </span>
                    <span className="mono pequeno">
                      {tipo.casos} casos · {tipo.pct.toString().replace('.', ',')}%
                    </span>
                  </div>
                  <div className="barra">
                    <span className={`barra-${tipo.tom}`} style={{ width: `${tipo.pct}%` }} />
                  </div>
                  <span className="texto-secundario mini">{tipo.nota}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="cartao" aria-labelledby="relatorios-oficiais">
            <div className="cartao-cabecalho">
              <div className="linha-com-icone">
                <Icone nome="imprimir" tamanho={20} className="texto-primario" />
                <h2 id="relatorios-oficiais">Relatórios oficiais prontos</h2>
              </div>
              <span className="texto-secundario pequeno">Modelos ISPTEC</span>
            </div>

            <ul className="lista-relatorios">
              {RELATORIOS_OFICIAIS.map((relatorio) => (
                <li key={relatorio.titulo}>
                  <span className={`relatorio-icone relatorio-${relatorio.tom}`} aria-hidden="true">
                    <Icone nome={relatorio.icone} tamanho={18} />
                  </span>
                  <div className="relatorio-texto">
                    <strong>{relatorio.titulo}</strong>
                    <span className="texto-secundario pequeno">{relatorio.meta}</span>
                  </div>
                  <button
                    type="button"
                    className="botao-acao botao-acao-primario botao-acao-pequeno"
                    onClick={() => setMensagem(`Documento "${relatorio.titulo}" preparado (demonstração).`)}
                  >
                    <Icone nome="descarregar" tamanho={15} />
                    Emitir
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="col-5 pilha" aria-label="Eficácia das medidas">
          <section className="cartao" aria-labelledby="eficacia-medidas">
            <div className="cartao-cabecalho">
              <div className="linha-com-icone">
                <Icone nome="verificado" tamanho={20} className="texto-info" />
                <h2 id="eficacia-medidas">Eficácia das medidas disciplinares</h2>
              </div>
              <span className="mono pequeno texto-secundario">Execução</span>
            </div>

            <p className="texto-secundario pequeno">
              Grau de cumprimento de reabilitação e acompanhamento pedagógico acordado com a
              Coordenação de Turno.
            </p>

            <div className="eficacia">
              {EFICACIA_MEDIDAS.map((medida) => (
                <div key={medida.titulo} className="eficacia-item">
                  <div className="linha-entre">
                    <strong>{medida.titulo}</strong>
                    <span className={`chip chip-${medida.tom}`}>{medida.selo}</span>
                  </div>
                  <div className="barra barra-fina">
                    <span className={`barra-${medida.tom}`} style={{ width: `${medida.pct}%` }} />
                  </div>
                  <div className="linha-entre texto-secundario pequeno">
                    <span>{medida.detalhe}</span>
                    <span className="mono forte">{medida.contagem}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="eficacia-rodape">
              <span className="linha-com-icone texto-secundario pequeno">
                <Icone nome="verificado" tamanho={16} />
                Aprovado por Mayele da Cruz
              </span>
              <span className="mono pequeno texto-secundario">ISPTEC · CT-MANHÃ</span>
            </div>
          </section>
        </aside>
      </div>

      <section className="cartao cartao-tabela" aria-labelledby="quadro-turmas">
        <div className="cartao-cabecalho cartao-cabecalho-padded">
          <div>
            <h2 id="quadro-turmas">Quadro comparativo de turmas</h2>
            <span className="texto-secundario pequeno">
              Matriz ativa do turno da manhã · 6 turmas em acompanhamento
            </span>
          </div>
          <span className="etiqueta-mono">6 turmas · 148 alunos</span>
        </div>

        <div className="tabela-wrap">
          <table className="tabela tabela-relatorios">
            <caption className="sr-only">Quadro comparativo de turmas do turno da manhã</caption>
            <thead>
              <tr>
                <th scope="col">Turma</th>
                <th scope="col">Área de formação</th>
                <th scope="col" className="texto-direita">
                  Alunos
                </th>
                <th scope="col" className="texto-direita">
                  Ocorrências
                </th>
                <th scope="col">Estado disciplinar</th>
                <th scope="col">Diretor de turma</th>
                <th scope="col" className="texto-direita">
                  Ação
                </th>
              </tr>
            </thead>
            <tbody>
              {TURMAS.map((turma) => (
                <tr key={turma.id}>
                  <td className="forte">{turma.nome}</td>
                  <td className="texto-secundario">{turma.area}</td>
                  <td className="mono texto-direita">{turma.alunos}</td>
                  <td className="mono texto-direita forte">{turma.ocorr}</td>
                  <td>
                    <span className={`chip ${turma.alerta ? 'chip-erro' : 'chip-sucesso'}`}>
                      {turma.alerta ?? 'Situação regular'}
                    </span>
                  </td>
                  <td>{turma.dt}</td>
                  <td className="texto-direita">
                    <button
                      type="button"
                      className="botao-acao botao-acao-neutro botao-acao-pequeno"
                      onClick={() => setMensagem(`Pauta da turma ${turma.nome} preparada (demonstração).`)}
                    >
                      Ver pauta
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </PageContainer>
  );
}
