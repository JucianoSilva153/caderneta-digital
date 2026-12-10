# Sprint 3

**Datas:** 02/12/2026 – 05/12/2026 · **Semanas simuladas:** 5 e 6 · **Duração real:** 4 dias
**Estado:** fechada (05/12/2026) · **Fecho administrativo:** 07/12/2026 · **Etiqueta Git:** `sprint-3`

> **Registo validado no PR #40.** Aprovação do **Yuri (SM)** a 06/12/2026 e fecho
> administrativo a 07/12/2026. Documento preparado pelo **Juciano (PO)** a partir do histórico
> do GitHub. Não foram inventadas reuniões, datas nem contribuições.

## Objectivo da Sprint 3

Concluir o que ficou aberto na Sprint 2 — registo, login com JWT e controlo de acesso por
perfil (#16, #17 e #18) — e iniciar o Módulo 2 (turmas e alunos), que a Sprint 2 transferiu.
O ecrã de login ligado à API (S3-09) chegou a ser equacionado para fechar a autenticação, mas
foi **cortado a 05/12** e passou para a Sprint 4.

As três issues mantêm o identificador `S2-xx` porque nasceram e foram planeadas na Sprint 2,
mas **não ficaram concluídas até 01/12**. Foram transportadas para a S3, e foi no período desta
sprint (02–05/12) que o Pimba as executou. O prefixo é histórico; o trabalho é da Sprint 3.

**Corte de âmbito (05/12).** O #20 não entra na Sprint 3: passa para a Sprint 4. Consequência
assumida: a autenticação fica funcional na API, mas não é ponta a ponta; e o Mayele fica sem
contribuição nesta sprint.

## Planeamento

**Não houve planeamento registado nem criação de backlog da Sprint 3.** A única issue renomeada
para a Sprint 3 foi a #20 (`S3-09`). A tabela abaixo reconstrói o que estava comprometido, a
partir do registo da Sprint 2 e do estado real das issues.

| Item | Origem | Responsável | Execução na Sprint 3 |
|---|---|---|---|
| S2-05 (#16) Registo de utilizadores | Transportado da S2 | Pimba | **Concluído na S3** — commits de 02/12; PR #36 mergeado a 03/12 |
| S2-06 (#17) Login com JWT | Transportado da S2 | Pimba | **Concluído na S3** — commits de 02/12; PR #36 mergeado a 03/12 |
| S2-07 (#18) Controlo de acesso por perfil | Transportado da S2 | Pimba | **Concluído na S3** — PR #38 mergeado a 05/12 |
| S3-09 (#20) Ecrã de login ligado à API | Planeado para a S3, cortado a 05/12 | Mayele | Não iniciado — transferido para a S4 |
| Módulo 2 — Turmas e alunos (épico #23) | Transferido da S2 | Pimba / Mayele | Não iniciado |
| Registo da Sprint 3 | S3 | Yuri | Este documento |

**Leitura da tabela.** As três primeiras linhas são as tarefas que o Pimba fez no período da
Sprint 3. Não são trabalho da Sprint 2: a S2 fechou a 01/12 e deixou-as por terminar. O
identificador `S2-xx` só diz de onde vieram.

## Reuniões diárias

| Data | Registo |
|---|---|
| 02/12 | Sem registo escrito. |
| 03/12 | Sem registo escrito. |
| 04/12 | Sem registo escrito. |
| 05/12 | Sem registo escrito. |

**Nota honesta:** não existem dailies da Sprint 3 no repositório. O trabalho é visível nos
commits e nos PRs, mas o evento não foi registado no próprio dia, como o `processo.md` exige.

## O que foi entregue

### PR #36 — autenticação e utilizadores (merge a 03/12, 21:29)

Item transportado da Sprint 2 e executado na Sprint 3: os 5 commits do Pimba são de **02/12**
(08:25–17:17), o primeiro dia da S3. +1710/−82 em 35 ficheiros. Registo de utilizadores, login
com JWT, gestão de utilizadores e palavra-passe em **argon2id** (`hash-wasm`, 3 iterações,
19 MiB, salt de 16 bytes). Inclui 5 ficheiros de testes (`auth`, `user`, guards). Fecha as
issues #16 e #17.

### PR #38 — controlo de acesso por perfil (mergeado a 05/12)

Item transportado da Sprint 2 e executado na Sprint 3 (commit de 05/12). +728/−74 em 15
ficheiros: guards globais com `APP_GUARD` (JWT primeiro, perfis depois), decoradores
`@Public` e `@Profile`, testes unitários dos guards e 12 testes e2e de 401/403. O PR foi
retargetado de `main` para `devJuciano`, revisto e aprovado pelo Juciano e mergeado com
merge commit (`443ba66`). O Juciano corrigiu o e2e no ramo (`0dec7d1`): `supertest`,
`vitest.config.e2e.ts`, conflito `exp`/`expiresIn`, token expirado real, utilizadores e
emails únicos por execução e limpeza no fim. A issue #18 foi fechada às 17:53 de 05/12,
**três minutos antes** de o PR ser aberto às 17:56; o merge só aconteceu depois da revisão.

### PR #37 — correção do registo da Sprint 2 (mergeado a 05/12)

O Yuri corrige a daily do Pimba de 01/12 no `sprint-2.md`: retira a afirmação de que S2-05,
S2-06 e S2-07 ficaram fechadas nesse dia e o impedimento que já não existia. O Juciano reviu,
aprovou e mergeou.

### PR #39 — seed, setup e registos (mergeado a 05/12)

O Juciano corrige o seed e o arranque com PostgreSQL e atualiza os registos da S2 e da S3
(detalhe abaixo). O Yuri aprovou a 05/12; o PR foi mergeado sem a revisão do Pimba.

Num clone limpo (pasta sem `#` no caminho), `npm ci` + `prisma generate` + `npm test` passavam
(5 ficheiros, 22 testes na altura; 31 depois do #38) e `tsc --noEmit` não devolvia erros. Nesta
pasta (`Lab #2`) os testes não arrancam por causa do `#`, como o README já avisa.

### Correção do arranque — Juciano (05/12)

O seed não corria (`role` em vez de `userType`, `phone` inexistente), não havia script `seed`,
`.env.example` nem forma reproduzível de subir o PostgreSQL. Corrigido e **verificado com uma
base real**: `prisma migrate deploy` + seed idempotente + `POST /api/auth/login` com 200 e
token; palavra-passe errada devolve 401. Sem esta correção, a autenticação estava feita mas não
era demonstrável.

## Revisão da Sprint (05/12/2026)

**Demonstração possível.** Pela API, o login com a conta criada pelo seed devolve `accessToken`
e credenciais erradas devolvem 401. No frontend, o `Login.tsx` continua estático — **a
autenticação não é ponta a ponta**, porque o #20 foi cortado para a S4. Turmas, alunos,
ocorrências, medidas e histórico não têm código.

**Retorno do coordenador de turno.** Não há retorno registado; o PO representa-o, como o
enunciado permite.

**Backlog reordenado?** Não. A Sprint 3 não teve backlog próprio.

## Retrospectiva (05/12/2026)

| O que correu bem | O que correu mal | O que vamos mudar |
|---|---|---|
| Autenticação a sério: argon2id com parâmetros corretos, JWT, gestão de utilizadores e 5 ficheiros de spec. | Sem planeamento, backlog nem dailies na Sprint 3. | Abrir as issues e escrever o `sprint-N.md` no **dia 1**, antes do código. |
| O PR #38 tem bom desenho — guards globais, `@Public`, `@Profile` — e 254 linhas de teste e2e. | O Módulo 2, objetivo central da sprint, não começou; sem aluno não há ocorrências nem histórico. | Módulo 2 primeiro na Sprint 4, com corte explícito de tudo o resto. |
| O Mayele já tem revisão registada (#36), fechando o critério que faltava na Sprint 2. | #18 fechada antes da integração — é a terceira vez (#15, #19, #18). | Fechar a issue apenas no merge do PR, com `Closes #`. |
| A correção do seed tornou o login demonstrável com uma base limpa. | O PR #38 esteve sem revisão humana até ao fecho e o e2e só ficou executável depois de uma correção; na S2, aprovações sem comentários (#33, #34) deixaram passar o seed quebrado. | Revisão com checklist e pelo menos um comentário concreto. |

**Desafio a vigiar:** *fechar trabalho antes de ele estar integrado*. O padrão repetiu-se três
vezes e esconde o estado real do produto. Na Sprint 4, a issue só muda para «Done» depois do
merge na `main`.

## Contribuições e revisões

| Membro | Contribuição na Sprint 3 | Revisão na Sprint 3 |
|---|---|---|
| Juciano | Correção do seed/setup (PR #39), correção da tabela do `sprint-2.md`, rascunho deste registo e correção do e2e do #38 (`0dec7d1`) | #37 e #38 aprovados |
| Yuri | PR #37 — correção do registo da S2 (mergeado a 05/12) | #39 aprovado |
| Pimba | Tarefas transportadas da S2 e executadas na S3: S2-05/#16 e S2-06/#17 (PR #36, mergeado a 03/12) e S2-07/#18 (PR #38, mergeado a 05/12) | — (revisão pedida no #39 e no #40) |
| Mayele | — (o #20 foi cortado para a S4) | #36 aprovado |

**Critérios por membro.** Juciano e Yuri têm contribuição e revisão na S3. O Mayele tem a
revisão do #36, mas **não tem contribuição** — o #20 passou para a S4. O Pimba tem contribuição
(#36 e #38), mas **não tem revisão** — o #39 e o #40 foram mergeados sem a revisão que lhe foi
pedida. São os dois critérios em falta e **fecharam a sprint em falta**: o PR #40 foi aprovado
só pelo Yuri e mergeado a 07/12. Fica registado, sem os inventar.

## Medidas de fluxo (Sprint 3)

| Medida | Valor | Nota |
|---|---|---|
| **WIP máximo** | não medido | O quadro não foi atualizado com os itens da Sprint 3; não há dados para medir. |
| **Débito** | 3 itens concluídos (#16, #17, #18) | #16 e #17 fechados no merge do #36; #18 fechado no merge do #38 (`443ba66`). |
| **Idade do item mais antigo em curso** | ≥ 4 dias (#20) | Aberta na Sprint 2 e ainda sem trabalho iniciado. |
| **Tempo de ciclo** | 36 h (PR #36) · ≈ 2 h (PR #38) | #36: 02/12 09:23 → 03/12 21:29. #38: 05/12 17:56 → 19:53. O #37 foi mergeado a 05/12. |

**Interpretação honesta.** Os números descrevem dois PRs, não uma sprint com fluxo medido. O
WIP não é zero: é desconhecido, porque o quadro não foi mantido.

## Pendências para a Sprint 4

- ~~Fechar o PR de fecho `devJuciano → main`~~ — feito a 07/12 (#40, merge `caaf65f`).
- Revisão do Pimba em falta na S3 — fica como critério a cumprir na S4.
- S3-09 (#20): ligar o `Login.tsx` à API — cortado da S3 a 05/12.
- Módulo 2 (turmas e alunos) — bloqueia ocorrências, medidas e histórico.
- Módulos 3, 4 e 5 — por começar. Entrega final a 13/12/2026.

## Fecho

O código da Sprint 3 está na `main` em `caaf65f` (merge do PR #40, 07/12/2026). A etiqueta
`sprint-3` aponta para esse commit; a `sprint-2` aponta para `d9b7eb4`.

```bash
git tag -a sprint-2 d9b7eb4 -m "Sprint 2 - requisitos, modelo de dados e protótipo"
git tag -a sprint-3 caaf65f -m "Sprint 3 - autenticacao e controlo de acesso"
git push origin sprint-2 sprint-3
```
