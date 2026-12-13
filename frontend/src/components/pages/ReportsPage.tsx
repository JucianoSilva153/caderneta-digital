import { useEffect, useMemo, useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import {
  obterResumoRelatorios,
  type ResumoRelatorios,
} from '../features/api/relatoriosApi.ts';
import { NOMES_GRAVIDADE, type Gravidade } from '../features/api/tipos.ts';
import { descarregarCsv } from '../features/exportar/csv.ts';
import { ErroApi } from '../features/auth/authApi.ts';

const TOM_GRAVIDADE: Record<Gravidade, 'primaria' | 'secundaria' | 'terciaria'> = {
  LOW: 'primaria',
  MEDIUM: 'secundaria',
  HIGH: 'terciaria',
};

const NOTA_GRAVIDADE: Record<Gravidade, string> = {
  LOW: 'Ocorrências de gravidade leve, sem procedimento disciplinar formal.',
  MEDIUM: 'Situações que exigem acompanhamento da coordenação de turno.',
  HIGH: 'Casos graves sujeitos a procedimento disciplinar.',
};

function formatarPercentagem(valor: number): string {
  return valor.toLocaleString('pt-PT', { maximumFractionDigits: 1 });
}

function formatarDataHora(iso: string): string {
  return new Date(iso).toLocaleString('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatarAnoLetivo(ano: string | null): string {
  if (!ano) return '—';

  const [inicio, fim] = ano.split('/');
  if (inicio && fim && fim.length === 4) {
    return `${inicio}/${fim.slice(2)}`;
  }

  return ano;
}

function pluralizar(total: number, singular: string, plural: string): string {
  return `${total} ${total === 1 ? singular : plural}`;
}

export default function ReportsPage() {
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [resumo, setResumo] = useState<ResumoRelatorios | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      setCarregando(true);
      setErro(null);

      try {
        const dados = await obterResumoRelatorios();
        if (!ativo) return;
        setResumo(dados);
      } catch (falha) {
        if (!ativo) return;
        setErro(
          falha instanceof ErroApi
            ? falha.message
            : 'Não foi possível carregar os relatórios.',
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

  const kpis = useMemo(() => {
    if (!resumo) return [];

    const { incidents, students, measures } = resumo;
    const variacao = incidents.changePercentage;
    const destaqueVariacao =
      variacao === null
        ? '—'
        : `${variacao > 0 ? '+' : ''}${formatarPercentagem(variacao)}%`;
    const tomVariacao =
      variacao === null || variacao === 0
        ? 'neutro'
        : variacao < 0
          ? 'sucesso'
          : 'erro';

    return [
      {
        rotulo: 'Total de ocorrências',
        valor: String(incidents.total),
        destaque: destaqueVariacao,
        destaqueTom: tomVariacao,
        nota: 'Face aos 30 dias anteriores',
        extra: `${incidents.resolved} ${
          incidents.resolved === 1 ? 'resolvida' : 'resolvidas'
        } · ${incidents.pending} em curso`,
      },
      {
        rotulo: 'Taxa de reincidência',
        valor: `${formatarPercentagem(students.recurrenceRate)}%`,
        destaque: pluralizar(students.withRecurrence, 'aluno', 'alunos'),
        destaqueTom: 'neutro',
        nota: `Corresponde a ${pluralizar(
          students.withRecurrence,
          'reincidente',
          'reincidentes',
        )}`,
        extra: `${students.total} matriculados`,
      },
      {
        rotulo: 'Cumprimento de medidas',
        valor: `${formatarPercentagem(measures.complianceRate)}%`,
        destaque: `${measures.fulfilled} ${
          measures.fulfilled === 1 ? 'cumprida' : 'cumpridas'
        }`,
        destaqueTom: measures.overdue > 0 ? 'erro' : 'sucesso',
        nota:
          measures.overdue > 0
            ? pluralizar(measures.overdue, 'medida em atraso', 'medidas em atraso')
            : 'Sem atrasos registados',
        extra: `${measures.total} medidas`,
      },
      {
        rotulo: 'Maior incidência',
        valor: incidents.topClass?.name ?? '—',
        destaque: incidents.topClass
          ? pluralizar(incidents.topClass.incidentCount, 'ocorrência', 'ocorrências')
          : 'Sem dados',
        destaqueTom: 'neutro',
        nota: incidents.topClass?.course ?? 'Sem ocorrências por turma',
        extra: incidents.topClass
          ? `${incidents.topClass.shift} · ${incidents.topClass.openIncidentCount} em aberto`
          : '',
      },
    ];
  }, [resumo]);

  const relatorios = useMemo(() => {
    if (!resumo) return [];

    return [
      {
        titulo: 'Boletim disciplinar semanal',
        meta: `Gerado a ${formatarDataHora(resumo.generatedAt)}`,
        icone: 'calendario' as const,
        tom: 'primaria' as const,
      },
      {
        titulo: 'Medidas pedagógicas em atraso',
        meta:
          resumo.measures.overdue > 0
            ? pluralizar(
                resumo.measures.overdue,
                'caso pendente de cumprimento',
                'casos pendentes de cumprimento',
              )
            : 'Sem atrasos registados',
        icone: 'relogio' as const,
        tom: resumo.measures.overdue > 0 ? ('erro' as const) : ('primaria' as const),
      },
      {
        titulo: 'Mapa para conselho de disciplina',
        meta: pluralizar(
          resumo.incidents.total,
          'ocorrência registada no período',
          'ocorrências registadas no período',
        ),
        icone: 'grafico' as const,
        tom: 'info' as const,
      },
    ];
  }, [resumo]);

  const medidas = useMemo(() => {
    if (!resumo) return [];

    const { total, fulfilled, pending, overdue, complianceRate } = resumo.measures;
    const percentagem = (parte: number) =>
      total > 0 ? Math.round((parte / total) * 1000) / 10 : 0;

    return [
      {
        titulo: 'Medidas cumpridas',
        selo: `${formatarPercentagem(complianceRate)}%`,
        tom: 'sucesso' as const,
        pct: complianceRate,
        detalhe: 'Estado concluído',
        contagem: `${fulfilled} / ${total}`,
      },
      {
        titulo: 'Medidas pendentes',
        selo: `${pending} por cumprir`,
        tom: 'info' as const,
        pct: percentagem(pending),
        detalhe: 'Aguardam cumprimento',
        contagem: `${pending} / ${total}`,
      },
      {
        titulo: 'Medidas em atraso',
        selo: overdue > 0 ? `${overdue} em atraso` : 'Sem atrasos',
        tom: overdue > 0 ? ('erro' as const) : ('sucesso' as const),
        pct: percentagem(overdue),
        detalhe: 'Prazo ultrapassado',
        contagem: `${overdue} / ${total}`,
      },
    ];
  }, [resumo]);

  const subtitulo = resumo
    ? `Análise consolidada da disciplina discente, cumprimento de medidas pedagógicas e indicadores por turma. Dados atualizados a ${formatarDataHora(resumo.generatedAt)}.`
    : 'Análise consolidada da disciplina discente, cumprimento de medidas pedagógicas e indicadores por turma.';

  function exportarDados() {
    if (!resumo) return;

    const { incidents, students, measures, classes } = resumo;
    const linhas: (string | number)[][] = [
      ['Relatório disciplinar', formatarAnoLetivo(resumo.academicYear)],
      ['Gerado a', formatarDataHora(resumo.generatedAt)],
      [],
      ['Indicador', 'Valor'],
      ['Ocorrências registadas', incidents.total],
      ['Concluídas', incidents.resolved],
      ['Registadas (por resolver)', incidents.pending],
      ['Canceladas', incidents.rejected],
      ['Últimos 30 dias', incidents.last30Days],
      ['30 dias anteriores', incidents.previous30Days],
      ['Variação (%)', incidents.changePercentage ?? '—'],
      ['Alunos matriculados', students.total],
      ['Alunos reincidentes', students.withRecurrence],
      ['Taxa de reincidência (%)', students.recurrenceRate],
      ['Medidas registadas', measures.total],
      ['Medidas cumpridas', measures.fulfilled],
      ['Medidas pendentes', measures.pending],
      ['Medidas não cumpridas', measures.unfulfilled],
      ['Medidas em atraso', measures.overdue],
      ['Cumprimento de medidas (%)', measures.complianceRate],
      [],
      ['Gravidade', 'Ocorrências', 'Percentagem (%)'],
      ...incidents.severityDistribution.map((item) => [
        NOMES_GRAVIDADE[item.severity],
        item.count,
        item.percentage,
      ]),
      [],
      ['Turma', 'Curso', 'Turno', 'Alunos', 'Ocorrências', 'Em aberto'],
      ...classes.map((turma) => [
        turma.name,
        turma.course,
        turma.shift,
        turma.studentCount,
        turma.incidentCount,
        turma.openIncidentCount,
      ]),
    ];

    descarregarCsv(
      `relatorio-disciplinar-${new Date().toISOString().slice(0, 10)}`,
      linhas,
    );
    setMensagem('Ficheiro CSV gerado com os indicadores e o quadro de turmas.');
  }

  return (
    <PageContainer
      etiqueta="M3 · RELATÓRIOS"
      titulo="Relatórios e estatísticas do turno"
      subtitulo={subtitulo}
      acoes={
        <div className="acoes-cabecalho">
          <span className="chip chip-neutro">
            Ano letivo {formatarAnoLetivo(resumo?.academicYear ?? null)}
          </span>
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => window.print()}
          >
            <Icone nome="imprimir" tamanho={18} />
            Imprimir / PDF
          </button>
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={exportarDados}
            disabled={!resumo}
          >
            <Icone nome="descarregar" tamanho={18} />
            Exportar CSV
          </button>
        </div>
      }
    >
      {mensagem && (
        <p className="aviso-accoes" role="status">
          {mensagem}
        </p>
      )}

      {carregando && (
        <p className="aviso-accoes" role="status">
          A carregar relatórios…
        </p>
      )}

      {erro && (
        <p className="aviso-accoes" role="alert">
          {erro}
        </p>
      )}

      {resumo && (
        <>
          <section
            className="grelha-kpis"
            aria-label="Indicadores chave de desempenho disciplinar"
          >
            {kpis.map((kpi) => (
              <article key={kpi.rotulo} className="cartao kpi">
                <div className="linha-entre">
                  <span className="etiqueta-seccao">{kpi.rotulo}</span>
                  <Icone nome="grafico" tamanho={20} className="texto-secundario" />
                </div>
                <div className="kpi-valor-linha">
                  <strong className="kpi-valor">{kpi.valor}</strong>
                  <span className={`chip chip-${kpi.destaqueTom}`}>
                    {kpi.destaque}
                  </span>
                </div>
                <div className="kpi-rodape">
                  <span
                    className={
                      kpi.rotulo === 'Cumprimento de medidas' &&
                      resumo.measures.overdue > 0
                        ? 'texto-erro pequeno forte'
                        : 'texto-secundario pequeno'
                    }
                  >
                    {kpi.nota}
                  </span>
                  {kpi.extra && (
                    <span className="mono pequeno texto-secundario">
                      {kpi.extra}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </section>

          <div className="grelha-12">
            <div className="col-7 pilha">
              <section className="cartao" aria-labelledby="distribuicao-tipos">
                <div className="cartao-cabecalho">
                  <div className="linha-com-icone">
                    <Icone
                      nome="grafico"
                      tamanho={20}
                      className="texto-primario"
                    />
                    <h2 id="distribuicao-tipos">Distribuição por gravidade</h2>
                  </div>
                  <span className="mono pequeno texto-secundario">
                    N = {resumo.incidents.total} registos
                  </span>
                </div>

                <p className="texto-secundario pequeno">
                  Ponderação relativa das ocorrências registadas, por nível de
                  gravidade.
                </p>

                <div className="distribuicao">
                  {resumo.incidents.severityDistribution.map((tipo) => (
                    <div key={tipo.severity} className="distribuicao-item">
                      <div className="linha-entre">
                        <span className="linha-com-ponto">
                          <span
                            className={`ponto-estado ponto-${TOM_GRAVIDADE[tipo.severity]}`}
                            aria-hidden="true"
                          />
                          <strong>{NOMES_GRAVIDADE[tipo.severity]}</strong>
                        </span>
                        <span className="mono pequeno">
                          {tipo.count} casos ·{' '}
                          {formatarPercentagem(tipo.percentage)}%
                        </span>
                      </div>
                      <div className="barra">
                        <span
                          className={`barra-${TOM_GRAVIDADE[tipo.severity]}`}
                          style={{ width: `${tipo.percentage}%` }}
                        />
                      </div>
                      <span className="texto-secundario mini">
                        {NOTA_GRAVIDADE[tipo.severity]}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="cartao" aria-labelledby="relatorios-oficiais">
                <div className="cartao-cabecalho">
                  <div className="linha-com-icone">
                    <Icone
                      nome="imprimir"
                      tamanho={20}
                      className="texto-primario"
                    />
                    <h2 id="relatorios-oficiais">Âmbitos do relatório</h2>
                  </div>
                  <span className="texto-secundario pequeno">Resumo atual</span>
                </div>

                <ul className="lista-relatorios">
                  {relatorios.map((relatorio) => (
                    <li key={relatorio.titulo}>
                      <span
                        className={`relatorio-icone relatorio-${relatorio.tom}`}
                        aria-hidden="true"
                      >
                        <Icone nome={relatorio.icone} tamanho={18} />
                      </span>
                      <div className="relatorio-texto">
                        <strong>{relatorio.titulo}</strong>
                        <span className="texto-secundario pequeno">
                          {relatorio.meta}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="col-5 pilha" aria-label="Eficácia das medidas">
              <section className="cartao" aria-labelledby="eficacia-medidas">
                <div className="cartao-cabecalho">
                  <div className="linha-com-icone">
                    <Icone
                      nome="verificado"
                      tamanho={20}
                      className="texto-info"
                    />
                    <h2 id="eficacia-medidas">
                      Eficácia das medidas disciplinares
                    </h2>
                  </div>
                  <span className="mono pequeno texto-secundario">Execução</span>
                </div>

                <p className="texto-secundario pequeno">
                  Grau de cumprimento de reabilitação e acompanhamento pedagógico
                  acordado com a Coordenação de Turno.
                </p>

                {resumo.measures.total === 0 ? (
                  <p className="texto-secundario pequeno">
                    Ainda não existem medidas registadas na base de dados.
                  </p>
                ) : (
                  <div className="eficacia">
                    {medidas.map((medida) => (
                      <div key={medida.titulo} className="eficacia-item">
                        <div className="linha-entre">
                          <strong>{medida.titulo}</strong>
                          <span className={`chip chip-${medida.tom}`}>
                            {medida.selo}
                          </span>
                        </div>
                        <div className="barra barra-fina">
                          <span
                            className={`barra-${medida.tom}`}
                            style={{ width: `${medida.pct}%` }}
                          />
                        </div>
                        <div className="linha-entre texto-secundario pequeno">
                          <span>{medida.detalhe}</span>
                          <span className="mono forte">{medida.contagem}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="eficacia-rodape">
                  <span className="linha-com-icone texto-secundario pequeno">
                    <Icone nome="verificado" tamanho={16} />
                    Aprovado pela Coordenação de Turno
                  </span>
                  <span className="mono pequeno texto-secundario">
                    ISPTEC · Registo disciplinar
                  </span>
                </div>
              </section>
            </aside>
          </div>

          <section className="cartao cartao-tabela" aria-labelledby="quadro-turmas">
            <div className="cartao-cabecalho cartao-cabecalho-padded">
              <div>
                <h2 id="quadro-turmas">Quadro comparativo de turmas</h2>
                <span className="texto-secundario pequeno">
                  Matriz ativa ·{' '}
                  {pluralizar(
                    resumo.classes.length,
                    'turma em acompanhamento',
                    'turmas em acompanhamento',
                  )}
                </span>
              </div>
              <span className="etiqueta-mono">
                {resumo.classes.length} turmas · {resumo.students.total} alunos
              </span>
            </div>

            <div className="tabela-wrap">
              <table className="tabela tabela-relatorios">
                <caption className="sr-only">
                  Quadro comparativo de turmas do turno
                </caption>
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
                    <th scope="col">Turno</th>
                    <th scope="col" className="texto-direita">
                      Ação
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {resumo.classes.map((turma) => (
                    <tr key={turma.id}>
                      <td className="forte">{turma.name}</td>
                      <td className="texto-secundario">{turma.course}</td>
                      <td className="mono texto-direita">{turma.studentCount}</td>
                      <td className="mono texto-direita forte">
                        {turma.incidentCount}
                      </td>
                      <td>
                        <span
                          className={`chip ${
                            turma.openIncidentCount > 0
                              ? 'chip-erro'
                              : 'chip-sucesso'
                          }`}
                        >
                          {turma.openIncidentCount > 0
                            ? `${turma.openIncidentCount} em aberto`
                            : 'Situação regular'}
                        </span>
                      </td>
                      <td>{turma.shift}</td>
                      <td className="texto-direita">
                        <a
                          className="botao-acao botao-acao-neutro botao-acao-pequeno"
                          href={`#/alunos?turma=${encodeURIComponent(turma.id)}`}
                        >
                          Ver alunos
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </PageContainer>
  );
}
