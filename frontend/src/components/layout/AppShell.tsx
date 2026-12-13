import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { NOMES_PERFIL, type TipoUtilizador, type Utilizador } from '../features/auth/authApi.ts';
import type { Pagina } from '../features/navegacao/useRota.ts';
import Icone, { type NomeIcone } from '../ui/Icone.tsx';

type Props = {
  pagina: Pagina;
  utilizador: Utilizador;
  aoTerminarSessao: () => void;
  children: ReactNode;
};

type Seccao = 'ocorrencias' | 'alunos' | 'turmas' | 'relatorios' | 'gestao';

type ItemNavegacao = {
  seccao: Seccao;
  rotulo: string;
  href: string;
  icone: NomeIcone;
  grupo: 'principal' | 'gestao';
};

const NAVEGACAO: ItemNavegacao[] = [
  {
    seccao: 'ocorrencias',
    rotulo: 'Ocorrências',
    href: '#/ocorrencias',
    icone: 'ocorrencias',
    grupo: 'principal',
  },
  { seccao: 'alunos', rotulo: 'Alunos', href: '#/alunos', icone: 'alunos', grupo: 'principal' },
  { seccao: 'turmas', rotulo: 'Turmas', href: '#/turmas', icone: 'turmas', grupo: 'principal' },
  {
    seccao: 'relatorios',
    rotulo: 'Relatórios',
    href: '#/relatorios',
    icone: 'relatorios',
    grupo: 'gestao',
  },
  {
    seccao: 'gestao',
    rotulo: 'Gestão escolar',
    href: '#/gestao-escolar',
    icone: 'gestao',
    grupo: 'gestao',
  },
];

/**
 * Cada perfil só vê as secções a que a API dá acesso direto. A exceção é
 * «Ocorrências» para o perfil EMPLOYEE: a página mostra um aviso porque a
 * listagem está reservada a ADMIN/COORDINATOR (ver `OccurrencesPage`).
 */
const SECOES_POR_PERFIL: Record<TipoUtilizador, Seccao[]> = {
  ADMIN: ['ocorrencias', 'alunos', 'turmas', 'relatorios', 'gestao'],
  COORDINATOR: ['ocorrencias', 'alunos', 'turmas', 'relatorios'],
  EMPLOYEE: ['ocorrencias', 'alunos', 'relatorios'],
};

function iniciais(nome: string): string {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join('');
}

function seccaoAtiva(pagina: Pagina): Seccao {
  if (pagina === 'nova-ocorrencia' || pagina === 'detalhe-ocorrencia' || pagina === 'ocorrencias') {
    return 'ocorrencias';
  }
  if (
    pagina === 'alunos' ||
    pagina === 'ficha-aluno' ||
    pagina === 'novo-aluno' ||
    pagina === 'editar-aluno'
  ) {
    return 'alunos';
  }
  if (pagina === 'gestao-escolar') return 'gestao';
  return pagina;
}

export default function AppShell({ pagina, utilizador, aoTerminarSessao, children }: Props) {
  const [menuAberto, setMenuAberto] = useState(false);
  const menuBotaoRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const ativa = seccaoAtiva(pagina);
  const permitidas = SECOES_POR_PERFIL[utilizador.userType];
  const itens = NAVEGACAO.filter((item) => permitidas.includes(item.seccao));
  const principal = itens.filter((item) => item.grupo === 'principal');
  const gestao = itens.filter((item) => item.grupo === 'gestao');
  const atalhos = itens.slice(0, 3);
  const hoje = new Date().toLocaleDateString('pt-PT');

  const fecharMenu = useCallback((devolverFoco = false) => {
    setMenuAberto(false);
    if (devolverFoco) {
      requestAnimationFrame(() => menuBotaoRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    setMenuAberto(false);
  }, [pagina]);

  useEffect(() => {
    if (!menuAberto) return;

    sidebarRef.current?.querySelector<HTMLElement>('a, button')?.focus();

    const fecharComEscape = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') fecharMenu(true);
    };

    window.addEventListener('keydown', fecharComEscape);
    return () => window.removeEventListener('keydown', fecharComEscape);
  }, [menuAberto, fecharMenu]);

  return (
    <div className="aplicacao">
      <a className="skip-link" href="#conteudo">
        Saltar para o conteúdo
      </a>

      <div className="barra-movel">
        <div className="marca">
          <span className="marca-titulo">Caderneta Digital</span>
          <span className="marca-subtitulo">ISPTEC</span>
        </div>
        <button
          ref={menuBotaoRef}
          type="button"
          className="botao-menu"
          aria-controls="menu-lateral"
          aria-expanded={menuAberto}
          onClick={() => setMenuAberto((aberto) => !aberto)}
        >
          <Icone nome="menu" tamanho={18} />
          <span>Menu</span>
        </button>
      </div>

      {menuAberto && (
        <button
          type="button"
          className="menu-fundo"
          aria-label="Fechar menu"
          onClick={() => fecharMenu(true)}
        />
      )}

      <div className="aplicacao-moldura">
        <aside
          id="menu-lateral"
          ref={sidebarRef}
          className={`sidebar${menuAberto ? ' sidebar-aberta' : ''}`}
          aria-label="Menu lateral"
        >
          <button
            type="button"
            className="botao-fechar-menu"
            aria-label="Fechar menu"
            onClick={() => fecharMenu(true)}
          >
            <Icone nome="fechar" tamanho={20} />
          </button>

          <div className="sidebar-topo">
            <div className="marca">
              <span className="marca-titulo">Caderneta Digital</span>
              <span className="marca-subtitulo">ISPTEC</span>
            </div>

            {principal.length > 0 && (
              <>
                <span className="nav-seccao">Principal</span>
                <nav aria-label="Navegação principal" className="sidebar-nav">
                  {principal.map((item) => (
                    <a
                      key={item.seccao}
                      className="nav-ligacao"
                      href={item.href}
                      aria-current={ativa === item.seccao ? 'page' : undefined}
                    >
                      <Icone nome={item.icone} tamanho={20} />
                      <span>{item.rotulo}</span>
                    </a>
                  ))}
                </nav>
              </>
            )}

            {gestao.length > 0 && (
              <>
                <span className="nav-seccao">Gestão</span>
                <nav aria-label="Navegação de gestão" className="sidebar-nav">
                  {gestao.map((item) => (
                    <a
                      key={item.seccao}
                      className="nav-ligacao"
                      href={item.href}
                      aria-current={ativa === item.seccao ? 'page' : undefined}
                    >
                      <Icone nome={item.icone} tamanho={20} />
                      <span>{item.rotulo}</span>
                    </a>
                  ))}
                </nav>
              </>
            )}
          </div>

          <div className="sidebar-utilizador">
            <span className="avatar" aria-hidden="true">
              {iniciais(utilizador.name)}
            </span>
            <div className="sidebar-identidade">
              <strong>{utilizador.name}</strong>
              <span>{NOMES_PERFIL[utilizador.userType]}</span>
              <button type="button" className="ligacao-sessao" onClick={aoTerminarSessao}>
                Terminar sessão
              </button>
            </div>
          </div>
        </aside>

        <div className="aplicacao-principal">
          <header className="barra-topo">
            <div className="turno">
              <span className="ponto-estado ponto-verde" aria-hidden="true" />
              <span>Sessão ativa</span>
              <span aria-hidden="true" className="separador">
                ·
              </span>
              <span className="mono">{hoje}</span>
            </div>

            <div className="barra-topo-acoes">
              {pagina === 'ocorrencias' && (
                <a className="botao-acao botao-acao-primario" href="#/ocorrencias/nova">
                  <Icone nome="add" tamanho={18} />
                  <span>Nova ocorrência</span>
                </a>
              )}
              <span className="avatar" aria-hidden="true">
                {iniciais(utilizador.name)}
              </span>
            </div>
          </header>

          {children}
        </div>
      </div>

      <nav aria-label="Atalhos" className="navegacao-inferior">
        {atalhos.map((item) => (
          <a
            key={item.seccao}
            className="nav-inferior-ligacao"
            href={item.href}
            aria-current={ativa === item.seccao ? 'page' : undefined}
          >
            <Icone nome={item.icone} tamanho={22} />
            <span>{item.rotulo}</span>
          </a>
        ))}
        {itens.length > atalhos.length && (
          <button
            type="button"
            className="nav-inferior-ligacao"
            aria-controls="menu-lateral"
            aria-expanded={menuAberto}
            onClick={() => setMenuAberto(true)}
          >
            <Icone nome="mais" tamanho={22} />
            <span>Mais</span>
          </button>
        )}
      </nav>
    </div>
  );
}
