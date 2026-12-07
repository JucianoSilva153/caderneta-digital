import Navbar from '../layout/Navbar.tsx';
import PageContainer from '../layout/PageContainer.tsx';
import { NOMES_PERFIL, type Utilizador } from '../features/auth/authApi.ts';

type Props = {
  utilizador: Utilizador;
  aoTerminarSessao: () => void;
};

/**
 * Ponto de entrada depois da autenticação.
 * A listagem de ocorrências será ligada à API na Sprint 3; por agora a página
 * confirma a sessão validada pelo servidor e não simula dados.
 */
export default function OccurrencesPage({ utilizador, aoTerminarSessao }: Props) {
  return (
    <div className="aplicacao">
      <a className="skip-link" href="#conteudo-principal">
        Saltar para o conteúdo
      </a>

      <Navbar utilizador={utilizador} aoTerminarSessao={aoTerminarSessao} />

      <PageContainer
        etiqueta="M3 · OCORRÊNCIAS"
        titulo="Ocorrências"
        subtitulo="Acompanhe as ocorrências registadas no turno. Todos os nomes apresentados são fictícios."
      >
        <div className="grelha-painel">
          <section className="cartao" aria-labelledby="estado-api">
            <h2 id="estado-api">Ligação à API</h2>
            <p>
              O início de sessão é validado pelo servidor (NestJS + JWT). A listagem de ocorrências,
              as medidas e as fichas de aluno serão ligadas nas próximas sprints.
            </p>
            <p className="nota-pequena">
              Ecrãs de referência: <code>docs/prototipo/stitch/</code>.
            </p>
          </section>

          <section className="cartao" aria-labelledby="sessao-atual">
            <h2 id="sessao-atual">Sessão atual</h2>
            <dl className="lista-definicoes">
              <div>
                <dt>Nome</dt>
                <dd>{utilizador.name}</dd>
              </div>
              <div>
                <dt>E-mail</dt>
                <dd>{utilizador.email}</dd>
              </div>
              <div>
                <dt>Perfil</dt>
                <dd>{NOMES_PERFIL[utilizador.userType]}</dd>
              </div>
            </dl>
          </section>
        </div>
      </PageContainer>
    </div>
  );
}
