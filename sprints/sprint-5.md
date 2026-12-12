# Sprint 5

**Datas:** 10/12/2026 – 13/12/2026 · **Semanas simuladas:** 9 e 10 · **Duração real:** 4 dias
**Estado:** em curso · actualizada a 12/12/2026 · fecha a 13/12/2026
**Registo:** Yuri (SM) · **Execução e actualização registada por** Juciano (PO) a 12/12

> **Contexto.** A Sprint 4 fechou só com o login ligado à API (#20). O Módulo 2 e o Módulo 3
> transitaram para esta sprint com os donos do plano: Pimba no backend (#45, #47), Mayele no
> frontend de turmas e alunos (#46) e Juciano no frontend de ocorrências (#48).
>
> **Resultado.** O #45 (backend do M2) foi entregue pelo Pimba e o #46 (frontend do M2) foi
> entregue pelo Mayele, ambos em 12/12. O #48 ficou completo em dados fictícios. O #47
> (backend do M3) não foi iniciado e é o que falta para fechar as ocorrências.
>
> **Correcção deste registo (12/12).** A versão anterior, fechada a 10/12, dizia «11/12 e
> 12/12 — sem trabalho registado» e dava o M2 e o M3 como não entregues. Isso deixou de ser
> verdade: entre 11 e 12/12 entraram 19 commits e dois PRs (#61 e #62). Este documento
> substitui essa versão.

## Objectivo da Sprint 5

Fechar o percurso vertical da aplicação — autenticação, turmas e alunos, ocorrências — com
API e ecrã ligados, até **13/12/2026**.

## Âmbito e resultado

| Item | Issue | Dono no plano | Resultado |
|---|---|---|---|
| S5-01 Backend do M2 | #45 | Pimba | **Entregue no código** — PR #62 (`7c4b356`); issue por fechar no GitHub |
| S5-02 Frontend do M2 | #46 | Mayele | **Parcial** — páginas de turmas, alunos e ficha prontas (PR #61), ainda em dados fictícios |
| S5-03 Backend do M3 | #47 | Pimba | **Não entregue** — sem trabalho |
| S5-04 Frontend do M3 | #48 | Juciano | **Parcial** — ecrã completo em dados fictícios; falta a ligação à API |
| S5-05 Login ligado à API | #20 | Mayele | **Concluído na S4** (PR #41, `7744b65`) |
| S5-06 Registo da sprint | #49 | Yuri | **Concluído** — S4 no PR #56; S5 neste documento (revisto a 12/12) |
| S5-07 Quadro | — | Yuri | **Pendente** — `Iteration` a atribuir à mão no Projects |

O **#45 está implementado mas não fechado**: os critérios de aceitação estão cobertos pelo
código e pelos testes, falta a revisão cruzada e o fecho da issue.

O **#46 e o #48 não fecham**: um dos critérios é «sem dados simulados: lê e escreve na API».
As páginas lêem de `frontend/src/components/features/dados/ficticios.ts` e de
`features/incidents/dadosFicticios.ts`; recarregar repõe o estado inicial. O #48 depende do
#47; o #46 depende de ligar as páginas aos módulos que o #45 já expõe.

**Fora do âmbito:** M4 — medidas aplicadas (#25) e M5 — histórico do aluno (#26). Têm apenas
ecrãs de demonstração em dados fictícios (`StudentRecordPage`, `ReportsPage`), sem backend.

## Correcção de âmbito a 10/12

A 10/12 foram abertos e mergeados dois PRs que **não deviam ter existido**:

- **#53** (`3076a19`) — backend dos M2 e M3, que era do Pimba;
- **#54** (`d9e31a7`) — frontend de turmas e alunos (do Mayele) mais ocorrências.

Justificação dada na altura: recuperar o atraso da S4. O efeito real foi outro: retirou ao
Pimba e ao Mayele o trabalho que lhes estava atribuído e deixou a equipa sem contribuições
próprias. O autor dos commits era o Juciano, não os donos das tarefas.

**Correção no mesmo dia (PR de revert, #59).** O backend voltou ao estado da `sprint-3` —
saíram `backend/src/academic/`, `backend/src/incident/`, o `academic.e2e-spec.ts` e as linhas
acrescentadas ao `seed.ts`. Saíram também as páginas **Turmas** e **Alunos** e o cliente HTTP
do M2. O que ficou é apenas o #48, agora sobre dados fictícios.

**O que a correção permitiu.** Ao contrário do que o registo de 10/12 dizia, o trabalho
recomeçou: o Pimba refez o backend do M2 na sua própria branch (`feat/m2-backend` → PR #62) e
o Mayele refez o frontend na `devMayele` (PR #61). Os donos das tarefas passaram a assinar o
próprio código e o revert deixou de ser uma perda.

## O que ficou entregue

### Backend do M2 (#45, Pimba) — PR #62

Cinco módulos NestJS com CRUD, validação de DTOs e controlo por perfil:

| Módulo | Rota base | Operações |
|---|---|---|
| Cursos | `/api/course` | `POST`, `GET`, `PATCH :id`, `DELETE :id` |
| Turnos | `/api/shift` | `POST`, `GET`, `PATCH :id`, `DELETE :id` |
| Classes | `/api/class` | `POST`, `GET`, `PATCH :id`, `DELETE :id` |
| Turmas | `/api/grade` | `POST`, `GET`, `PATCH :id`, `DELETE :id` |
| Alunos | `/api/student` | `POST`, `GET`, `GET search`, `GET :id`, `PATCH :id`, `DELETE :id` |

- Pesquisa de alunos por nome e número de processo (`GET /api/student/search`).
- Aluno com encarregado de educação (`CreateStudentParentDto`).
- Escrita restrita a `ADMIN` e `COORDINATOR`; leitura também aberta a `EMPLOYEE`.
- Três migrações: `birthYear` → `birthDate` no aluno, `Class` → `ClassGroup` (palavra
  reservada) e unicidade de telefone/e-mail do encarregado.
- **15 ficheiros de teste novos** (controllers, services e DTOs), além dos 5 que já existiam.

### Frontend do M2 (#46, Mayele) — PR #61

- `AppShell` com navegação e rotas próprias (`features/navegacao/useRota.ts`), substituindo
  a `Navbar` fixa.
- Páginas **Turmas** (`ClassesPage`), **Alunos** (`StudentsPage`) e **Ficha do aluno**
  (`StudentRecordPage`), com pesquisa, estados de erro/vazio e desenho responsivo.
- Páginas de **ocorrências** (`OccurrencesPage`, `NewOccurrencePage`, `OccurrenceDetailPage`)
  e **relatórios** (`ReportsPage`), com um conjunto único de dados fictícios
  (`features/dados/ficticios.ts`, ~500 linhas) e ícones próprios (`ui/Icone.tsx`).
- Actualização de `app.css`, `responsive.css`, `tokens.css`, `docs/frontend/componentes.md`
  e `docs/prototipo/decisoes.md`.
- **Fica por mergear:** 2 commits na `devMayele` (12/12) — limpeza de textos gerados por IA
  e ajustes no login (`24af1dc`, `81c247d`).

### Ecrã de ocorrências (#48, parcial, Juciano)

- Lista de ocorrências com data, local, gravidade, descrição, alunos com papel e testemunhas.
- Filtros por turma e por período (de/até), com botão de limpeza.
- Registo com data, local, gravidade, descrição, **vários alunos** com papel por aluno
  (suspeito/vítima/testemunha) e testemunhas com ligação à escola.
- A turma de cada aluno é guardada **no momento da ocorrência** — não muda com transições.
- Anulação com motivo obrigatório, num formulário próprio dentro do cartão (sem `window.prompt`),
  visível apenas a `ADMIN` e `COORDINATOR`.
- Estados de erro e de sucesso anunciados (`role="alert"` / `role="status"`), aviso de que os
  dados são fictícios, estilos responsivos a 360 px e 1280 px.

## Verificação

Executada a 12/12 sobre `7c4b356` (topo da `main`), numa cópia da pasta sem o carácter `#`
(ver nota no fim):

| Verificação | Resultado |
|---|---|
| `npm test` (backend) | **126/126** em **20 ficheiros** |
| `npm run test:e2e` (backend) | **12/12** (segurança: JWT e perfis) |
| `npx tsc --noEmit` (backend) | 0 erros |
| `npx nest build` (backend) | sem erros |
| `npm run build` (frontend) | `tsc --noEmit` + `vite build` sem erros (53 módulos) |
| `prisma migrate status` | 3 migrações novas **por aplicar** na base local (as 3 anteriores estão aplicadas) |

Os 126 testes são 95 novos desde a S4 (31 → 126) e cobrem os cinco módulos do M2. O frontend
continua **sem testes automatizados**: a verificação é `tsc` + `vite build`, não comportamento.

> **Nota de ambiente.** O caminho `…\Lab #2\` contém `#`, que o Vite interpreta como
> fragmento de URL. No sítio original o Vitest falha em todos os ficheiros com
> `Cannot find module '/src/…'`; a verificação acima foi feita numa cópia em
> `%TEMP%\caderneta-test`. A cópia local também não tinha `supertest` instalado, apesar de
> constar do `package.json`; foi instalado na cópia. Renomear a pasta para `Lab02` resolve os
> dois problemas de uma vez.

## Reuniões diárias

| Data | Registo |
|---|---|
| 10/12 | Abertura dos PRs #53 e #54 e, no mesmo dia, a correção de âmbito: os módulos eram do Pimba e do Mayele, os PRs foram revertidos e o #48 ficou em dados fictícios. |
| 11/12 | Pimba: módulos de turnos, turmas, cursos, classes e alunos no backend. Mayele: páginas de turmas, alunos e ocorrências no frontend. |
| 12/12 | Pimba: correções de turnos e turmas. Mayele: limpeza do login. Merges #61 (por Yuri) e #62 (pelo Pimba). Registo da sprint revisto com a verificação. |
| 13/12 | Fecho previsto: tag, quadro e balanço final. |

## Revisão da Sprint (12/12/2026, antecipada)

**Demonstração.** Com a conta do seed, entrar na aplicação e percorrer Turmas, Alunos, Ficha
do aluno, Ocorrências e Relatórios. Registar uma ocorrência com dois alunos e uma testemunha
e anulá-la como `ADMIN`. Demonstrar a API do M2 nos cinco módulos (`/api/course`, `/api/shift`,
`/api/class`, `/api/grade`, `/api/student`). Os ecrãs usam dados fictícios; a API do M2 é real.

**Retorno do coordenador de turno.** Não há retorno registado; o PO representa-o.

**Backlog reordenado?** Sim: o #47 passa a ser o próximo item (bloqueia o #48); o #46 passa a
«ligar as páginas à API»; o #45 fica à espera de revisão para fechar. O #25 e o #26 seguem no
backlog. O #20 e o #49 estão fechados.

## Retrospectiva (10–13/12/2026)

| O que correu bem | O que correu mal | O que vamos mudar |
|---|---|---|
| O erro de âmbito foi detetado e corrigido no mesmo dia, e os donos entregaram o trabalho nas suas branches. | Duas tentativas para o mesmo trabalho e dois PRs revertidos. | Nenhum PR fora do dono da issue; se o dono não entrega, escala-se, não se substitui. |
| O backend do M2 ficou com 95 testes novos e 126 verdes. | O backend do M3 (#47) não arrancou e bloqueia o ecrã de ocorrências. | Fechar o backend do M3 primeiro e só depois ligar o frontend. |
| O frontend ganhou navegação, cinco páginas e um desenho responsivo consistente. | Tudo o que não é login continua em dados fictícios. | Um módulo por sprint, de ponta a ponta, com o critério «sem dados simulados» à vista. |
| Os PRs #61 e #62 foram abertos pelos donos e o #61 foi mergeado por outra pessoa. | O #62 foi auto-mergeado, sem revisão de outra pessoa, e não há comentários de revisão registados. | Proibir auto-merge; cada PR tem um revisor nomeado antes de abrir. |

## Contribuições e revisões

| Membro | Contribuição na S5 | Revisão na S5 |
|---|---|---|
| Pimba | Backend do M2 — cinco módulos, três migrações, 15 ficheiros de teste (#45, PR #62) | — (auto-merge do #62) |
| Mayele | Frontend do M2 e do M3 — navegação e sete páginas (#46/#48, PR #61), mais 2 commits por mergear | — |
| Yuri | Merge do #61; diagrama de casos de uso; registo da sprint | Revisão do #61 (merge, sem comentários registados) |
| Juciano | Correcção de âmbito (#59), ecrã de ocorrências em dados fictícios (#48), registos da S4 e S5, verificação | — (auto-revisão; o GitHub não permite autoaprovação) |

**Nota honesta.** O critério «cada membro com contribuição e revisão» fica **parcialmente**
cumprido: há contribuição de três membros e uma revisão cruzada (Yuri no #61), mas o PR mais
volumoso (#62) foi auto-mergeado e não há comentários de revisão em nenhum PR.

## Medidas de fluxo (S5)

| Medida | Valor | Nota |
|---|---|---|
| **WIP máximo** | 2 PRs abertos em simultâneo | #61 e #62, ambos mergeados a 12/12. |
| **Débito** | 1 item entregue sem fechar (#45), 2 parciais (#46, #48), 1 não iniciado (#47) | O produto mínimo ainda não está funcional de ponta a ponta. |
| **Idade do item mais antigo em curso** | 5 dias (#45–#48) | Criados a 07/12, ainda abertos a 12/12. |
| **Tempo de ciclo** | #62 ~3 dias; #61 ~1 dia | Branch do Pimba desde 09/12; a do Mayele desde 11/12. |
| **Retrabalho** | 2 PRs revertidos (#53, #54) | Trabalho feito fora do dono da tarefa; recuperado depois pelos donos. |

## Riscos e dívida assumida

1. **M3 sem backend.** O #47 não existe; sem ele o #48 não fecha e as ocorrências não persistem.
2. **Frontend todo em dados fictícios.** M2, M3, M4 e M5 têm ecrãs, mas só o login fala com a
   API. É o maior desvio ao produto mínimo.
3. **Zero testes de frontend.** Não há testes de comportamento nas páginas novas; a verificação
   é só de compilação.
4. **Ambiente com `#` no caminho.** `npm test` e `vite` falham na pasta original; o problema é
   anterior a esta sprint e continua por resolver.
5. **Revisão fraca.** Auto-merge no #62; sem comentários de revisão registados.
6. **Quadro desatualizado.** A `Iteration` das issues tem de ser atribuída à mão no Projects.
7. **M4 e M5 não iniciados.** Medidas aplicadas (#25) e histórico do aluno (#26) seguem no
   backlog, apesar de já terem ecrãs de demonstração.

## Fecho

A etiqueta `sprint-5` ainda aponta para `65c8066` (merge do #60, antes do #61 e do #62). Depois
de este registo ser mergeado, deve ser movida para esse merge:

```bash
git tag -f -a sprint-5 -m "Sprint 5 - backend do M2 (PR #62), frontend do M2/M3 em dados ficticios (PR #61)"
git push -f origin sprint-5
```
