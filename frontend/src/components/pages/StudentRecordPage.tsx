import { useEffect, useMemo, useRef, useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import { obterAluno } from '../features/api/alunosApi.ts';
import { listarOcorrencias } from '../features/api/ocorrenciasApi.ts';
import { listarMedidas } from '../features/api/medidasApi.ts';
import { listarTurmas } from '../features/api/turmasApi.ts';
import {
  NOMES_ESTADO,
  NOMES_GRAVIDADE,
  NOMES_MEDIDA,
  iniciais,
  type Aluno,
  type Medida,
  type Ocorrencia,
  type Turma,
} from '../features/api/tipos.ts';
import { ErroApi } from '../features/auth/authApi.ts';

type Props = {
  alunoId?: string;
};

const ABAS = [
  ['all', 'Tudo'],
  ['ocorrencias', 'Ocorrências'],
] as const;

function formatarData(dataIso: string): string {
  const data = new Date(dataIso);
  return Number.isNaN(data.getTime()) ? '—' : data.toLocaleDateString('pt-PT');
}

function formatarHora(dataIso: string): string {
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return '';
  return data.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
}

function resumir(texto: string, limite = 80): string {
  return texto.length > limite ? `${texto.slice(0, limite).trimEnd()}…` : texto;
}

export default function StudentRecordPage({ alunoId }: Props) {
  const [filtro, setFiltro] = useState<(typeof ABAS)[number][0]>('all');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [medidas, setMedidas] = useState<Medida[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    tituloRef.current?.focus();
  }, [alunoId, carregando]);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      if (!alunoId) {
        setErro('Aluno não encontrado.');
        setCarregando(false);
        return;
      }

      setCarregando(true);
      setErro(null);

      try {
        const dados = await obterAluno(alunoId);
        if (!ativo) return;
        setAluno(dados);
      } catch (falha) {
        if (!ativo) return;
        setAluno(null);
        setErro(
          falha instanceof ErroApi && falha.estado === 404
            ? 'Aluno não encontrado.'
            : falha instanceof ErroApi
              ? falha.message
              : 'Não foi possível carregar a ficha do aluno.',
        );
        setCarregando(false);
        return;
      }

      const [turmasOuErro, ocorrenciasOuErro, medidasOuErro] =
        await Promise.allSettled([
          listarTurmas(),
          listarOcorrencias({ studentId: alunoId }),
          listarMedidas({ studentId: alunoId, limit: 100 }),
        ]);

      if (!ativo) return;

      if (turmasOuErro.status === 'fulfilled') setTurmas(turmasOuErro.value.data);
      if (ocorrenciasOuErro.status === 'fulfilled') setOcorrencias(ocorrenciasOuErro.value);
      if (medidasOuErro.status === 'fulfilled') setMedidas(medidasOuErro.value.data);

      setCarregando(false);
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [alunoId]);

  const turma = useMemo(
    () => turmas.find((item) => item.id === aluno?.classId),
    [turmas, aluno],
  );

  const itens = useMemo(
    () => (filtro === 'ocorrencias' ? ocorrencias : ocorrencias),
    [ocorrencias, filtro],
  );

  if (carregando) {
    return (
      <PageContainer etiqueta="M3 · ALUNOS" titulo="A carregar ficha do aluno…">
        <p role="status" className="texto-secundario">
          A obter os dados da API…
        </p>
      </PageContainer>
    );
  }

  if (!aluno) {
    return (
      <PageContainer
        etiqueta="M3 · ALUNOS"
        titulo="Aluno não encontrado"
        subtitulo={erro ?? 'O processo indicado não existe.'}
      >
        <p>
          <a className="ligacao-acao" href="#/alunos">
            <Icone nome="voltar" tamanho={16} />
            Voltar à lista de alunos
          </a>
        </p>
      </PageContainer>
    );
  }

  const encarregado = aluno.parents?.[0];
  const emAcompanhamento = ocorrencias.some((item) => item.status === 'PENDING');
  const estadoAluno = emAcompanhamento ? 'Em acompanhamento' : 'Regular';
  const codigo = `ALU-${(turma?.name ?? 'SEM-TURMA').replace(/[^0-9A-Za-z]/g, '')}`;

  return (
    <main className="conteudo-principal" id="conteudo" aria-labelledby="titulo-aluno">
      <div className="migalhas">
        <a href="#/alunos">
          <Icone nome="voltar" tamanho={16} />
          Voltar à lista de alunos
        </a>
        <span aria-hidden="true">/</span>
        <span>Alunos</span>
        <span aria-hidden="true">/</span>
        <strong>{aluno.name.split(' ').slice(0, 2).join(' ')}</strong>
        <span className="migalhas-meta">
          <span className={classeChip(estadoAluno)}>{estadoAluno}</span>
          <span className="etiqueta-mono">{turma?.academicYear ?? 'ANO LETIVO'}</span>
        </span>
      </div>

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

      <section className="cartao identidade-aluno" aria-labelledby="titulo-aluno">
        <div className="identidade-aluno-principal">
          <span className="avatar avatar-grande" aria-hidden="true">
            {iniciais(aluno.name)}
          </span>
          <div className="identidade-aluno-texto">
            <div className="identidade-aluno-nome">
              <h1 id="titulo-aluno" ref={tituloRef} tabIndex={-1}>
                {aluno.name}
              </h1>
              <span className="etiqueta-mono">{codigo}</span>
            </div>
            <p className="identidade-aluno-meta">
              <strong>{turma ? `Turma ${turma.name}` : 'Sem turma atribuída'}</strong>
              <span aria-hidden="true">·</span>
              <span>{turma?.shift.name ?? 'Turno não disponível'}</span>
              <span aria-hidden="true">·</span>
              <span className="mono">N.º {aluno.processNumber}</span>
            </p>
            <p className="texto-secundario pequeno linha-com-icone">
              <Icone nome="calendario" tamanho={16} />
              Data de nascimento: <strong>{formatarData(aluno.birthDate)}</strong>
            </p>
          </div>
        </div>

        <div className="acoes-cabecalho identidade-aluno-acoes">
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => window.print()}
          >
            <Icone nome="imprimir" tamanho={18} />
            Imprimir histórico
          </button>
          <a
            className="botao-acao botao-acao-primario"
            href={`#/ocorrencias/nova?aluno=${encodeURIComponent(aluno.id)}`}
          >
            <Icone nome="add" tamanho={18} />
            Registar ocorrência
          </a>
        </div>
      </section>

      <div className="grelha-12">
        <section className="col-8 cartao" aria-labelledby="historico-aluno">
          <div className="cartao-cabecalho">
            <div className="linha-com-icone">
              <h2 id="historico-aluno">Histórico</h2>
              <span className="contador">{ocorrencias.length}</span>
            </div>

            <div className="segmentado" role="group" aria-label="Filtrar histórico">
              {ABAS.map(([valor, rotulo]) => (
                <button
                  key={valor}
                  type="button"
                  aria-pressed={filtro === valor}
                  onClick={() => setFiltro(valor)}
                >
                  {rotulo}
                </button>
              ))}
            </div>
          </div>

          {itens.length === 0 ? (
            <div className="estado-vazio compacto">
              <Icone nome="pesquisar" tamanho={26} />
              <p>Este aluno ainda não tem ocorrências registadas.</p>
            </div>
          ) : (
            <ul className="historico">
              {itens.map((ocorrencia) => (
                <li key={ocorrencia.id} className="historico-linha">
                  <div className="historico-data">
                    <span className="mono forte">{formatarData(ocorrencia.date)}</span>
                    <span className="mono pequeno texto-secundario">
                      {formatarHora(ocorrencia.date)}
                    </span>
                  </div>

                  <span className="historico-tile tile-destaque" aria-hidden="true">
                    <Icone nome="forum" tamanho={17} />
                  </span>

                  <div className="historico-conteudo">
                    <div className="historico-topo">
                      <div>
                        <p className="historico-titulo">
                          <strong>{resumir(ocorrencia.description)}</strong>
                          <span className="mono pequeno texto-secundario">
                            #{ocorrencia.id.slice(0, 8)}
                          </span>
                        </p>
                        <p className="texto-secundario pequeno">{ocorrencia.description}</p>
                        <p className="texto-secundario mini">
                          {ocorrencia.local} · Gravidade{' '}
                          {NOMES_GRAVIDADE[ocorrencia.severity]} ·{' '}
                          {ocorrencia.registeredByUser.name}
                        </p>
                      </div>
                      <span className={classeChip(NOMES_ESTADO[ocorrencia.status])}>
                        {NOMES_ESTADO[ocorrencia.status]}
                      </span>
                    </div>
                    <p className="texto-secundario pequeno">
                      <a
                        className="ligacao-acao"
                        href={`#/ocorrencias/${encodeURIComponent(ocorrencia.id)}`}
                      >
                        Abrir ocorrência
                        <Icone nome="abrir" tamanho={14} />
                      </a>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="col-4 pilha" aria-label="Medidas e encarregado de educação">
          <section className="cartao" aria-labelledby="medidas-aluno">
            <div className="cartao-cabecalho">
              <div className="linha-com-icone">
                <h2 id="medidas-aluno">Medidas</h2>
                <span className="contador">{medidas.length}</span>
              </div>
              <span className="etiqueta-seccao">Pedagógicas</span>
            </div>

            {medidas.length === 0 ? (
              <div className="estado-vazio compacto">
                <p>Este aluno ainda não tem medidas registadas.</p>
              </div>
            ) : (
              <ul className="pilha">
                {medidas.map((medida) => (
                  <li key={medida.id} className="pilha">
                    <div className="linha-entre">
                      <strong>{medida.description}</strong>
                      <span className={classeChip(NOMES_MEDIDA[medida.state])}>
                        {NOMES_MEDIDA[medida.state]}
                      </span>
                    </div>
                    <span className="texto-secundario pequeno">
                      {resumir(medida.incidentStudent.incident.description, 60)}
                    </span>
                    <span className="texto-secundario pequeno">
                      {medida.dueDate
                        ? `Prazo: ${formatarData(medida.dueDate)}`
                        : 'Sem prazo definido'}
                    </span>
                    {medida.isOverdue && (
                      <span className="texto-erro pequeno">Medida em atraso</span>
                    )}
                    {medida.observation && (
                      <p className="texto-secundario pequeno">{medida.observation}</p>
                    )}
                    <a
                      className="ligacao-acao"
                      href={`#/ocorrencias/${encodeURIComponent(medida.incidentStudent.incident.id)}`}
                    >
                      Abrir ocorrência
                      <Icone nome="abrir" tamanho={14} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="cartao" aria-labelledby="encarregado-aluno">
            <div className="cartao-cabecalho">
              <h2 id="encarregado-aluno">Encarregado</h2>
              <span className="etiqueta-seccao">Família</span>
            </div>

            {encarregado ? (
              <>
                <div className="linha-entre">
                  <div>
                    <strong className="texto-forte">{encarregado.name}</strong>
                    <span className="texto-secundario pequeno bloco">
                      Grau de parentesco: <strong>{encarregado.relationship}</strong>
                    </span>
                  </div>
                  <span className="avatar avatar-pequeno" aria-hidden="true">
                    <Icone nome="pessoa" tamanho={18} />
                  </span>
                </div>

                <div className="bloco-contacto">
                  <div className="linha-entre">
                    <span className="texto-secundario pequeno linha-com-icone">
                      <Icone nome="telefone" tamanho={15} />
                      Telefone
                    </span>
                    <span className="mono pequeno">{encarregado.phone}</span>
                  </div>
                </div>
              </>
            ) : (
              <p className="texto-secundario pequeno">
                Sem encarregado de educação registado para este aluno.
              </p>
            )}

            <button
              type="button"
              className="botao-acao botao-acao-secundario largura-total"
              onClick={() =>
                setMensagem('O registo de contactos será ligado quando o módulo existir na API.')
              }
            >
              <Icone nome="telefone" tamanho={18} />
              Registar contacto
            </button>
          </section>
        </aside>
      </div>
    </main>
  );
}
