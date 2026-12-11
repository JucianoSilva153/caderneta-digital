import { useEffect, useRef, useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import { ALUNOS, HISTORICO_ALUNO, MEDIDAS_ALUNO } from '../features/dados/ficticios.ts';

type Props = {
  alunoId?: string;
};

const ABAS = [
  ['all', 'Tudo'],
  ['ocorrencias', 'Ocorrências'],
  ['contactos', 'Contactos'],
  ['reunioes', 'Reuniões'],
] as const;

export default function StudentRecordPage({ alunoId }: Props) {
  const [filtro, setFiltro] = useState<(typeof ABAS)[number][0]>('all');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);

  const aluno = ALUNOS.find((item) => String(item.id) === alunoId);

  useEffect(() => {
    tituloRef.current?.focus();
  }, [alunoId]);

  if (!aluno) {
    return (
      <PageContainer
        etiqueta="M3 · ALUNOS"
        titulo="Aluno não encontrado"
        subtitulo="O processo indicado não existe na listagem de demonstração."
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

  const itens = HISTORICO_ALUNO.filter((item) => filtro === 'all' || item.cat === filtro);
  const iniciais = aluno.nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte.charAt(0))
    .join('');
  const codigo = `ALU-${aluno.turma.replace(/[^0-9A-Za-z]/g, '')}`;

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
        <strong>{aluno.nome.split(' ').slice(0, 2).join(' ')}</strong>
        <span className="migalhas-meta">
          <span className="chip chip-sucesso">Matrícula regular</span>
          <span className="etiqueta-mono">ANO 2026/27</span>
        </span>
      </div>

      {mensagem && (
        <p className="aviso-accoes" role="status">
          {mensagem}
        </p>
      )}

      <section className="cartao identidade-aluno" aria-labelledby="titulo-aluno">
        <div className="identidade-aluno-principal">
          <span className="avatar avatar-grande" aria-hidden="true">
            {iniciais}
          </span>
          <div className="identidade-aluno-texto">
            <div className="identidade-aluno-nome">
              <h1 id="titulo-aluno" ref={tituloRef} tabIndex={-1}>
                {aluno.nome}
              </h1>
              <span className="etiqueta-mono">{codigo}</span>
            </div>
            <p className="identidade-aluno-meta">
              <strong>Turma {aluno.turma}</strong>
              <span aria-hidden="true">·</span>
              <span>Turno da manhã</span>
              <span aria-hidden="true">·</span>
              <span className="mono">N.º {aluno.proc}</span>
            </p>
            <p className="texto-secundario pequeno linha-com-icone">
              <Icone nome="alunos" tamanho={16} />
              Encarregado: <strong>{aluno.enc}</strong> (dados fictícios)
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
          <a className="botao-acao botao-acao-primario" href="#/ocorrencias/nova">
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
              <span className="contador">{HISTORICO_ALUNO.length}</span>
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
              <p>Não existem registos nesta categoria para este aluno.</p>
            </div>
          ) : (
            <ul className="historico">
              {itens.map((item) => (
                <li key={`${item.data}-${item.titulo}`} className="historico-linha">
                  <div className="historico-data">
                    <span className="mono forte">{item.data}</span>
                    <span className="mono pequeno texto-secundario">{item.hora}</span>
                  </div>

                  <span className={`historico-tile tile-${item.tom}`} aria-hidden="true">
                    <Icone nome={item.icone} tamanho={17} />
                  </span>

                  <div className="historico-conteudo">
                    <div className="historico-topo">
                      <div>
                        <p className="historico-titulo">
                          <strong>{item.titulo}</strong>
                          <span className="mono pequeno texto-secundario">{item.ref}</span>
                        </p>
                        <p className="texto-secundario pequeno">{item.texto}</p>
                        <p className="texto-secundario mini">{item.meta}</p>
                      </div>
                      <span className={classeChip(item.estado)}>{item.estado}</span>
                    </div>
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
                <span className="contador">{MEDIDAS_ALUNO.length}</span>
              </div>
              <span className="etiqueta-seccao">Pedagógicas</span>
            </div>

            <ul className="lista-medidas">
              {MEDIDAS_ALUNO.map((medida) => (
                <li key={medida.titulo}>
                  <div className="linha-entre">
                    <strong>{medida.titulo}</strong>
                    <span className={classeChip(medida.estado)}>{medida.estado}</span>
                  </div>
                  <span className="texto-secundario pequeno">{medida.detalhe}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="cartao" aria-labelledby="encarregado-aluno">
            <div className="cartao-cabecalho">
              <h2 id="encarregado-aluno">Encarregado</h2>
              <span className="etiqueta-seccao">Família</span>
            </div>

            <div className="linha-entre">
              <div>
                <strong className="texto-forte">{aluno.enc}</strong>
                <span className="texto-secundario pequeno bloco">
                  Grau de parentesco: <strong>Mãe</strong>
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
                <span className="mono pequeno">{aluno.tel}</span>
              </div>
              <div className="linha-entre">
                <span className="texto-secundario pequeno linha-com-icone">
                  <Icone nome="email" tamanho={15} />
                  E-mail
                </span>
                <span className="pequeno truncar">{aluno.email}</span>
              </div>
            </div>

            <p className="texto-secundario pequeno linha-com-ponto">
              <span className="ponto-estado ponto-amarelo" aria-hidden="true" />2 contactos registados
              neste período letivo
            </p>

            <button
              type="button"
              className="botao-acao botao-acao-secundario largura-total"
              onClick={() => setMensagem('Contacto registado localmente (demonstração).')}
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
