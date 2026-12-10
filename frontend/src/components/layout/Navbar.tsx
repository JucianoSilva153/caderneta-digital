import { NOMES_PERFIL, type Utilizador } from '../features/auth/authApi.ts';

type Props = {
  utilizador: Utilizador;
  aoTerminarSessao: () => void;
};

function iniciais(nome: string): string {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join('');
}

export default function Navbar({ utilizador, aoTerminarSessao }: Props) {
  return (
    <header className="barra-aplicacao">
      <div className="barra-marca">
        <span className="barra-marca-titulo">Caderneta Digital</span>
        <span className="barra-marca-subtitulo">ISPTEC</span>
      </div>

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
