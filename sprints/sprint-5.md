# Sprint 5

**Datas:** 10/12/2026 – 13/12/2026 · **Semanas simuladas:** 9 e 10 · **Duração real:** 4 dias
**Estado:** encerrada a 13/12/2026 · **Etiqueta Git:** `sprint-5` (a mover no fecho)
**Registo:** Yuri (SM) · **Execução e actualização registada por** Juciano (PO)

> **Contexto.** A Sprint 4 fechou só com o login ligado à API (#20). O Módulo 2 e o Módulo 3
> transitaram para esta sprint com os donos do plano: Pimba no backend (#45, #47), Mayele no
> frontend de turmas e alunos (#46) e Juciano no frontend de ocorrências (#48).
>
> **Resultado.** O M2, o M3 e o M4 ficaram funcionais de ponta a ponta. O M5 não foi entregue.
> O trabalho entrou quase todo entre 11 e 13/12, depois da correcção de âmbito de 10/12.

## Objectivo da Sprint 5

Fechar o percurso vertical da aplicação — autenticação, turmas e alunos, ocorrências — com API
e ecrã ligados, até **13/12/2026**.

## Âmbito e resultado

| Item | Issue | Dono no plano | Resultado |
|---|---|---|---|
| S5-01 Backend do M2 | #45 | Pimba | **Concluído** — PR #62; 5 módulos, 3 migrações e 15 ficheiros de teste |
| S5-02 Frontend do M2 | #46 | Mayele | **Concluído** — turmas, alunos e ficha ligados à API |
| S5-03 Backend do M3 | #47 | Pimba | **Concluído** — PR #64; revisão de Juciano acrescentou RN-02, leitura para `EMPLOYEE` e anulação |
| S5-04 Frontend do M3 | #48 | Juciano | **Concluído** — multi-aluno, testemunhas, data e anulação |
| S5-05 Login ligado à API | #20 | Mayele | **Concluído na S4** (PR #41, `7744b65`) |
| S5-06 Registo da sprint | #49 | Yuri | **Concluído** — S4 no PR #56; S5 neste documento |
| S5-07 Quadro | — | Yuri | **Pendente** — `Iteration` a atribuir à mão no Projects |
| S5-08 Medidas aplicadas | #25 | ninguém → Pimba/Juciano | **Concluído** — backend do Pimba (PR #66), filtros e interface de Juciano |
| S5-09 Histórico do aluno | #26 | ninguém → Pimba | **Não entregue** — começado, sem commits |

**Fora do âmbito entregue:** o histórico consolidado do aluno (M5) e os relatórios, que
continuam em dados fictícios. O M4 entrou por decisão da equipa a 12/12, quando ficou claro que
o Pimba já o tinha começado.

## Correcção de âmbito a 10/12

A 10/12 foram abertos e mergeados dois PRs que **não deviam ter existido**:

- **#53** (`3076a19`) — backend dos M2 e M3, que era do Pimba;
- **#54** (`d9e31a7`) — frontend de turmas e alunos (do Mayele) mais ocorrências.

O autor dos commits era o Juciano, não os donos das tarefas. O revert (PR #59) devolveu o
backend ao estado da `sprint-3` e deixou apenas o #48 em dados fictícios. A partir daí, cada
dono refez o seu trabalho na própria branch — e foi isso que permitiu chegar a 13/12 com o
M2, o M3 e o M4 a funcionar.

## O que ficou entregue

### Backend do M2 (#45, Pimba) — PR #62

Cinco módulos NestJS com CRUD, validação e controlo por perfil: cursos, turnos, classes,
turmas e alunos, com pesquisa por nome/processo e encarregados. Três migrações:
`birthYear` → `birthDate`, `Class` → `ClassGroup` e unicidade de telefone/e-mail do encarregado.

### Backend do M3 (#47, Pimba) e revisão

O Pimba entregou o registo de ocorrências, associação de alunos, testemunhas e filtros. A
revisão de Juciano fechou três buracos:

- **RN-02 imposta no servidor:** a ocorrência é criada atomicamente com pelo menos um aluno;
  sem alunos devolve 400 e não ficam registos órfãos;
- **leitura para `EMPLOYEE`:** quem regista uma ocorrência passa a poder vê-la;
- **anulação:** `PATCH /api/incident/:id/cancel`, com motivo obrigatório, `canceledBy` e
  `status: REJECTED`; segunda anulação dá 409.

### Frontend do M2/M3 (#46/#48, Mayele e Juciano)

Navegação própria (`#/ocorrencias`, `#/alunos`, `#/turmas`, `#/relatorios`) e cliente HTTP em
`features/api/`. O formulário de ocorrência passou a aceitar **vários alunos com papel**,
**testemunhas com ligação à escola** e **data escolhida**, e o detalhe tem anulação com motivo
para `ADMIN`/`COORDINATOR`.

### Medidas aplicadas (#25, Pimba e Juciano)

Backend com estado (`PENDING`/`FULFILLED`/`UNFULFILLED`), prazo, destaque de atraso e auditoria
(`MeasureAudit`), mais filtros por aluno, ocorrência e estado. No frontend, a medida é
registada e consultada na ocorrência e na ficha do aluno.

### Migrações seguras

As migrações 4 e 5 eram destrutivas: `DROP COLUMN "birthYear"` + `ADD "birthDate" NOT NULL`
falhava com alunos, e `Class` era apagada e recriada vazia. Foram reescritas para **backfill**
e **renomeação**, e aplicadas numa base com dados sem perda.

## Verificação

| Verificação | Resultado |
|---|---|
| `npm test` (backend) | **170/170** em 26 ficheiros |
| `npm run test:e2e` | **12/12** (segurança) |
| `npx tsc --noEmit` + `nest build` | 0 erros |
| `npm run build` (frontend) | 59 módulos, sem erros |
| `prisma migrate deploy` | aplicado numa base com alunos e turmas, sem perda |
| `seed` + `seed:demo` | base reposta de zero com 3 perfis e dados de demonstração |

Verificação HTTP manual: `EMPLOYEE` lê ocorrências e medidas; cria ocorrência com 2 alunos e 1
testemunha; recebe 400 sem alunos e 403 ao anular ou criar medidas; `COORDINATOR` anula e
muda o estado da medida. Detalhe em [relatório de testes](../docs/relatorio-testes.md).

## Reuniões diárias

| Data | Registo |
|---|---|
| 10/12 | Abertura dos PRs #53/#54 e correcção de âmbito no mesmo dia. O #48 fica em dados fictícios. |
| 11/12 | Pimba: backend do M2 (turnos, turmas, cursos, classes, alunos). Mayele: páginas de turmas, alunos e ocorrências. |
| 12/12 | Pimba: API de ocorrências, seed de demonstração e backend de medidas. Mayele: ligação à API. Juciano: revisão do #47, RN-02, anulação e registo. |
| 13/12 | Fecho: interface de medidas, migrações seguras, verificação final e tag. |

## Revisão da Sprint (13/12/2026)

**Demonstração.** Entrar com `coordenador.demo@caderneta.test` / `demo12345`, percorrer
Turmas, Alunos, Ficha, Ocorrências e Relatórios. Registar uma ocorrência com dois alunos e uma
testemunha, abrir o detalhe, registar uma medida e mudá-la para «Cumprida», anular a ocorrência
com motivo. Repetir com `funcionario.demo@caderneta.test`: vê ocorrências e medidas, mas recebe
403 ao anular ou criar medidas.

**Retorno do coordenador de turno.** Não há retorno registado; o PO representa-o.

**Backlog reordenado?** Sim: o M5 (#26) e os relatórios ficam como próximos itens; o #45–#48 e
o #25 podem fechar depois da revisão. O #20 e o #49 estão fechados.

## Retrospectiva (10–13/12/2026)

| O que correu bem | O que correu mal | O que vamos mudar |
|---|---|---|
| A correcção de âmbito funcionou: os donos refizeram o trabalho e o produto fechou. | Duas tentativas para o mesmo trabalho e dois PRs revertidos. | Nenhum PR fora do dono da issue; se o dono não entrega, escala-se, não se substitui. |
| O backend passou de 31 para 170 testes e o M3/M4 ficaram cobertos. | O M5 não arrancou e os relatórios continuam fictícios. | Fechar um módulo por vez, com backend, interface e testes na mesma ronda. |
| As migrações destrutivas foram detectadas e corrigidas antes da entrega. | A revisão continuou concentrada no autor e houve auto-merges. | Proibir auto-merge; cada PR tem revisor nomeado antes de abrir. |
| A equipa entregou o produto mínimo com uma demo guiada. | O quadro continua sem `Iteration` e o frontend não tem testes. | Fechar o quadro no dia 1 e acrescentar testes de interface. |

## Contribuições e revisões

| Membro | Contribuição na S5 | Revisão na S5 |
|---|---|---|
| Pimba | Backend do M2 (#45), backend do M3 (#47), backend de medidas (#25), seed de demonstração | — |
| Mayele | Frontend do M2/M3 ligado à API (#46/#48) | — |
| Juciano | Revisão do #47 (RN-02, `EMPLOYEE`, anulação), formulário multi-aluno, interface de medidas, migrações, README e relatório | Revisão do #47 e do #66 |
| Yuri | Registo da S5 e da S4; diagrama de casos de uso | Merge do #61 |

**Nota honesta.** O critério «cada membro com contribuição e revisão» fica cumprido de forma
parcial: há contribuição dos quatro, mas a revisão cruzada formal continua fraca e os PRs #62,
#64 e #66 foram auto-mergeados.

## Medidas de fluxo (S5)

| Medida | Valor | Nota |
|---|---|---|
| **WIP máximo** | 2 PRs abertos em simultâneo | #61 e #62 a 12/12; depois #64 e #66. |
| **Débito** | 2 itens em falta | M5 e relatórios; todo o resto do produto mínimo foi entregue. |
| **Idade do item mais antigo em curso** | 6 dias (#26) | Criado a 07/12, ainda aberto. |
| **Tempo de ciclo** | #62 ~3 dias; #64 e #66 < 1 dia | Trabalho concentrado entre 11 e 12/12. |
| **Retrabalho** | 2 PRs revertidos (#53, #54) | Recuperado depois pelos donos. |

## Riscos e dívida assumida

1. **M5 sem backend.** A ficha mostra ocorrências e medidas, mas não há histórico consolidado.
2. **Relatórios fictícios.** `ReportsPage` continua a ler de `features/dados/ficticios.ts`.
3. **Zero testes de frontend.** A verificação é `tsc` + `vite build` e inspecção manual.
4. **Revisão fraca.** Auto-merges e ausência de comentários de revisão nos PRs principais.
5. **Quadro desatualizado.** A `Iteration` das issues tem de ser atribuída no Projects.
6. **RF-02 e RF-03 incompletos.** Os menus não variam por perfil e as contas só se criam e
   listam; não há edição nem desactivação.

## Fecho

A etiqueta `sprint-5` ainda aponta para `65c8066` (merge do #60). Depois de este registo ser
mergeado na `main`, deve ser movida para esse merge:

```bash
git tag -f -a sprint-5 -m "Sprint 5 - M2, M3 e M4 funcionais; M5 e relatorios por entregar"
git push -f origin sprint-5
```
