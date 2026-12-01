# Guia de implementação para a equipa frontend

**Versão:** 1.0 · **Data:** 30/11/2026 · **Responsável:** Mayele Da Cruz · **Base:** protótipo validado no Stitch

Este guia transforma o protótipo em código. Define a estrutura de pastas, a responsabilidade de cada componente e as verificações obrigatórias antes de fechar uma história.

> **Nota de caminho:** a árvore abaixo usa `caderneta-digital/` como raiz lógica. Neste repositório essa raiz é a própria pasta do projeto (onde está o `README.md`); não criar uma pasta extra com esse nome.

---

## 1. Estrutura alvo

```text
caderneta-digital/
├── docs/
│   ├── prototipo/
│   │   ├── README.md
│   │   ├── referencias.md
│   │   ├── decisoes.md
│   │   ├── design-system.md
│   │   │
│   │   └── imagens/
│   │       ├── login-360.png
│   │       ├── login-1280.png
│   │       ├── painel-ocorrencias-360.png
│   │       ├── painel-ocorrencias-1280.png
│   │       ├── ficha-aluno-360.png
│   │       └── ficha-aluno-1280.png
│   │
│   └── frontend/
│       └── componentes.md          ← este ficheiro
│
└── frontend/
    └── src/
        ├── assets/
        │   ├── images/             ← imagens usadas pela app (não as de referência)
        │   └── icons/              ← SVG inline ou ficheiros .svg locais
        │
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.jsx
        │   │   └── PageContainer.jsx
        │   │
        │   ├── pages/
        │   │   ├── LoginPage.jsx
        │   │   ├── OccurrencesPage.jsx
        │   │   └── StudentProfilePage.jsx
        │   │
        │   ├── features/
        │   │   ├── auth/
        │   │   ├── occurrences/
        │   │   └── students/
        │   │
        │   ├── styles/
        │   │   ├── tokens.css
        │   │   ├── global.css
        │   │   └── responsive.css
        │   │
        │   └── App.jsx
```

**Migração a partir do código atual:** hoje existe `frontend/src/pages/Login.tsx`, `Painel.tsx`, `index.css` e `App.tsx`. O movimento previsto é:

| Atual | Destino |
|---|---|
| `src/pages/Login.tsx` | `src/components/pages/LoginPage.jsx` |
| `src/pages/Painel.tsx` | `src/components/pages/OccurrencesPage.jsx` |
| (novo) | `src/components/pages/StudentProfilePage.jsx` |
| `src/index.css` | `src/components/styles/tokens.css` + `global.css` + `responsive.css` |
| `src/App.tsx` | `src/components/App.jsx` |

Se a equipa decidir **manter TypeScript**, os ficheiros passam a `.tsx` com os mesmos nomes e pastas — a estrutura e as responsabilidades não mudam.

---

## 2. Mapa tela → componentes → referência

| Tela | Componente de página | Apoios em `features/` | Imagem de referência |
|---|---|---|---|
| Entrar | `pages/LoginPage.jsx` | `auth/validarLogin.js`, `auth/useAutenticacao.js`, `auth/authApi.js` | `login-360.png` / `login-1280.png` |
| Painel de ocorrências | `pages/OccurrencesPage.jsx` | `occurrences/FilterBar.jsx`, `OccurrenceTable.jsx`, `OccurrenceCard.jsx`, `useOcorrencias.js`, `ocorrenciasApi.js` | `painel-ocorrencias-360.png` / `painel-ocorrencias-1280.png` |
| Ficha do aluno | `pages/StudentProfilePage.jsx` | `students/StudentSummary.jsx`, `HistoryTimeline.jsx`, `useAluno.js`, `alunosApi.js` | `ficha-aluno-360.png` / `ficha-aluno-1280.png` |

Textos exatos, estados e ordem de leitura: [docs/prototipo/referencias.md](../prototipo/referencias.md). Cores, tipografia e componentes: [docs/prototipo/design-system.md](../prototipo/design-system.md).

---

## 3. Responsabilidades dos componentes

### 3.1 `layout/Navbar.jsx`

- `<header>` com a marca «Caderneta Digital», o perfil «Coordenador de turno» e o botão «Terminar sessão».
- Recebe `perfil` e `aoTerminar` por props; **não** decide autenticação.
- Navegação visível: apenas «Ocorrências» nesta fase. Os links extra desenhados pelo Stitch («Visão Geral», «Presenças», «Registos de Turno», «Passagem de Turno») ficam desativados até existirem funcionalidades.
- Em 360 px: marca + perfil na primeira linha, ação de sessão na segunda; alvos de 48 px.
- Ícones: SVG de `assets/icons/` com `aria-hidden="true"`.

### 3.2 `layout/PageContainer.jsx`

- `<main>` com `id="conteudo-principal"`, `max-width: 1200px`, margens de 16/24 px.
- Recebe o `h1` da página e, ao montar, move o foco para esse título (`tabIndex={-1}`), conforme 2.4.3.
- Não contém lógica de dados.

### 3.3 `pages/LoginPage.jsx`

- Compõe `PageContainer` + formulário com dois campos e o botão «Entrar».
- Usa `validarLogin.js` para as mensagens exatas de erro e `useAutenticacao.js` para submeter.
- Cada campo: `<label htmlFor>` visível, `aria-invalid`, `aria-describedby` quando há erro; `role="alert"` na mensagem.
- `autocomplete="username"` no e-mail e `current-password` na palavra-passe (correção ao export do Stitch).
- Estado de carregamento: botão «A entrar…» com `aria-busy`; nunca remover o botão.

### 3.4 `pages/OccurrencesPage.jsx`

- Cabeçalho «Ocorrências» + subtítulo com o aviso de dados fictícios + botão «Nova ocorrência».
- Compõe `FilterBar.jsx` e escolhe `OccurrenceTable.jsx` (≥ 640 px) ou `OccurrenceCard.jsx` (< 640 px) — a escolha é por CSS, não por duplicação de estado.
- Estados: carregar (esqueletos com `aria-busy`), vazio (mensagem exata), erro (mensagem + «Tentar novamente»), filtro ativo (`aria-live="polite"` com «3 de 24 ocorrências»).
- Cada ação é link com texto «Abrir ficha do aluno», nunca ícone isolado.

### 3.5 `pages/StudentProfilePage.jsx`

- Cabeçalho com navegação «Ocorrências / Ficha do aluno», `h1` com o nome do aluno e ações «Voltar às ocorrências» / «Registar ocorrência».
- Compõe `StudentSummary.jsx` (identificação + encarregado) e `HistoryTimeline.jsx` (`<ol>` com datas em `<time datetime>`).
- As iniciais do avatar são decorativas: `aria-hidden="true"`.
- Ligações internas usam «Ver ocorrência #142», não «clique aqui».

### 3.6 `features/`

| Pasta | Conteúdo recomendado | Regra |
|---|---|---|
| `auth/` | `validarLogin.js`, `useAutenticacao.js`, `authApi.js` | Validação e chamada à API (`POST /api/auth/login`); guarda o token e o perfil. |
| `occurrences/` | `FilterBar.jsx`, `OccurrenceTable.jsx`, `OccurrenceCard.jsx`, `useOcorrencias.js`, `ocorrenciasApi.js` | Um componente por forma de apresentação; o hook é a única fonte de dados da página. |
| `students/` | `StudentSummary.jsx`, `HistoryTimeline.jsx`, `useAluno.js`, `alunosApi.js` | O histórico é sempre ordenado do mais recente para o mais antigo. |

### 3.7 `styles/`

| Ficheiro | Conteúdo |
|---|---|
| `tokens.css` | Variáveis CSS canónicas de [design-system.md](../prototipo/design-system.md): `--cor-primaria`, `--marinho`, `--fundo`, `--texto`, `--borda`, etc. |
| `global.css` | `reset`, `box-sizing`, `font-family`, `:focus-visible`, estilos base de `h1`/`label`/`input`/`button`. |
| `responsive.css` | Media queries de 640 px e 1024 px, grelha 4/8/12 colunas, cartões em vez de tabela abaixo de 640 px, `prefers-reduced-motion`. |

---

## 4. Regras obrigatórias de acessibilidade

| # | Regra | Onde verificar |
|---|---|---|
| 1 | Contraste ≥ 4,5:1 em texto e ≥ 3:1 em bordos/foco. | `tokens.css` + tabela do design system |
| 2 | Bordo de campos `#6b7280` (nunca `#d1d5db`). | `global.css`, `FilterBar.jsx`, `LoginPage.jsx` |
| 3 | Etiqueta visível associada a **todos** os campos, incluindo pesquisa e selects. | `LoginPage.jsx`, `FilterBar.jsx` |
| 4 | Erro explica como corrigir; `aria-invalid` + `aria-describedby` + `role="alert"`. | `validarLogin.js`, `OccurrencesPage.jsx` |
| 5 | Foco visível `3px` com offset `2px` em todos os controlos, incluindo 360 px. | `global.css` (corrigir o `focus:outline-none` do Stitch) |
| 6 | Percurso completo só com teclado; `Enter` submete o formulário e abre fichas. | todos os `pages/` |
| 7 | Alvos de 48 × 48 px no telemóvel. | `responsive.css` |
| 8 | Ícones SVG com `aria-hidden`; nenhum termo inglês visível. | `assets/icons/`, revisão visual |
| 9 | `alt` descritivo em imagens informativas; `alt=""` nas decorativas. | `assets/images/` e galeria do README |
| 10 | Estado com texto + forma/cor, nunca só cor. | `OccurrenceTable.jsx`, `OccurrenceCard.jsx`, `HistoryTimeline.jsx` |
| 11 | Dados fictícios e aviso visível. | `OccurrencesPage.jsx`, `StudentProfilePage.jsx` |
| 12 | Textos exatos de `referencias.md`, sem «Dashboard», «Class», «Status» nem «clique aqui». | revisão de cada página |

---

## 5. Verificação dos critérios de aceitação

| Critério | Onde está satisfeito | Estado do protótipo |
|---|---|---|
| Três ecrãs: login, painel de ocorrências, ficha do aluno com histórico | `pages/` + seis imagens | ✅ |
| Versões de 360 px e 1280 px | `imagens/`, `responsive.css` (a implementar) | ✅ no protótipo; ⏳ no React |
| Textos em português (tradução do Stitch) | `referencias.md` §6, `design-system.md` §4, revisão dos `pages/` | ✅ no protótipo; ⏳ no React |
| Contraste WCAG 2.2 AA e etiquetas visíveis | `design-system.md` §1, guia §4 | ✅ no protótipo; ⏳ no React |
| Imagens em `docs/prototipo/` e ligação no README | `docs/prototipo/README.md`, `README.md` | ✅ |
| Declaração de uso de IA (ferramenta, finalidade, parte do trabalho) | `processo.md` → «Regras de uso da inteligência artificial» | ✅ |
| Decisões de design justificadas | `docs/prototipo/decisoes.md` | ✅ |

**Conclusão da verificação:** os sete critérios estão satisfeitos ao nível do **protótipo e da documentação**. A migração do React para esta estrutura e a correção dos desvios do HTML exportado são trabalho da Sprint 2 e estão descritas acima; não alteram a conformidade do protótipo entregue.

---

## 6. Definition of done de uma história de UI

- [ ] Código no ficheiro indicado no mapa da secção 2.
- [ ] Textos copiados de `referencias.md` (sem tradução automática por revert).
- [ ] Tokens do `design-system.md` usados; nenhuma cor escrita à mão.
- [ ] Etiquetas, erros, foco e alvos verificados com teclado e com mouse.
- [ ] Vista em 360 px e 1280 px comparada com a imagem de referência correspondente.
- [ ] Nenhum dado real de alunos ou encarregados.
- [ ] Revisão de código por outro membro registada em PR.

Comandos: `cd frontend && npm install && npm run dev` (http://localhost:5173).
