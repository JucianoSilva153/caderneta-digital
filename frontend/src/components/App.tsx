import { useAutenticacao } from './features/auth/useAutenticacao.ts';
import { useRota, type Pagina } from './features/navegacao/useRota.ts';
import AppShell from './layout/AppShell.tsx';
import PageContainer from './layout/PageContainer.tsx';
import LoginPage from './pages/LoginPage.tsx';
import OccurrencesPage from './pages/OccurrencesPage.tsx';
import NewOccurrencePage from './pages/NewOccurrencePage.tsx';
import OccurrenceDetailPage from './pages/OccurrenceDetailPage.tsx';
import StudentsPage from './pages/StudentsPage.tsx';
import StudentRecordPage from './pages/StudentRecordPage.tsx';
import AlunoFormPage from './pages/AlunoFormPage.tsx';
import ClassesPage from './pages/ClassesPage.tsx';
import ReportsPage from './pages/ReportsPage.tsx';
import GestaoEscolarPage from './pages/GestaoEscolarPage.tsx';
import UtilizadoresPage from './pages/UtilizadoresPage.tsx';
import type { TipoUtilizador } from './features/auth/authApi.ts';

/** Secções permitidas por perfil, em linha com os decorators do backend. */
const SECOES_POR_PERFIL: Record<TipoUtilizador, Pagina[]> = {
  ADMIN: [
    'ocorrencias',
    'nova-ocorrencia',
    'detalhe-ocorrencia',
    'alunos',
    'novo-aluno',
    'editar-aluno',
    'ficha-aluno',
    'turmas',
    'relatorios',
    'gestao-escolar',
    'utilizadores',
  ],
  COORDINATOR: [
    'ocorrencias',
    'nova-ocorrencia',
    'detalhe-ocorrencia',
    'alunos',
    'novo-aluno',
    'editar-aluno',
    'ficha-aluno',
    'turmas',
    'relatorios',
  ],
  EMPLOYEE: [
    'ocorrencias',
    'nova-ocorrencia',
    'detalhe-ocorrencia',
    'alunos',
    'ficha-aluno',
    'relatorios',
  ],
};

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

  const perfil = sessao.utilizador.userType;
  const permitido = SECOES_POR_PERFIL[perfil].includes(pagina);

  const conteudo = !permitido ? (
    <PageContainer
      etiqueta="M1 · ACESSO"
      titulo="Secção não disponível para o seu perfil"
      subtitulo="O seu perfil não tem acesso a esta área. Contacte a coordenação se precisar de a consultar."
    >
      <p>
        <a className="ligacao-acao" href="#/ocorrencias">
          Voltar ao painel de ocorrências
        </a>
      </p>
    </PageContainer>
  ) : (() => {
    switch (pagina) {
      case 'nova-ocorrencia':
        return (
          <NewOccurrencePage
            alunoInicial={parametros.get('aluno') ?? undefined}
            perfil={perfil}
          />
        );
      case 'detalhe-ocorrencia':
        return <OccurrenceDetailPage ocorrenciaId={ocorrenciaId} perfil={perfil} />;
      case 'alunos':
        return (
          <StudentsPage
            turmaInicial={parametros.get('turma') ?? undefined}
            perfil={perfil}
          />
        );
      case 'novo-aluno':
        return <AlunoFormPage perfil={perfil} />;
      case 'editar-aluno':
        return <AlunoFormPage alunoId={alunoId} perfil={perfil} />;
      case 'ficha-aluno':
        return <StudentRecordPage alunoId={alunoId} perfil={perfil} />;
      case 'turmas':
        return <ClassesPage perfil={perfil} />;
      case 'relatorios':
        return <ReportsPage />;
      case 'gestao-escolar':
        return <GestaoEscolarPage perfil={perfil} />;
      case 'utilizadores':
        return <UtilizadoresPage utilizadorAtualId={sessao.utilizador.id} />;
      case 'ocorrencias':
      default:
        return <OccurrencesPage perfil={perfil} />;
    }
  })();

  return (
    <AppShell pagina={pagina} utilizador={sessao.utilizador} aoTerminarSessao={terminarSessao}>
      {conteudo}
    </AppShell>
  );
}
