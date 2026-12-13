import { useAutenticacao } from './features/auth/useAutenticacao.ts';
import { useRota } from './features/navegacao/useRota.ts';
import AppShell from './layout/AppShell.tsx';
import LoginPage from './pages/LoginPage.tsx';
import OccurrencesPage from './pages/OccurrencesPage.tsx';
import NewOccurrencePage from './pages/NewOccurrencePage.tsx';
import OccurrenceDetailPage from './pages/OccurrenceDetailPage.tsx';
import StudentsPage from './pages/StudentsPage.tsx';
import StudentRecordPage from './pages/StudentRecordPage.tsx';
import ClassesPage from './pages/ClassesPage.tsx';
import ReportsPage from './pages/ReportsPage.tsx';

export default function App() {
  const { sessao, aVerificar, entrar, terminarSessao } = useAutenticacao();
  const { pagina, alunoId, ocorrenciaId, parametros } = useRota();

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

  const conteudo = (() => {
    switch (pagina) {
      case 'nova-ocorrencia':
        return <NewOccurrencePage alunoInicial={parametros.get('aluno') ?? undefined} />;
      case 'detalhe-ocorrencia':
        return (
          <OccurrenceDetailPage
            ocorrenciaId={ocorrenciaId}
            perfil={sessao.utilizador.userType}
          />
        );
      case 'alunos':
        return <StudentsPage turmaInicial={parametros.get('turma') ?? undefined} />;
      case 'ficha-aluno':
        return <StudentRecordPage alunoId={alunoId} />;
      case 'turmas':
        return <ClassesPage />;
      case 'relatorios':
        return <ReportsPage />;
      case 'ocorrencias':
      default:
        return <OccurrencesPage />;
    }
  })();

  return (
    <AppShell pagina={pagina} utilizador={sessao.utilizador} aoTerminarSessao={terminarSessao}>
      {conteudo}
    </AppShell>
  );
}
