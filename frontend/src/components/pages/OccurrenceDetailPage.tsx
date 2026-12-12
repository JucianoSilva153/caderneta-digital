import { useEffect, useMemo, useState, type FormEvent } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import { cancelarOcorrencia, obterOcorrencia } from '../features/api/ocorrenciasApi.ts';
import { listarTurmas } from '../features/api/turmasApi.ts';
import {
  NOMES_ESTADO,
  NOMES_GRAVIDADE,
  NOMES_LIGACAO,
  NOMES_PAPEL,
  iniciais,
  type Ocorrencia,
  type Turma,
} from '../features/api/tipos.ts';
import { ErroApi, type TipoUtilizador } from '../features/auth/authApi.ts';

type Props = {
  ocorrenciaId?: string;
  perfil?: TipoUtilizador;
};

function formatarDataHora(dataIso: string): string {
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return '—';
  return `${data.toLocaleDateString('pt-PT')} · ${data.toLocaleTimeString('pt-PT', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export default function OccurrenceDetailPage({ ocorrenciaId, perfil }: Props) {
  const [ocorrencia, setOcorrencia] = useState<Ocorrencia | null>(null);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [motivo, setMotivo] = useState('');
  const [mostrarAnulacao, setMostrarAnulacao] = useState(false);
  const [aAnular, setAAnular] = useState(false);
  const [erroAnulacao, setErroAnulacao] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      if (!ocorrenciaId) {
        setErro('Ocorrência não encontrada.');
        setCarregando(false);
        return;
      }

      setCarregando(true);
      setErro(null);

      try {
        const [dados, listaTurmas] = await Promise.all([
          obterOcorrencia(ocorrenciaId),
          listarTurmas(),
        ]);

        if (!ativo) return;
        setOcorrencia(dados);
        setTurmas(listaTurmas.data);
      } catch (falha) {
        if (!ativo) return;
        setOcorrencia(null);
        setErro(
          falha instanceof ErroApi && falha.estado === 404
            ? 'Ocorrência não encontrada.'
            : falha instanceof ErroApi
              ? falha.message
              : 'Não foi possível carregar a ocorrência.',
        );
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [ocorrenciaId]);

  const nomesTurmas = useMemo(() => {
    const mapa = new Map<string, string>();
    turmas.forEach((item) => mapa.set(item.id, item.name));
    return mapa;
  }, [turmas]);

  const podeAnular =
    !ocorrencia?.canceled && (perfil === 'ADMIN' || perfil === 'COORDINATOR');

  async function anular(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!ocorrenciaId) return;

    if (!motivo.trim()) {
      setErroAnulacao('Indique o motivo da anulação.');
      return;
    }

    setAAnular(true);
    setErroAnulacao(null);

    try {
      const atualizada = await cancelarOcorrencia(ocorrenciaId, motivo.trim());
      setOcorrencia(atualizada);
      setMotivo('');
      setMostrarAnulacao(false);
      setMensagem('Ocorrência anulada com o motivo registado.');
    } catch (falha) {
      setErroAnulacao(
        falha instanceof ErroApi
          ? falha.message
          : 'Não foi possível anular a ocorrência.',
      );
    } finally {
      setAAnular(false);
    }
  }

  if (carregando) {
    return (
      <PageContainer etiqueta="M3 · OCORRÊNCIAS" titulo="A carregar ocorrência…">
        <p role="status" className="texto-secundario">
          A obter o registo da API…
        </p>
      </PageContainer>
    );
  }

  if (!ocorrencia) {
    return (
      <PageContainer
        etiqueta="M3 · OCORRÊNCIAS"
        titulo="Ocorrência não encontrada"
        subtitulo={erro ?? 'O registo indicado não existe.'}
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

  const estado = NOMES_ESTADO[ocorrencia.status];
  const totalAlunos = ocorrencia.incidentStudents.length;

  return (
    <PageContainer
      antes={
        <div className="migalhas">
          <a href="#/ocorrencias">
            <Icone nome="voltar" tamanho={16} />
            Voltar às ocorrências
          </a>
          <span aria-hidden="true">/</span>
          <span className="mono pequeno">Ocorrência #{ocorrencia.id.slice(0, 8)}</span>
        </div>
      }
      etiqueta={`OCORRÊNCIA #${ocorrencia.id.slice(0, 8)}`}
      titulo={`Ocorrência em ${ocorrencia.local}`}
      subtitulo={`${formatarDataHora(ocorrencia.date)} · Relatado por ${ocorrencia.registeredByUser.name}`}
      acoes={
        <div className="acoes-cabecalho">
          <span className={classeChip(estado)}>{estado}</span>
          {podeAnular && (
            <button
              type="button"
              className="botao-acao botao-acao-secundario"
              onClick={() => setMostrarAnulacao((valor) => !valor)}
            >
              <Icone nome="aviso" tamanho={18} />
              Anular ocorrência
            </button>
          )}
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => window.print()}
          >
            <Icone nome="imprimir" tamanho={18} />
            Imprimir ficha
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
              <h2 id="descricao-factos">Descrição dos factos</h2>
              <span className="chip chip-neutro">
                Gravidade {NOMES_GRAVIDADE[ocorrencia.severity].toLowerCase()}
              </span>
            </div>

            <p className="texto-corpo">{ocorrencia.description}</p>

            <div className="metadados">
              <div>
                <span>Local</span>
                <strong>{ocorrencia.local}</strong>
              </div>
              <div>
                <span>Data e hora</span>
                <strong className="mono">{formatarDataHora(ocorrencia.date)}</strong>
              </div>
              <div>
                <span>Gravidade</span>
                <strong className="linha-com-ponto">
                  <span className="ponto-estado ponto-vermelho" aria-hidden="true" />
                  {NOMES_GRAVIDADE[ocorrencia.severity]}
                </strong>
              </div>
              <div>
                <span>Registado por</span>
                <strong>{ocorrencia.registeredByUser.name}</strong>
              </div>
            </div>

            {ocorrencia.canceled && (
              <div className="nota-regulamentar">
                <Icone nome="aviso" tamanho={18} />
                <p>
                  Ocorrência cancelada
                  {ocorrencia.canceledReason ? `: ${ocorrencia.canceledReason}` : '.'}
                </p>
              </div>
            )}
          </section>

          <section className="cartao" aria-labelledby="envolvidos">
            <div className="cartao-cabecalho">
              <h2 id="envolvidos">Alunos envolvidos e testemunhas</h2>
              <span className="texto-secundario pequeno">
                {totalAlunos} {totalAlunos === 1 ? 'aluno' : 'alunos'} ·{' '}
                {ocorrencia.witnesses.length}{' '}
                {ocorrencia.witnesses.length === 1 ? 'testemunha' : 'testemunhas'}
              </span>
            </div>

            {totalAlunos === 0 ? (
              <div className="estado-vazio compacto">
                <p>Esta ocorrência ainda não tem alunos associados.</p>
              </div>
            ) : (
              <ul className="lista-testemunhas">
                {ocorrencia.incidentStudents.map((item) => (
                  <li key={item.id}>
                    <span className="avatar avatar-pequeno" aria-hidden="true">
                      {iniciais(item.student.name)}
                    </span>
                    <div>
                      <strong>{item.student.name}</strong>
                      <span>
                        {NOMES_PAPEL[item.role]} · Proc. {item.student.processNumber} ·{' '}
                        {nomesTurmas.get(item.classId) ?? 'Turma não identificada'}
                      </span>
                    </div>
                    <a
                      className="ligacao-acao"
                      href={`#/alunos/${encodeURIComponent(item.student.id)}`}
                    >
                      Abrir ficha
                      <Icone nome="avancar" tamanho={16} />
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <span className="etiqueta-seccao">Testemunhas e corpo técnico</span>
            {ocorrencia.witnesses.length === 0 ? (
              <p className="texto-secundario pequeno">Sem testemunhas registadas.</p>
            ) : (
              <ul className="lista-testemunhas">
                {ocorrencia.witnesses.map((testemunha) => (
                  <li key={testemunha.id}>
                    <Icone nome="pessoa" tamanho={20} />
                    <div>
                      <strong>{testemunha.name}</strong>
                      <span>{NOMES_LIGACAO[testemunha.bond]}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="cartao" aria-labelledby="historico-intervencoes">
            <div className="cartao-cabecalho">
              <h2 id="historico-intervencoes">Linha de acompanhamento</h2>
              <span className="texto-secundario pequeno">Registos do sistema</span>
            </div>

            <ol className="linha-tempo">
              <li className="linha-tempo-item">
                <span className="linha-tempo-ponto ponto-sucesso" aria-hidden="true" />
                <div>
                  <p className="linha-tempo-topo">
                    <span className="mono">{formatarDataHora(ocorrencia.date)}</span>
                    <strong>Registo criado na caderneta digital</strong>
                  </p>
                  <p className="texto-secundario pequeno">
                    Ocorrência lavrada por {ocorrencia.registeredByUser.name}, no local{' '}
                    {ocorrencia.local}.
                  </p>
                </div>
              </li>

              {totalAlunos > 0 && (
                <li className="linha-tempo-item">
                  <span className="linha-tempo-ponto ponto-info" aria-hidden="true" />
                  <div>
                    <p className="linha-tempo-topo">
                      <span className="mono">{formatarDataHora(ocorrencia.date)}</span>
                      <strong>Alunos associados ao processo</strong>
                    </p>
                    <p className="texto-secundario pequeno">
                      {ocorrencia.incidentStudents
                        .map((item) => item.student.name)
                        .join(', ')}
                      .
                    </p>
                  </div>
                </li>
              )}

              <li className="linha-tempo-item">
                <span className="linha-tempo-ponto ponto-neutro" aria-hidden="true" />
                <div>
                  <p className="linha-tempo-topo">
                    <span className="mono">Estado atual</span>
                    <strong>{estado}</strong>
                  </p>
                  <p className="texto-secundario pequeno">
                    Situação do registo na base de dados da escola.
                  </p>
                </div>
              </li>
            </ol>
          </section>
        </div>

        <aside className="col-4 pilha" aria-label="Medidas e resumo">
          {podeAnular && mostrarAnulacao && (
            <section className="cartao" aria-labelledby="anular-ocorrencia">
              <div className="cartao-cabecalho">
                <h2 id="anular-ocorrencia">Anular ocorrência</h2>
                <span className="etiqueta-mono">ADMIN/COORD</span>
              </div>

              <form onSubmit={anular}>
                <div className="campo-app">
                  <label htmlFor="motivo-anulacao">Motivo da anulação</label>
                  <textarea
                    id="motivo-anulacao"
                    rows={3}
                    maxLength={500}
                    value={motivo}
                    onChange={(evento) => setMotivo(evento.target.value)}
                    placeholder="Explique porque este registo está a ser anulado."
                    required
                  />
                </div>

                {erroAnulacao && (
                  <p className="aviso-accoes" role="alert">
                    {erroAnulacao}
                  </p>
                )}

                <div className="formulario-acoes">
                  <button
                    type="submit"
                    className="botao-acao botao-acao-primario"
                    disabled={aAnular}
                  >
                    {aAnular ? 'A anular…' : 'Confirmar anulação'}
                  </button>
                  <button
                    type="button"
                    className="botao-texto"
                    onClick={() => {
                      setMostrarAnulacao(false);
                      setErroAnulacao(null);
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </section>
          )}

          <section className="cartao" aria-labelledby="medidas-prazos">
            <div className="cartao-cabecalho">
              <h2 id="medidas-prazos">Medidas disciplinares</h2>
              <span className="etiqueta-mono">Em breve</span>
            </div>

            <div className="estado-vazio compacto">
              <p>
                A API de medidas já existe; a interface deste ecrã será ligada na
                próxima ronda.
              </p>
            </div>
          </section>

          <section className="cartao" aria-labelledby="resumo-procedimento">
            <div className="cartao-cabecalho">
              <h2 id="resumo-procedimento">Resumo do registo</h2>
            </div>

            <dl className="lista-resumo lista-resumo-vertical">
              <div>
                <dt>Estado</dt>
                <dd>
                  <span className={classeChip(estado)}>{estado}</span>
                </dd>
              </div>
              <div>
                <dt>Gravidade</dt>
                <dd>{NOMES_GRAVIDADE[ocorrencia.severity]}</dd>
              </div>
              <div>
                <dt>Alunos associados</dt>
                <dd className="mono forte">{totalAlunos}</dd>
              </div>
              <div>
                <dt>Testemunhas</dt>
                <dd className="mono forte">{ocorrencia.witnesses.length}</dd>
              </div>
              <div>
                <dt>Identificador</dt>
                <dd className="mono pequeno">{ocorrencia.id}</dd>
              </div>
            </dl>

            <button
              type="button"
              className="botao-acao botao-acao-secundario largura-total"
              onClick={() =>
                setMensagem(
                  'A interface de medidas será ligada na próxima ronda.',
                )
              }
            >
              <Icone nome="aviso" tamanho={16} />
              Consultar medidas
            </button>
          </section>
        </aside>
      </div>
    </PageContainer>
  );
}
