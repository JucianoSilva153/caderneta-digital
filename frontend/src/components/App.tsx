import { useState } from 'react';
import { useAutenticacao } from './features/auth/useAutenticacao.ts';
import Navbar, { type Pagina } from './layout/Navbar.tsx';
import ClassesPage from './pages/ClassesPage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import OccurrencesPage from './pages/OccurrencesPage.tsx';
import StudentsPage from './pages/StudentsPage.tsx';

export default function App() {
  const { sessao, aVerificar, entrar, terminarSessao } = useAutenticacao();
  const [pagina, setPagina] = useState<Pagina>('ocorrencias');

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

  const perfil = sessao.utilizador.userType;
  const podeEscrever = perfil !== 'EMPLOYEE';
  const podeCoordenar = perfil === 'ADMIN' || perfil === 'COORDINATOR';

  return (
    <div className="aplicacao">
      <a className="skip-link" href="#conteudo-principal">
        Saltar para o conteúdo
      </a>

      <Navbar
        utilizador={sessao.utilizador}
        aoTerminarSessao={terminarSessao}
        pagina={pagina}
        aoMudarPagina={setPagina}
      />

      {pagina === 'ocorrencias' && (
        <OccurrencesPage token={sessao.token} podeCoordenar={podeCoordenar} />
      )}
      {pagina === 'turmas' && (
        <ClassesPage token={sessao.token} podeEscrever={podeEscrever} />
      )}
      {pagina === 'alunos' && (
        <StudentsPage token={sessao.token} podeEscrever={podeEscrever} />
      )}
    </div>
  );
}
