import { useAutenticacao } from './features/auth/useAutenticacao.ts';
import LoginPage from './pages/LoginPage.tsx';
import OccurrencesPage from './pages/OccurrencesPage.tsx';

export default function App() {
  const { sessao, aVerificar, entrar, terminarSessao } = useAutenticacao();

  if (aVerificar) {
    return (
      <main className="pagina-estado" id="conteudo-principal">
        <p role="status">A verificar a sessão…</p>
      </main>
    );
  }

  if (!sessao) {
    return <LoginPage aoEntrar={entrar} />;
  }

  return <OccurrencesPage utilizador={sessao.utilizador} aoTerminarSessao={terminarSessao} />;
}
