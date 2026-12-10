import { NOMES_PERFIL, type Utilizador } from '../features/auth/authApi.ts';

export type Pagina = 'ocorrencias' | 'turmas' | 'alunos';

type Props = {
  utilizador: Utilizador;
  aoTerminarSessao: () => void;
  pagina: Pagina;
  aoMudarPagina: (pagina: Pagina) => void;
};

const PAGINAS: { id: Pagina; nome: string }[] = [
  { id: 'ocorrencias', nome: 'Ocorrências' },
  { id: 'turmas', nome: 'Turmas' },
  { id: 'alunos', nome: 'Alunos' },
];

function iniciais(nome: string): string {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join('');
}

export default function Navbar({
  utilizador,
  aoTerminarSessao,
  pagina,
  aoMudarPagina,
}: Props) {
  return (
    <header className="barra-aplicacao">
      <div className="barra-marca">
        <span className="barra-marca-titulo">Caderneta Digital</span>
        <span className="barra-marca-subtitulo">ISPTEC</span>
      </div>

      <nav className="navegacao-principal" aria-label="Secções da aplicação">
        {PAGINAS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="navegacao-botao"
            aria-current={pagina === item.id ? 'page' : undefined}
            onClick={() => aoMudarPagina(item.id)}
          >
            {item.nome}
          </button>
        ))}
      </nav>

      <div className="barra-utilizador">
        <span className="avatar" aria-hidden="true">
          {iniciais(utilizador.name)}
        </span>
        <span className="barra-identidade">
          <strong>{utilizador.name}</strong>
          <span>{NOMES_PERFIL[utilizador.userType]}</span>
        </span>
        <button type="button" className="botao-secundario" onClick={aoTerminarSessao}>
          Terminar sessão
        </button>
      </div>
    </header>
  );
}
