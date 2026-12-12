# Guia de implementação para a equipa frontend

**Versão:** 1.3 · **Data:** 13/12/2026 · **Responsável:** Mayele Da Cruz · **Base:** protótipo «Campus Caderneta» e API NestJS já implementada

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
        ├── App.tsx                   ← decide entre LoginPage e shell autenticado (rotas por hash)
        ├── features/
        │   ├── auth/
        │   │   ├── authApi.ts        ← POST /api/auth/login e GET /api/auth/profile
        │   │   ├── validarLogin.ts   ← mensagens de erro do formulário
        │   │   └── useAutenticacao.ts← sessão, token, restauro e término de sessão
        │   ├── api/
        │   │   ├── clienteApi.ts     ← pedidos autenticados, token, tempo limite e erros
        │   │   ├── tipos.ts          ← tipos da API e nomes PT dos enums
        │   │   ├── ocorrenciasApi.ts ← /api/incident
        │   │   ├── alunosApi.ts      ← /api/student
        │   │   ├── turmasApi.ts      ← /api/class
        │   │   └── relatoriosApi.ts  ← /api/report/summary
        │   └── navegacao/
        │       └── useRota.ts        ← rotas por hash e parâmetros de consulta
        ├── layout/
        │   ├── AppShell.tsx          ← sidebar, topbar, menu móvel e navegação inferior
        │   └── PageContainer.tsx     ← <main>, h1 com foco e cabeçalho de página
        ├── pages/
        │   ├── LoginPage.tsx         ← ecrã «Entrar» ligado à API
        │   ├── OccurrencesPage.tsx   ← lista de ocorrências com filtros
        │   ├── NewOccurrencePage.tsx ← registo de ocorrência (validação local)
        │   ├── OccurrenceDetailPage.tsx ← detalhe, medidas e procedimento
        │   ├── StudentsPage.tsx      ← listagem e pesquisa de alunos
        │   ├── StudentRecordPage.tsx ← ficha do aluno com histórico
        │   ├── ClassesPage.tsx       ← turmas do turno
        │   └── ReportsPage.tsx       ← indicadores e relatórios
        ├── ui/
        │   ├── Icone.tsx             ← ícones SVG decorativos (aria-hidden)
        │   └── estado.ts             ← chips de estado partilhados
        └── styles/
            ├── tokens.css            ← paleta «Campus Caderneta» (design-system.md v2)
            ├── global.css            ← reset, foco visível, skip-link
            ├── login.css             ← composição do ecrã Entrar
            ├── app.css               ← shell autenticado e componentes
            └── responsive.css        ← ponto de quebra único de 900 px
```

**Decisão sobre TypeScript:** o projeto mantém `.tsx`/`.ts`. O guia usa os mesmos nomes e responsabilidades da versão `.jsx`; a conversão não altera a arquitetura.

**Migração concluída:** `src/pages/Login.tsx` → `components/pages/LoginPage.tsx`, `src/pages/Painel.tsx` → `components/pages/OccurrencesPage.tsx`, `src/App.tsx` → `components/App.tsx`, `src/index.css` → `components/styles/*.css`.

---

## 2. Mapa tela → componentes → referência

| Tela | Componente de página | Apoios | Estado |
|---|---|---|---|
| Entrar | `pages/LoginPage.tsx` | `features/auth/validarLogin.ts`, `useAutenticacao.ts`, `authApi.ts` | ✅ ligado à API |
| Ocorrências | `pages/OccurrencesPage.tsx` | `layout/AppShell.tsx`, `features/api/ocorrenciasApi.ts`, `turmasApi.ts` | ✅ ligado à API |
| Nova ocorrência | `pages/NewOccurrencePage.tsx` | `layout/PageContainer.tsx`, `features/api/ocorrenciasApi.ts`, `alunosApi.ts` | ✅ grava na API |
| Detalhe da ocorrência | `pages/OccurrenceDetailPage.tsx` | `features/api/ocorrenciasApi.ts` | ✅ ligado à API |
| Alunos | `pages/StudentsPage.tsx` | `features/api/alunosApi.ts`, `turmasApi.ts` | ✅ ligado à API |
| Ficha do aluno | `pages/StudentRecordPage.tsx` | `features/api/alunosApi.ts`, `ocorrenciasApi.ts` | ✅ ligado à API |
| Turmas | `pages/ClassesPage.tsx` | `features/api/turmasApi.ts` | ✅ ligado à API |
| Relatórios | `pages/ReportsPage.tsx` | `features/api/relatoriosApi.ts` | ✅ ligado à API |

Rotas por hash: `#/ocorrencias`, `#/ocorrencias/nova`, `#/ocorrencias/:id`, `#/alunos`, `#/alunos/:id`, `#/turmas` e `#/relatorios` (implementadas em `features/navegacao/useRota.ts`, sem router externo).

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
- **Limitação conhecida:** `localStorage` é acessível a JavaScript da mesma origem; numa versão de produção com dados reais, avaliar cookies `HttpOnly` ou outra estratégia. Nesta fase os dados são de demonstração, carregados pelo seed.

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

### 4.1 `layout/AppShell.tsx`

- Moldura autenticada: sidebar de 232 px (`Menu lateral`), topbar de 64 px e navegação inferior em mobile.
- Sidebar: marca, navegação principal (Ocorrências, Alunos e Turmas), gestão (Relatórios) e bloco do utilizador com «Terminar sessão».
- Navegação com `aria-current="page"` na secção ativa; ícones `aria-hidden`.
- Abaixo de 900 px: o menu abre em painel deslizante com fundo, botão «Fechar menu», `Escape` para fechar e foco movido para dentro do painel; ao fechar, o foco regressa ao botão «Menu». A sidebar fechada fica `visibility: hidden` para sair da ordem de tabulação.
- Recebe `pagina`, `utilizador` e `aoTerminarSessao`; **não** decide autenticação.

### 4.2 `layout/PageContainer.tsx`

- `<main id="conteudo">` com cabeçalho de página e largura fluida dentro do shell.
- Recebe `etiqueta`, `titulo`, `subtitulo`, `acoes` e `antes` (migalhas); move o foco para o `h1` ao montar (WCAG 2.2, 2.4.3).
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

- Cabeçalho «Ocorrências» + subtítulo com a indicação de que os dados vêm da base de dados.
- Filtros por período (Hoje/7/30 dias), turma, estado e gravidade, com botão «Limpar filtros» e estado vazio recuperável.
- Lista com ligação «Abrir ocorrência» para `#/ocorrencias/:id` e resumo lateral do turno (registos, por resolver, concluídas, turmas com ocorrências e gravidade).
- Os dados vêm de `features/api/ocorrenciasApi.ts` e `turmasApi.ts`.

### 4.5 `features/api/` e `features/navegacao/useRota.ts`

| Ficheiro | Responsabilidade |
|---|---|
| `api/clienteApi.ts` | Cliente HTTP autenticado: token da sessão, `AbortController` de 15 s, mensagens PT e limpeza da sessão em 401. |
| `api/tipos.ts` | Tipos do contrato e nomes PT dos enums (gravidade, estado, papel e ligação). |
| `api/ocorrenciasApi.ts` | Lista, detalhe, criação de ocorrências e associação de alunos. |
| `api/alunosApi.ts` | Listagem, pesquisa e ficha do aluno. |
| `api/turmasApi.ts` | Listagem de turmas. |
| `api/relatoriosApi.ts` | Resumo agregado de relatórios. |
| `navegacao/useRota.ts` | Lê `window.location.hash`, expõe `pagina`, `alunoId`, `ocorrenciaId` e `parametros` e reage a `hashchange`. |

### 4.6 `pages/` restantes

- `NewOccurrencePage`: formulário em dois blocos (identificação, classificação, descrição e intervenientes), contador de caracteres e resumo procedural. A submissão grava a ocorrência em `/api/incident` e associa o aluno em `/api/incident/:id/students`.
- `OccurrenceDetailPage`: descrição, metadados, aluno e testemunhas, linha temporal, medida proposta, encarregado e checklist do procedimento. Os dados vêm de `/api/incident/:id`; a medida é derivada da gravidade e o prazo é calculado a partir da data.
- `StudentsPage`: pesquisa por nome/processo/turma, filtros de turma e turno, tabela com scroll horizontal e ligação para a ficha. Usa `/api/student`, `/api/class` e `/api/incident`.
- `StudentRecordPage`: identidade do aluno, histórico filtrável (tudo, ocorrências, contactos, reuniões), medidas e encarregado. A ficha e o histórico vêm de `/api/student/:id` e `/api/incident`; medidas e contactos ainda não têm endpoint e aparecem assinalados como «Em breve».
- `ClassesPage`: indicadores do turno, filtros por ano/turno e cartões de turma; ligação para os alunos da turma. Os dados vêm de `/api/class`.
- `ReportsPage`: KPIs, distribuição por gravidade (barras com texto e percentagem), relatórios oficiais, eficácia das medidas e quadro comparativo de turmas. Os dados vêm de `/api/report/summary`.

### 4.7 `features/auth/`

| Ficheiro | Responsabilidade |
|---|---|
| `authApi.ts` | Cliente HTTP, tipos do contrato, mensagens de erro e tempo limite. |
| `validarLogin.ts` | Validação local do e-mail e da palavra-passe. |
| `useAutenticacao.ts` | Fonte de verdade da sessão: entrar, restaurar via `/auth/profile`, terminar. |

### 4.8 `styles/`

| Ficheiro | Conteúdo |
|---|---|
| `tokens.css` | Variáveis canónicas do [design-system.md](../prototipo/design-system.md) v2: `--cor-primaria`, `--cor-fundo`, `--cor-tinta`, `--cor-borda`, etc. |
| `global.css` | Reset, `box-sizing`, tipografia base, `:focus-visible` de 3 px, `.skip-link` e `.sr-only`. |
| `login.css` / `app.css` | Composição específica de cada área. |
| `responsive.css` | Ponto de quebra único de 900 px, menu móvel, navegação inferior e `prefers-reduced-motion`. |

---

## 5. Regras obrigatórias de acessibilidade

| # | Regra | Onde verificar |
|---|---|---|
| 1 | Contraste ≥ 4,5:1 em texto e ≥ 3:1 em bordos/foco. | `tokens.css` + tabela do design system |
| 2 | Bordo de campos `#8B8378` (3,7:1 com branco). Nunca usar `#d1d5db`. | `tokens.css`, `login.css` |
| 3 | Etiqueta visível associada a **todos** os campos, incluindo pesquisa e selects. | `LoginPage.tsx`, filtros de ocorrências, alunos e turmas |
| 4 | Erro explica como corrigir; `aria-invalid` + `aria-describedby` + `role="alert"`. | `validarLogin.ts`, `LoginPage.tsx` |
| 5 | Foco visível de 3 px com offset de 2 px em todos os controlos, incluindo 360 px. | `global.css` |
| 6 | Percurso completo só com teclado; `Enter` submete o formulário. | `LoginPage.tsx`, `NewOccurrencePage.tsx` |
| 7 | Alvos ≥ 40 px (≥ 24 px exigidos pela WCAG 2.2) e 48 px nos campos e botões principais no telemóvel. | `responsive.css` |
| 8 | Ícones SVG com `aria-hidden`; nenhum termo inglês visível. | `ui/Icone.tsx`, todas as páginas |
| 9 | `alt` descritivo em imagens informativas; `alt=""` nas decorativas. | futuras imagens |
| 10 | Estado com texto + forma/cor, nunca só cor. | `ui/estado.ts`, listas e histórico |
| 11 | Dados de demonstração vêm do seed e da API; o frontend não contém valores inventados. | `backend/prisma/seed-demo.ts`, `features/api/` |
| 12 | Textos em português de Portugal, sem «Dashboard», «Status» nem «clique aqui». | revisão de cada página |

---

## 6. Verificação dos critérios de aceitação

| Critério | Onde está satisfeito | Estado |
|---|---|---|
| Três ecrãs: login, painel de ocorrências, ficha do aluno com histórico | protótipo em `docs/prototipo/stitch/` + `pages/` | ✅ protótipo; ✅ React |
| Versões de 360 px e 1280 px | `imagens/`, `responsive.css` | ✅ protótipo; ✅ React |
| Textos em português | `referencias.md`, `prompts-stitch.md`, páginas | ✅ |
| Contraste WCAG 2.2 AA e etiquetas visíveis | `design-system.md` §1, `tokens.css` | ✅ |
| Imagens em `docs/prototipo/` e ligação no README | `docs/prototipo/README.md`, `README.md` | ✅ |
| Declaração de uso de IA | `processo.md` → «Regras de uso da inteligência artificial» | ✅ |
| Decisões de design justificadas | `docs/prototipo/decisoes.md` | ✅ |

**Estado em 13/12/2026:** o ecrã Entrar e todas as páginas autenticadas estão ligados à API: Ocorrências, Nova ocorrência, Detalhe, Alunos, Ficha do aluno, Turmas e Relatórios. O antigo `features/dados/ficticios.ts` foi removido; os relatórios usam `GET /api/report/summary`, que agrega ocorrências, alunos, medidas e turmas da base de dados. A navegação por hash e o shell comum (sidebar, topbar e menu móvel) estão prontos; `npm run build` passa no frontend e o backend tem 163 testes a passar. As vistas de 360 px e 1280 px e o menu móvel foram verificadas nas iterações anteriores; a nova página de Relatórios foi revista no browser a 320 px e 1000 px, sem deslocamento lateral. Todos os ecrãs mantêm um único `h1` e etiquetas nos controlos. Medidas, contactos e exportações continuam sem endpoint e estão assinalados como «Em breve».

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
