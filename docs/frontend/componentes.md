# Guia de implementação para a equipa frontend

**Versão:** 1.1 · **Data:** 05/12/2026 · **Responsável:** Mayele Da Cruz · **Base:** protótipo «Campus Caderneta» e API NestJS já implementada

Este guia transforma o protótipo em código. Define a estrutura de pastas, a responsabilidade de cada componente, o contrato com a API e as verificações obrigatórias antes de fechar uma história.

> **Nota de caminho:** a árvore abaixo usa `caderneta-digital/` como raiz lógica. Neste repositório essa raiz é a própria pasta do projeto (onde está o `README.md`); não criar uma pasta extra com esse nome.

---

## 1. Estrutura implementada

```text
frontend/
├── index.html                        ← lang="pt-PT" e fontes Manrope/Space Mono
├── .env.example                      ← VITE_API_URL opcional
├── vite.config.ts                    ← proxy /api → http://localhost:3000
└── src/
    ├── main.tsx                      ← monta <App /> e importa os CSS na ordem correta
    ├── vite-env.d.ts
    └── components/
        ├── App.tsx                   ← decide entre LoginPage e OccurrencesPage
        ├── features/
        │   └── auth/
        │       ├── authApi.ts        ← POST /api/auth/login e GET /api/auth/profile
        │       ├── validarLogin.ts   ← mensagens de erro do formulário
        │       └── useAutenticacao.ts← sessão, token, restauro e término de sessão
        ├── layout/
        │   ├── Navbar.tsx            ← marca, perfil e «Terminar sessão»
        │   └── PageContainer.tsx     ← <main>, h1 com foco e cabeçalho de página
        ├── pages/
        │   ├── LoginPage.tsx         ← ecrã «Entrar» ligado à API
        │   └── OccurrencesPage.tsx   ← ponto de entrada autenticado (lista na Sprint 3)
        └── styles/
            ├── tokens.css            ← paleta «Campus Caderneta» (design-system.md v2)
            ├── global.css            ← reset, foco visível, skip-link
            ├── login.css             ← composição do ecrã Entrar
            ├── app.css               ← shell autenticado
            └── responsive.css        ← ponto de quebra único de 900 px
```

**Decisão sobre TypeScript:** o projeto mantém `.tsx`/`.ts`. O guia usa os mesmos nomes e responsabilidades da versão `.jsx`; a conversão não altera a arquitetura.

**Migração concluída:** `src/pages/Login.tsx` → `components/pages/LoginPage.tsx`, `src/pages/Painel.tsx` → `components/pages/OccurrencesPage.tsx`, `src/App.tsx` → `components/App.tsx`, `src/index.css` → `components/styles/*.css`.

---

## 2. Mapa tela → componentes → referência

| Tela | Componente de página | Apoios | Estado |
|---|---|---|---|
| Entrar | `pages/LoginPage.tsx` | `features/auth/validarLogin.ts`, `useAutenticacao.ts`, `authApi.ts` | ✅ ligado à API |
| Painel de ocorrências | `pages/OccurrencesPage.tsx` | `layout/Navbar.tsx`, `layout/PageContainer.tsx` | ⏳ shell e sessão; lista na Sprint 3 |
| Ficha do aluno | `pages/StudentProfilePage.tsx` (a criar) | `features/students/*` | ⏳ Sprint 4 |

Textos exatos, estados e ordem de leitura: [docs/prototipo/referencias.md](../prototipo/referencias.md) e [prompts-stitch.md](../prototipo/prompts-stitch.md). Cores, tipografia e componentes: [docs/prototipo/design-system.md](../prototipo/design-system.md).

---

## 3. Contrato com a API

O backend expõe os endpoints com o prefixo global `/api` (`backend/src/main.ts`). Em desenvolvimento, o Vite reencaminha `/api` para `http://localhost:3000` (`vite.config.ts`), pelo que o browser não tem de lidar com CORS.

| Método | Caminho | Corpo | Resposta de sucesso |
|---|---|---|---|
| `POST` | `/api/auth/login` | `{ "email": string, "password": string }` | `{ "accessToken": string, "user": { id, name, email, userType, active } }` |
| `GET` | `/api/auth/profile` | — (cabeçalho `Authorization: Bearer <token>`) | `{ id, name, email, userType, active }` |

Regras aplicadas em `authApi.ts`:

- `email` é enviado sem espaços e o backend compara em minúsculas.
- `userType` é `ADMIN`, `COORDINATOR` ou `EMPLOYEE`; os nomes visíveis estão em `NOMES_PERFIL`.
- Erros do Nest com `message` em texto ou em lista são convertidos numa única mensagem legível.
- `401` mostra «Credenciais inválidas. Verifique o e-mail e a palavra-passe.»; `403` mostra a falta de permissão; falhas de rede e tempo limite (15 s) explicam que a API pode não estar a correr.
- O token e o perfil ficam em `localStorage` (`caderneta-digital.sessao`). Ao abrir a aplicação, `useAutenticacao` valida o token com `GET /api/auth/profile`; se o servidor responder `401`/`403`, a sessão é apagada. «Terminar sessão» limpa o armazenamento.
- **Limitação conhecida:** `localStorage` é acessível a JavaScript da mesma origem; numa versão de produção com dados reais, avaliar cookies `HttpOnly` ou outra estratégia. Nesta fase os dados são fictícios.

### Como testar localmente

```bash
# 1. Backend (precisa de backend/.env com DATABASE_URL, JWT_SECRET e seed)
cd backend && npm install && npm run start:dev

# 2. Frontend
cd frontend && npm install && npm run dev
# http://localhost:5173
```

Se a base de dados ainda não tiver utilizadores, correr o seed do backend (`backend/prisma/seed.ts`) com `SEED_MANAGER_EMAIL` e `SEED_MANAGER_PASSWORD` definidos no `.env`. Nunca usar dados reais.

---

## 4. Responsabilidades dos componentes

### 4.1 `layout/Navbar.tsx`

- `<header>` com a marca «Caderneta Digital», o nome e o perfil do utilizador e o botão «Terminar sessão».
- Recebe `utilizador` e `aoTerminarSessao`; **não** decide autenticação.
- Iniciais do avatar são decorativas (`aria-hidden="true"`).
- Em 600 px: marca na primeira linha, perfil e ação na segunda; alvos de 48 px.

### 4.2 `layout/PageContainer.tsx`

- `<main id="conteudo-principal">` com largura máxima de 1200 px e margens de 16/24 px.
- Recebe `etiqueta`, `titulo`, `subtitulo` e `acoes`; move o foco para o `h1` ao montar (WCAG 2.2, 2.4.3).
- Não contém lógica de dados.

### 4.3 `pages/LoginPage.tsx`

- Composição em duas colunas: painel escuro de apresentação (48 %) e formulário (52 %).
- `validarLogin.ts` produz as mensagens exatas; `useAutenticacao.ts` submete à API.
- Cada campo: `<label htmlFor>` visível, `aria-invalid`, `aria-describedby` quando há erro e `role="alert"` na mensagem. O foco vai para o primeiro campo inválido.
- `autoComplete="username"` no e-mail e `current-password` na palavra-passe.
- Estado de carregamento: botão «A entrar…» com `aria-busy` e `disabled`.
- Erro do servidor: bloco `role="alert"` acima do formulário, com foco programático.
- Abaixo de 900 px: uma coluna, faixa escura de 140 px com o título, formulário a toda a largura e controlos de 48 px.

### 4.4 `pages/OccurrencesPage.tsx`

- Cabeçalho «Ocorrências» + subtítulo com o aviso de dados fictícios.
- Enquanto a lista não está ligada, mostra o estado da ligação à API e a sessão atual (nome, e-mail, perfil). Não inventa ocorrências.
- Na Sprint 3 passa a compor `features/occurrences/FilterBar.tsx`, a tabela (≥ 640 px) e os cartões (< 640 px), com os estados carregar/vazio/erro definidos no guião.

### 4.5 `features/auth/`

| Ficheiro | Responsabilidade |
|---|---|
| `authApi.ts` | Cliente HTTP, tipos do contrato, mensagens de erro e tempo limite. |
| `validarLogin.ts` | Validação local do e-mail e da palavra-passe. |
| `useAutenticacao.ts` | Fonte de verdade da sessão: entrar, restaurar via `/auth/profile`, terminar. |

### 4.6 `styles/`

| Ficheiro | Conteúdo |
|---|---|
| `tokens.css` | Variáveis canónicas do [design-system.md](../prototipo/design-system.md) v2: `--cor-primaria`, `--cor-fundo`, `--cor-tinta`, `--cor-borda`, etc. |
| `global.css` | Reset, `box-sizing`, tipografia base, `:focus-visible` de 3 px, `.skip-link` e `.sr-only`. |
| `login.css` / `app.css` | Composição específica de cada área. |
| `responsive.css` | Ponto de quebra de 900 px (e 600 px para a barra) e `prefers-reduced-motion`. |

---

## 5. Regras obrigatórias de acessibilidade

| # | Regra | Onde verificar |
|---|---|---|
| 1 | Contraste ≥ 4,5:1 em texto e ≥ 3:1 em bordos/foco. | `tokens.css` + tabela do design system |
| 2 | Bordo de campos `#8B8378` (3,7:1 com branco). Nunca usar `#d1d5db`. | `tokens.css`, `login.css` |
| 3 | Etiqueta visível associada a **todos** os campos, incluindo pesquisa e selects. | `LoginPage.tsx`, futuros filtros |
| 4 | Erro explica como corrigir; `aria-invalid` + `aria-describedby` + `role="alert"`. | `validarLogin.ts`, `LoginPage.tsx` |
| 5 | Foco visível de 3 px com offset de 2 px em todos os controlos, incluindo 360 px. | `global.css` |
| 6 | Percurso completo só com teclado; `Enter` submete o formulário. | `LoginPage.tsx` |
| 7 | Alvos de 48 × 48 px no telemóvel. | `responsive.css` |
| 8 | Ícones SVG com `aria-hidden`; nenhum termo inglês visível. | `LoginPage.tsx`, `Navbar.tsx` |
| 9 | `alt` descritivo em imagens informativas; `alt=""` nas decorativas. | futuras imagens |
| 10 | Estado com texto + forma/cor, nunca só cor. | futuras listas e histórico |
| 11 | Dados fictícios e aviso visível. | `LoginPage.tsx`, `OccurrencesPage.tsx` |
| 12 | Textos em português de Portugal, sem «Dashboard», «Status» nem «clique aqui». | revisão de cada página |

---

## 6. Verificação dos critérios de aceitação

| Critério | Onde está satisfeito | Estado |
|---|---|---|
| Três ecrãs: login, painel de ocorrências, ficha do aluno com histórico | protótipo em `docs/prototipo/stitch/` + `pages/` | ✅ protótipo; ⏳ React (só Entrar) |
| Versões de 360 px e 1280 px | `imagens/`, `responsive.css` | ✅ protótipo; ✅ Entrar no React |
| Textos em português | `referencias.md`, `prompts-stitch.md`, páginas | ✅ Entrar; ⏳ restantes |
| Contraste WCAG 2.2 AA e etiquetas visíveis | `design-system.md` §1, `tokens.css` | ✅ Entrar |
| Imagens em `docs/prototipo/` e ligação no README | `docs/prototipo/README.md`, `README.md` | ✅ |
| Declaração de uso de IA | `processo.md` → «Regras de uso da inteligência artificial» | ✅ |
| Decisões de design justificadas | `docs/prototipo/decisoes.md` | ✅ |

**Estado em 05/12/2026:** o ecrã Entrar está implementado em React, com a paleta «Campus Caderneta», validação acessível e autenticação por JWT contra a API. `npm run build` passa (`tsc --noEmit` + Vite). O fluxo foi verificado no browser (360 px e ~1000 px) contra um servidor local que respeita o contrato documentado; falta repetir com a base de dados real e com um utilizador criado pelo seed.

---

## 7. Definition of done de uma história de UI

- [ ] Código no ficheiro indicado no mapa da secção 2.
- [ ] Textos copiados de `referencias.md`/`prompts-stitch.md` (sem tradução automática por revert).
- [ ] Tokens do `design-system.md` usados; nenhuma cor escrita à mão.
- [ ] Etiquetas, erros, foco e alvos verificados com teclado e com mouse.
- [ ] Vista em 360 px e 1280 px comparada com a imagem de referência correspondente.
- [ ] Nenhum dado real de alunos ou encarregados.
- [ ] `npm run build` passa.
- [ ] Revisão de código por outro membro registada em PR.

Comandos: `cd frontend && npm install && npm run dev` (http://localhost:5173).
