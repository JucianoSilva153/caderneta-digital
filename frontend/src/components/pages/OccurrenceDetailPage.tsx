import { useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import { ALUNOS, OCORRENCIAS, type Gravidade } from '../features/dados/ficticios.ts';

type Props = {
  ocorrenciaId?: string;
};

const MEDIDA_POR_GRAVIDADE: Record<Gravidade, string> = {
  Leve: 'Advertência verbal registada em caderneta digital.',
  Média: 'Advertência registada e trabalho comunitário na biblioteca (2 horas).',
  Grave:
    'Medida disciplinar formal, com audiência obrigatória ao encarregado de educação.',
};

const ETAPAS_PROCEDIMENTO = [
  'Auto lavrado pelo docente',
  'Registo inserido na caderneta digital',
  'Notificação assinada pelo encarregado',
  'Homologação pela direção pedagógica',
];

const CONCLUIDAS_POR_ESTADO = {
  Registada: 1,
  'Em acompanhamento': 2,
  Concluída: 4,
} as const;

function somarDias(data: string, dias: number): string {
  const [dia, mes, ano] = data.split('/').map(Number);
  const resultado = new Date(ano, mes - 1, dia + dias);
  return resultado.toLocaleDateString('pt-PT');
}

export default function OccurrenceDetailPage({ ocorrenciaId }: Props) {
  const [mensagem, setMensagem] = useState<string | null>(null);

  const ocorrencia = OCORRENCIAS.find((item) => String(item.id) === ocorrenciaId);

  if (!ocorrencia) {
    return (
      <PageContainer
        etiqueta="M3 · OCORRÊNCIAS"
        titulo="Ocorrência não encontrada"
        subtitulo="O registo indicado não existe na listagem de demonstração."
      >
        <p>
          <a className="ligacao-acao" href="#/ocorrencias">
            <Icone nome="voltar" tamanho={16} />
            Voltar à lista de ocorrências
          </a>
        </p>
      </PageContainer>
    );
  }

  const aluno = ALUNOS.find((item) => item.id === ocorrencia.alunoId);

  const concluidas = CONCLUIDAS_POR_ESTADO[ocorrencia.estado];
  const iniciais = aluno
    ? aluno.nome
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((parte) => parte.charAt(0))
        .join('')
    : ocorrencia.avatares.join('');

  const registos = [
    {
      data: `${ocorrencia.data} · ${ocorrencia.hora}`,
      titulo: 'Entrada do registo pela coordenação de turno',
      texto: `Ocorrência lavrada no sistema por ${ocorrencia.relatadoPor}, mediante receção do auto assinado.`,
      tom: 'sucesso',
    },
    {
      data: ocorrencia.data,
      titulo: `Classificação atribuída: ${ocorrencia.gravidade}`,
      texto: `Enquadramento disciplinar no ${ocorrencia.regulamento} do Regulamento Interno do ISPTEC.`,
      tom: 'info',
    },
    {
      data: ocorrencia.estado === 'Registada' ? 'Pendente' : ocorrencia.data,
      titulo: 'Notificação ao encarregado de educação',
      texto:
        ocorrencia.estado === 'Registada'
          ? 'A comunicação formal ao encarregado ainda não foi registada; prazo regulamentar de 48 horas.'
          : `${aluno?.enc ?? 'Encarregado de educação'} foi informado(a) da ocorrência e do procedimento em curso.`,
      tom: ocorrencia.estado === 'Registada' ? 'neutro' : 'sucesso',
    },
  ];

  return (
    <PageContainer
      antes={
        <div className="migalhas">
          <a href="#/ocorrencias">
            <Icone nome="voltar" tamanho={16} />
            Voltar às ocorrências
          </a>
          <span aria-hidden="true">/</span>
          <span className="mono pequeno">Ocorrência #{ocorrencia.id}</span>
        </div>
      }
      etiqueta={`OCORRÊNCIA #${ocorrencia.id}`}
      titulo={ocorrencia.titulo}
      subtitulo={`${ocorrencia.data} às ${ocorrencia.hora} · ${ocorrencia.local} · Relatado por ${ocorrencia.relatadoPor}`}
      acoes={
        <div className="acoes-cabecalho">
          <span className={classeChip(ocorrencia.estado)}>{ocorrencia.estado}</span>
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => window.print()}
          >
            <Icone nome="imprimir" tamanho={18} />
            Imprimir ficha
          </button>
          <button
            type="button"
            className="botao-acao botao-acao-primario"
            onClick={() => setMensagem('Aplicação de medida registada localmente (demonstração).')}
          >
            <Icone nome="editar" tamanho={18} />
            Aplicar medida disciplinar
          </button>
        </div>
      }
    >
      {mensagem && (
        <p className="aviso-accoes" role="status">
          {mensagem}
        </p>
      )}

      <div className="grelha-12">
        <div className="col-8 pilha">
          <section className="cartao" aria-labelledby="descricao-factos">
            <div className="cartao-cabecalho">
              <h2 id="descricao-factos">Descrição dos factos e enquadramento</h2>
              <span className="chip chip-neutro">
                Ocorrência disciplinar {ocorrencia.gravidade.toLowerCase()}
              </span>
            </div>

            <p className="texto-corpo">{ocorrencia.descricao}</p>

            <div className="metadados">
              <div>
                <span>Local</span>
                <strong>{ocorrencia.local}</strong>
              </div>
              <div>
                <span>Data e hora</span>
                <strong className="mono">
                  {ocorrencia.data} · {ocorrencia.hora}
                </strong>
              </div>
              <div>
                <span>Gravidade</span>
                <strong className="linha-com-ponto">
                  <span className="ponto-estado ponto-vermelho" aria-hidden="true" />
                  {ocorrencia.gravidade}
                </strong>
              </div>
              <div>
                <span>Regulamento</span>
                <strong className="mono">{ocorrencia.regulamento}</strong>
              </div>
            </div>
          </section>

          <section className="cartao" aria-labelledby="envolvidos">
            <div className="cartao-cabecalho">
              <h2 id="envolvidos">Alunos envolvidos e testemunhas</h2>
              <span className="texto-secundario pequeno">
                1 aluno · {ocorrencia.testemunhas.length} testemunhas
              </span>
            </div>

            {aluno && (
              <div className="aluno-destaque">
                <div className="aluno-destaque-identidade">
                  <span className="avatar" aria-hidden="true">
                    {iniciais}
                  </span>
                  <div>
                    <p>
                      <strong>{aluno.nome}</strong>
                      <span className="mono pequeno">Proc. {aluno.proc}</span>
                      {aluno.estado !== 'Regular' && (
                        <span className="chip chip-erro">{aluno.estado}</span>
                      )}
                    </p>
                    <span className="texto-secundario pequeno">
                      Turma {aluno.turma} ({aluno.curso}) · Turno da manhã
                    </span>
                  </div>
                </div>
                <a className="ligacao-acao" href={`#/alunos/${aluno.id}`}>
                  Abrir ficha do aluno
                  <Icone nome="avancar" tamanho={16} />
                </a>
              </div>
            )}

            <span className="etiqueta-seccao">Testemunhas e corpo técnico</span>
            <ul className="lista-testemunhas">
              {ocorrencia.testemunhas.map((testemunha) => (
                <li key={testemunha.nome}>
                  <Icone nome="pessoa" tamanho={20} />
                  <div>
                    <strong>{testemunha.nome}</strong>
                    <span>{testemunha.papel}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="cartao" aria-labelledby="historico-intervencoes">
            <div className="cartao-cabecalho">
              <h2 id="historico-intervencoes">Linha de acompanhamento / Histórico de intervenções</h2>
              <span className="texto-secundario pequeno">{registos.length} registos cronológicos</span>
            </div>

            <ol className="linha-tempo">
              {registos.map((registo, indice) => (
                <li key={`${registo.titulo}-${indice}`} className="linha-tempo-item">
                  <span className={`linha-tempo-ponto ponto-${registo.tom}`} aria-hidden="true" />
                  <div>
                    <p className="linha-tempo-topo">
                      <span className="mono">{registo.data}</span>
                      <strong>{registo.titulo}</strong>
                    </p>
                    <p className="texto-secundario pequeno">{registo.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="col-4 pilha" aria-label="Medidas, encarregado e procedimento">
          <section className="cartao" aria-labelledby="medidas-prazos">
            <div className="cartao-cabecalho">
              <h2 id="medidas-prazos">Medidas e prazos</h2>
              <span className="etiqueta-mono">1 proposta</span>
            </div>

            <div className="bloco-neutro">
              <div className="bloco-neutro-topo">
                <span className="etiqueta-seccao">Aplicação regulamentar</span>
                <span className={classeChip(ocorrencia.estado)}>{ocorrencia.estado}</span>
              </div>
              <p className="texto-forte">{MEDIDA_POR_GRAVIDADE[ocorrencia.gravidade]}</p>
              <div className="bloco-neutro-rodape">
                <span className="texto-secundario pequeno">Prazo limite:</span>
                <span className="mono pequeno forte">{somarDias(ocorrencia.data, 7)}</span>
              </div>
            </div>

            <button
              type="button"
              className="botao-acao botao-acao-secundario largura-total"
              onClick={() => setMensagem('Medida validada localmente (demonstração).')}
            >
              <Icone nome="verificado" tamanho={16} />
              Validar medida
            </button>
          </section>

          {aluno && (
            <section className="cartao" aria-labelledby="encarregado-detalhe">
              <div className="cartao-cabecalho">
                <h2 id="encarregado-detalhe">Encarregado de educação</h2>
                <span className="etiqueta-seccao">Familiar</span>
              </div>

              <div className="dados-encarregado">
                <div className="linha-entre">
                  <strong>{aluno.enc}</strong>
                  <span className="texto-secundario pequeno">Encarregado(a)</span>
                </div>
                <p>
                  <Icone nome="telefone" tamanho={16} />
                  <span className="mono">{aluno.tel}</span>
                </p>
                <p className="texto-secundario">
                  <Icone nome="email" tamanho={16} />
                  <span className="truncar">{aluno.email}</span>
                </p>
              </div>

              <div
                className={`alerta-contacto${
                  ocorrencia.estado !== 'Registada' ? ' alerta-contacto-info' : ''
                }`}
              >
                <Icone nome="telefone" tamanho={18} />
                <div>
                  <strong>
                    {ocorrencia.estado === 'Registada'
                      ? 'Comunicação pendente'
                      : 'Encarregado notificado'}
                  </strong>
                  <span className="mono pequeno">
                    {ocorrencia.estado === 'Registada'
                      ? 'Dentro do prazo de 48 horas'
                      : `${ocorrencia.data} · contacto registado`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="botao-acao botao-acao-secundario largura-total"
                onClick={() => setMensagem('Novo contacto registado localmente (demonstração).')}
              >
                <Icone nome="telefone" tamanho={18} />
                Registar novo contacto
              </button>
            </section>
          )}

          <section className="cartao" aria-labelledby="resumo-procedimento">
            <div className="cartao-cabecalho">
              <h2 id="resumo-procedimento">Resumo do procedimento</h2>
              <span className="mono pequeno texto-secundario">
                {concluidas} / {ETAPAS_PROCEDIMENTO.length} concluídos
              </span>
            </div>

            <ul className="lista-verificacao">
              {ETAPAS_PROCEDIMENTO.map((etapa, indice) => (
                <li key={etapa} className={indice < concluidas ? 'concluido' : undefined}>
                  <span className="caixa-verificacao" aria-hidden="true">
                    {indice < concluidas && <Icone nome="verificado" tamanho={14} />}
                  </span>
                  <span>{etapa}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </PageContainer>
  );
}
