# Sprint 5

**Datas:** 10/12/2026 – 13/12/2026 · **Semanas simuladas:** 9 e 10 · **Duração real:** 4 dias
**Estado:** fechada a 10/12/2026 (âmbito entregue no 1.º dia) · **Etiqueta Git:** `sprint-5`
**Registo:** Yuri (SM) · **Execução registada por** Juciano (PO)

> **Contexto.** A Sprint 4 fechou só com o login ligado à API (#20). O Módulo 2 e o Módulo 3
> — que deviam ter sido entregues na S4 — entraram nesta sprint e ficaram concluídos a 10/12.
> Os dias 11–13/12 ficaram sem trabalho planeado: o âmbito desta sprint está entregue e o
> M4/M5 não entra na entrega. Este documento regista o que foi realmente feito, com os
> números dos PRs e dos testes.

## Objectivo da Sprint 5

Entregar o **percurso vertical da aplicação**: autenticação ponta a ponta, turmas e alunos, e
ocorrências, com API e ecrã ligados. Fechar a entrega do produto mínimo a **13/12/2026**.

## Âmbito e resultado

| Item | Issue | Âmbito | Estado a 10/12 |
|---|---|---|---|
| S5-01 Backend do M2 | #45 | Turnos, cursos, classes, turmas e alunos; pesquisa; erros explicados | **Concluído** — PR #53 |
| S5-02 Frontend do M2 | #46 | Páginas de turmas e alunos ligadas à API | **Concluído** — PR #54 |
| S5-03 Backend do M3 | #47 | Ocorrências com vários alunos, testemunhas, filtros e anulação | **Concluído** — PR #53 |
| S5-04 Frontend do M3 | #48 | Registo e lista de ocorrências, filtros e anulação | **Concluído** — PR #54 |
| S5-05 Login ligado à API | #20 | Já entregue na S4 (PR #41) | **Concluído** |
| S5-06 Registo da sprint | #49 | Este documento e o fecho da S4 | **Em curso** |
| S5-07 Testes e evidências | — | Unitários, e2e, build, arranque pelo README | **Concluído** a 10/12 |
| S5-08 Quadro | — | Iteration das issues e coluna correta | **Pendente** (manual) |

**Fora do âmbito desta entrega:** M4 — medidas aplicadas (épico #25) e M5 — histórico do aluno
(épico #26). Continuam no backlog. Com duas sprints perdidas no M2/M3, não houve tempo para
os entregar até 13/12. Fica registado como dívida, não como concluído.

## O que foi entregue a 10/12

### PR #53 — backend dos M2 e M3 (`3076a19`)

- `GET/POST/PATCH/DELETE` de `/api/shifts`, `/api/courses`, `/api/grades`, `/api/classes`.
- `/api/students` com processo único, pesquisa por nome/processo e filtro por turma.
- `/api/incidents`: registo com vários alunos (papel por aluno), testemunhas, filtros por
  turma/aluno/período/gravidade e anulação com motivo e autor.
- Leitura aberta a `ADMIN`, `COORDINATOR` e `EMPLOYEE`; escrita só a `ADMIN`/`COORDINATOR`.
- Erros do Prisma traduzidos: duplicado (409) com o campo, dependências (409), inexistente (404).
- A turma de cada aluno é guardada **no momento da ocorrência** (`IncidentStudent.classId`),
  para o histórico não mudar quando o aluno transita de turma.
- Seed idempotente: 2 turnos, 2 cursos, 2 classes, 2 turmas e 5 alunos fictícios.

### PR #54 — frontend dos M2 e M3 (`d9e31a7`)

- Página **Turmas**: lista com ano letivo, classe, curso, turno e lotação; criação de turnos,
  cursos, classes e turmas; eliminação com explicação quando há alunos.
- Página **Alunos**: pesquisa por nome/processo, filtro por turma, registo e estados de erro.
- Página **Ocorrências**: registo com data, local, gravidade, descrição, vários alunos com
  papel e testemunhas; filtros por turma e período; lista com detalhe; anulação.
- Navegação por secções (`aria-current`), escrita escondida ao perfil `EMPLOYEE` (RF-02).
- Cliente HTTP partilhado com `ErroApi`; estilos responsivos a 360 px e 1280 px.

### Verificação

| Verificação | Resultado |
|---|---|
| `npm test` (backend) | **46/46** em 7 ficheiros |
| `npm run test:e2e` (backend) | **22/22** — 12 de segurança + 10 de M2/M3 |
| `npx tsc --noEmit` (backend) | 0 erros |
| `npm run build` (frontend) | `tsc --noEmit` + `vite build` sem erros |
| Seed | `prisma migrate deploy` + `npm run seed` idempotentes |
| PostgreSQL | Docker Compose na porta 5434 |

Os testes e2e criam os seus próprios utilizadores, turmas, alunos e ocorrências e limpam tudo
no fim — podem correr repetidamente sobre a base de desenvolvimento.

## Reuniões diárias

| Data | Registo |
|---|---|
| 10/12 | Execução do M2 e M3 pelo Juciano, para recuperar o atraso da S4: backend (#53), frontend (#54), seed, testes, registos. Sem impedimentos técnicos. Banco em Docker a funcionar. |
| 11/12 | Sem trabalho planeado — o âmbito da sprint estava entregue. |
| 12/12 | Sem trabalho planeado. |
| 13/12 | Sprint encerrada com o âmbito entregue. Revisão e retrospectiva registadas abaixo. |

## Revisão da Sprint (10–13/12/2026)

**Demonstração.** Com a conta do seed, entrar na aplicação; consultar turmas e alunos;
registar um aluno; registar uma ocorrência com dois alunos e uma testemunha; filtrar por
turma e período; anular a ocorrência como coordenador. O perfil `EMPLOYEE` consulta e
registra ocorrências, mas não vê os formulários de escrita de turmas/alunos.

**Retorno do coordenador de turno.** Não há retorno registado; o PO representa-o, como o
enunciado permite.

**Backlog reordenado?** O M4 e o M5 continuam no backlog, fora da entrega. As issues #45–#48
fecham no merge para a `main`; a #49 fecha com este registo.

## Retrospectiva (10–13/12/2026)

| O que correu bem | O que correu mal | O que vamos mudar |
|---|---|---|
| M2 e M3 entregues com API e ecrã ligados, em vez de mocks. | O trabalho atrasou duas sprints e teve de ser feito fora da alocação planeada. | Não concentrar dois módulos num único developer sem plano de recurso. |
| 46 testes unitários e 22 e2e, com limpeza no fim; seed repetível. | A revisão ficou no autor: não houve segunda pessoa disponível. | Rever em pares, com um revisor diferente do autor, mesmo que seja o PO. |
| O registo diz o que não foi feito (M4/M5, revisão cruzada). | O quadro continua sem `Iteration` atribuída. | Fechar o quadro no dia 1, não no fim. |
| Erros da API com mensagens que explicam como corrigir. | `window.prompt` e navegação sem URL ficaram como dívida. | Trocar por diálogo próprio e router na próxima iteração. |

## Contribuições e revisões

| Membro | Contribuição na S5 | Revisão na S5 |
|---|---|---|
| Juciano | Backend (#53) e frontend (#54) do M2/M3, registos da S4 e S5 | — (os PRs foram revistos pelo próprio autor; o GitHub não permite autoaprovação) |
| Yuri | Registo da S4 e da S5 | — |
| Mayele | — (o #20 foi entregue na S4) | — |
| Pimba | — | — |

**Nota honesta.** O trabalho do M2/M3 estava atribuído ao Pimba (backend) e ao Mayele
(frontend). Não avançou nas datas previstas e foi executado pelo Juciano a 10/12 para garantir
a entrega. A autoria real dos commits é do Juciano; a atribuição planeada está em
[`sprint-4.md`](sprint-4.md). O critério «cada membro com contribuição e revisão» **não foi
cumprido nesta sprint** — fica registado como falha de processo.

## Medidas de fluxo (S5)

| Medida | Valor | Nota |
|---|---|---|
| **WIP máximo** | 2 PRs abertos em simultâneo | #53 e #54, ambos fechados no mesmo dia. |
| **Débito** | 4 itens concluídos (#45–#48) + #20 | M2 e M3 completos. |
| **Idade do item mais antigo em curso** | 3 dias (#45–#48) | Criados a 07/12, fechados a 10/12. |
| **Tempo de ciclo** | ≈ 1 dia (PR #53 e #54) | Abertos e mergeados a 10/12, depois de dois dias de trabalho concentrado. |

## Riscos e dívida assumida

1. **Revisão concentrada no autor.** Os PRs #53 e #54 foram revistos pelo próprio autor
   (comentário), porque não havia outra pessoa a revê-los no prazo. O critério de revisão
   cruzada não foi cumprido.
2. **Navegação sem URL.** As secções são estado em memória; recarregar volta a «Ocorrências».
3. **Diálogo de anulação** usa `window.prompt`; devia ser um diálogo próprio e acessível.
4. **M4 e M5 não entregues.** Medidas aplicadas e histórico do aluno continuam no backlog.
5. **Quadro desatualizado.** A `Iteration` das issues tem de ser atribuída à mão no Projects.

## Fecho

A etiqueta `sprint-5` aponta para o merge `devJuciano → main` que entrega os Módulos 2 e 3
(`Closes #45 #46 #47 #48`), com merge commit e sem squash.

```bash
git tag -a sprint-5 -m "Sprint 5 - turmas, alunos e ocorrencias ponta a ponta"
git push origin sprint-5
```
