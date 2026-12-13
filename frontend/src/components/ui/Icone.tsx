import type { ReactNode } from 'react';

export type NomeIcone =
  | 'ocorrencias'
  | 'alunos'
  | 'turmas'
  | 'relatorios'
  | 'add'
  | 'pesquisar'
  | 'voltar'
  | 'avancar'
  | 'abrir'
  | 'menu'
  | 'fechar'
  | 'pessoa'
  | 'telefone'
  | 'email'
  | 'calendario'
  | 'relogio'
  | 'aviso'
  | 'verificado'
  | 'imprimir'
  | 'descarregar'
  | 'grafico'
  | 'editar'
  | 'sair'
  | 'mais'
  | 'forum'
  | 'telemovel'
  | 'material'
  | 'saida'
  | 'gestao';

const CAMINHOS: Record<NomeIcone, ReactNode> = {
  ocorrencias: (
    <>
      <path d="M7 3h10a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V5a2 2 0 0 1 2-2Z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  alunos: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="17" cy="9" r="2.2" />
      <path d="M15.5 19a4.5 4.5 0 0 1 5.5-4.4" />
    </>
  ),
  turmas: (
    <>
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M3 9h18M8 18v2M16 18v2" />
    </>
  ),
  relatorios: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4M9 12h6M9 16h6" />
    </>
  ),
  add: <path d="M12 5v14M5 12h14" />,
  pesquisar: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="m16 16 4 4" />
    </>
  ),
  voltar: <path d="m14 6-6 6 6 6" />,
  avancar: <path d="m10 6 6 6-6 6" />,
  abrir: <path d="M5 12h14M13 6l6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  fechar: <path d="M6 6l12 12M18 6 6 18" />,
  pessoa: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>
  ),
  telefone: (
    <path d="M7 4h3l2 5-2.5 1.5a12 12 0 0 0 4 4L15 12l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 5 6a2 2 0 0 1 2-2Z" />
  ),
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  calendario: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  relogio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  aviso: (
    <>
      <path d="M12 3 2.5 20h19L12 3Z" />
      <path d="M12 9v4M12 16h.01" />
    </>
  ),
  verificado: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  imprimir: (
    <>
      <path d="M7 8V4h10v4M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
      <rect x="7" y="14" width="10" height="6" />
    </>
  ),
  descarregar: <path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14" />,
  grafico: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  editar: (
    <>
      <path d="M4 20h4L20 8l-4-4L4 16v4Z" />
      <path d="m13 7 4 4" />
    </>
  ),
  sair: (
    <>
      <path d="M10 5H5v14h5" />
      <path d="M14 8l4 4-4 4M18 12H9" />
    </>
  ),
  mais: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  forum: (
    <>
      <path d="M4 5h9v7H8l-3 3v-3H4z" />
      <path d="M11 9h9v6h-3v3l-3-3h-3" />
    </>
  ),
  telemovel: (
    <>
      <rect x="8" y="3" width="8" height="18" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  material: (
    <>
      <rect x="4" y="5" width="16" height="11" rx="1" />
      <path d="M2 19h20M9 19l1-3h4l1 3" />
    </>
  ),
  saida: (
    <>
      <path d="M14 4h5v16h-5" />
      <path d="M4 12h10M10 8l4 4-4 4" />
    </>
  ),
  gestao: (
    <>
      <path d="M3 21h18M5 21V8l7-4 7 4v13" />
      <path d="M9 12h2M13 12h2M9 16h2M13 16h2" />
    </>
  ),
};

type Props = {
  nome: NomeIcone;
  tamanho?: number;
  className?: string;
};

export default function Icone({ nome, tamanho = 20, className }: Props) {
  return (
    <svg
      className={className ? `icone ${className}` : 'icone'}
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {CAMINHOS[nome]}
    </svg>
  );
}
