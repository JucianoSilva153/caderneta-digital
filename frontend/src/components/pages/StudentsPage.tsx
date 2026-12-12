import { useEffect, useMemo, useState } from 'react';
import PageContainer from '../layout/PageContainer.tsx';
import Icone from '../ui/Icone.tsx';
import { classeChip } from '../ui/estado.ts';
import { ALUNOS, TURMAS } from '../features/dados/ficticios.ts';

type Props = {
  turmaInicial?: string;
};

export default function StudentsPage({ turmaInicial }: Props) {
  const [pesquisa, setPesquisa] = useState('');
  const [turma, setTurma] = useState(turmaInicial ?? '');
  const [estado, setEstado] = useState('');
  const [turno, setTurno] = useState('manhã');
  const [mensagem, setMensagem] = useState<string | null>(null);

  useEffect(() => {
    setTurma(turmaInicial ?? '');
  }, [turmaInicial]);

  const lista = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    return ALUNOS.filter((aluno) => {
      const correspondeAoTermo =
        !termo ||
        `${aluno.nome} ${aluno.proc} ${aluno.turma} ${aluno.curso}`.toLowerCase().includes(termo);

      return (
        correspondeAoTermo &&
        (!turma || aluno.turma === turma) &&
        (!estado || aluno.estado === estado) &&
        turno === 'manhã'
      );
    });
  }, [pesquisa, turma, estado, turno]);

  function limparFiltros() {
    setPesquisa('');
    setTurma('');
    setEstado('');
    setTurno('manhã');
  }

  return (
    <PageContainer
      etiqueta="M3 · ALUNOS"
      titulo="Alunos"
      subtitulo="Registo de alunos matriculados no turno da manhã e acompanhamento disciplinar. Todos os dados apresentados são fictícios."
      acoes={
        <div className="acoes-cabecalho">
          <span className="chip chip-neutro">Total: 148 alunos</span>
          <span className="chip chip-erro">3 com ocorrências ativas</span>
          <button
            type="button"
            className="botao-acao botao-acao-secundario"
            onClick={() => setMensagem('Exportação da listagem será ligada à API na próxima sprint.')}
          >
            <Icone nome="descarregar" tamanho={18} />
            Exportar listagem
          </button>
        </div>
      }
    >
      {mensagem && (
        <p className="aviso-accoes" role="status">
          {mensagem}
        </p>
      )}

      <section className="cartao cartao-filtros" aria-label="Pesquisa e filtros de alunos">
        <div className="campo-pesquisa">
          <Icone nome="pesquisar" tamanho={18} />
          <label className="sr-only" htmlFor="pesquisa-alunos">
            Pesquisar alunos
          </label>
          <input
            id="pesquisa-alunos"
            type="search"
            placeholder="Filtrar por nome, n.º de processo ou turma..."
            value={pesquisa}
            onChange={(evento) => setPesquisa(evento.target.value)}
          />
        </div>

        <div className="filtro-campo">
          <label htmlFor="alunos-turma">Turma</label>
          <select id="alunos-turma" value={turma} onChange={(evento) => setTurma(evento.target.value)}>
            <option value="">Todas as turmas</option>
            {TURMAS.map((item) => (
              <option key={item.id} value={item.nome}>
                {item.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="alunos-estado">Estado</label>
          <select id="alunos-estado" value={estado} onChange={(evento) => setEstado(evento.target.value)}>
            <option value="">Todos</option>
            <option value="Regular">Regular</option>
            <option value="Em acompanhamento">Em acompanhamento</option>
            <option value="Advertência">Advertência</option>
            <option value="Medida em atraso">Medida em atraso</option>
          </select>
        </div>

        <div className="filtro-campo">
          <label htmlFor="alunos-turno">Turno</label>
          <select id="alunos-turno" value={turno} onChange={(evento) => setTurno(evento.target.value)}>
            <option value="manhã">Turno da manhã</option>
            <option value="tarde">Turno da tarde</option>
          </select>
        </div>

        <button type="button" className="botao-texto" onClick={limparFiltros}>
          <Icone nome="fechar" tamanho={16} />
          Limpar filtros
        </button>
      </section>

      <section className="cartao cartao-tabela" aria-labelledby="tabela-alunos">
        <div className="cartao-cabecalho cartao-cabecalho-padded">
          <h2 id="tabela-alunos" className="texto-secundario pequeno forte">
            {lista.length} {lista.length === 1 ? 'aluno apresentado' : 'alunos apresentados'}
          </h2>
          <span className="texto-secundario pequeno">
            Ordenar por: <strong>Nome (A-Z)</strong>
          </span>
        </div>

        <div className="tabela-wrap">
          <table className="tabela tabela-alunos">
            <caption className="sr-only">Lista de alunos do turno da manhã</caption>
            <thead>
              <tr>
                <th scope="col">Aluno / processo</th>
                <th scope="col">Turma e curso</th>
                <th scope="col">Encarregado de educação</th>
                <th scope="col">Estado disciplinar</th>
                <th scope="col">Última ocorrência</th>
                <th scope="col" className="texto-direita">
                  Ação
                </th>
              </tr>
            </thead>
            <tbody>
              {lista.map((aluno) => (
                <tr key={aluno.id}>
                  <td>
                    <div className="celula-identidade">
                      <span className="avatar avatar-pequeno" aria-hidden="true">
                        {aluno.nome
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((parte) => parte.charAt(0))
                          .join('')}
                      </span>
                      <div>
                        <strong>{aluno.nome}</strong>
                        <span className="mono pequeno texto-secundario">Proc. {aluno.proc}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong>{aluno.turma}</strong>
                    <span className="texto-secundario pequeno bloco">{aluno.curso}</span>
                  </td>
                  <td>
                    <span>{aluno.enc}</span>
                    <span className="mono pequeno texto-secundario bloco">{aluno.tel}</span>
                  </td>
                  <td>
                    <span className={classeChip(aluno.estado)}>{aluno.estado}</span>
                  </td>
                  <td>
                    {aluno.ultima ? (
                      <span className="mono pequeno">{aluno.ultima}</span>
                    ) : (
                      <span className="texto-secundario pequeno">Nenhuma registada</span>
                    )}
                  </td>
                  <td className="texto-direita">
                    <a className="ligacao-acao" href={`#/alunos/${aluno.id}`}>
                      Abrir ficha
                      <Icone nome="avancar" tamanho={16} />
                    </a>
                  </td>
                </tr>
              ))}

              {lista.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="estado-vazio compacto">
                      <Icone nome="pesquisar" tamanho={26} />
                      <p>Nenhum aluno corresponde aos filtros aplicados.</p>
                      <button type="button" className="botao-acao botao-acao-secundario" onClick={limparFiltros}>
                        Restaurar listagem
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="tabela-rodape">
          <span className="texto-secundario pequeno">
            {lista.length > 0 ? (
              <>
                A mostrar <span className="mono">1</span> a <span className="mono">{lista.length}</span> de{' '}
                <span className="mono">148</span> alunos
              </>
            ) : (
              'Nenhum aluno apresentado'
            )}
          </span>
          <span className="mono pequeno texto-secundario">ISPTEC · CT-MANHÃ</span>
        </div>
      </section>
    </PageContainer>
  );
}
