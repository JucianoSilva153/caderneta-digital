# Sprint 5

**Datas:** 10/12/2026 – 13/12/2026 · **Semanas simuladas:** 9 e 10 · **Duração real:** 4 dias
**Estado:** encerrada a 13/12/2026 · **Etiqueta Git:** `sprint-5` (a mover no fecho)
**Registo:** Yuri (SM) · **Execução e actualização registada por** Juciano (PO)

> **Contexto.** A Sprint 4 fechou só com o login ligado à API (#20). O M2 e o M3 transitaram
> para esta sprint com Pimba no backend (#45/#47), Mayele no frontend de turmas e alunos (#46)
> e Juciano no frontend de ocorrências (#48).
>
> **Resultado.** O M1–M4 ficaram funcionais de ponta a ponta, o backend do M5 ficou pronto e o
> frontend ganhou gestão escolar, criação de alunos, menus por perfil e relatórios reais. Ficam
> por ligar ao ecrã os contactos/reuniões, o histórico consolidado e a gestão de utilizadores.

## Objectivo da Sprint 5

Fechar o percurso vertical da aplicação — autenticação, turmas e alunos, ocorrências — com API
e ecrã ligados, até **13/12/2026**.

## Âmbito e resultado

| Item | Issue | Dono no plano | Resultado |
|---|---|---|---|
| Backend do M2 | #45 | Pimba | **Concluído** — PR #62; 5 módulos, 3 migrações |
| Frontend do M2 | #46 | Mayele | **Concluído** — lista, pesquisa, criação/edição de alunos e gestão escolar |
| Backend do M3 | #47 | Pimba | **Concluído** — PR #64; revisão acrescentou RN-02, leitura para `EMPLOYEE` e anulação |
| Frontend do M3 | #48 | Juciano | **Concluído** — multi-aluno, testemunhas, data e anulação |
| Login ligado à API | #20 | Mayele | **Concluído na S4** (PR #41) |
| Registo da sprint | #49 | Yuri | **Concluído** |
| Quadro | — | Yuri | **Pendente** — `Iteration` a atribuir no Projects |
| Medidas aplicadas | #25 | Pimba/Juciano | **Concluído** — backend (PR #66), filtros, auditoria e interface |
| Histórico do aluno | #26 | Pimba | **Concluído** — API e ficha com histórico consolidado |
| Contactos e reuniões | extras | Pimba | **Concluído** — API e registo/consulta na ficha |
| Relatórios | RF-19 | Pimba/Mayele | **Concluído** — `/report/summary` e `/reports/classes`, página real e CSV |
| Gestão escolar | RF-04–07 | Mayele | **Concluído** — cursos, classes/graus e turnos |
| Menus por perfil | RF-02 | Mayele | **Concluído** |

**Fora do âmbito entregue:** a gestão de utilizadores no ecrã (RF-03) e a criação de turmas na
interface (existe na API).

## Correcção de âmbito a 10/12

Os PRs #53 e #54 foram abertos com trabalho do Pimba e do Mayele e revertidos no mesmo dia
(PR #59). A equipa voltou a dividir o trabalho por dono e o produto foi recuperado entre 11 e
13/12.

## O que ficou entregue

### Backend

- **M2:** cursos, turnos, classes, turmas e alunos, com pesquisa e encarregados.
- **M3:** ocorrências com criação atómica de alunos (RN-02), testemunhas, filtros e anulação.
- **M4:** medidas com estado, prazo, atraso e auditoria.
- **M5:** histórico individual do aluno.
- **Extras:** contactos, reuniões, associação de encarregados, contagem de medidas em atraso.
- **Relatórios:** resumo com KPIs e relatório por turma/período.

### Frontend

- Login e menus filtrados por perfil.
- Turmas, alunos, pesquisa, ficha e criação/edição de aluno com encarregado.
- Gestão escolar (cursos, classes/graus e turnos) para `ADMIN`.
- Ocorrências multi-aluno, testemunhas, data, filtros e anulação com motivo.
- Medidas registadas e acompanhadas na ocorrência e na ficha, com destaque de atraso.
- Relatórios reais com exportação CSV.

### Migrações

- `birthYear` → `birthDate` com backfill.
- `Class` → `ClassGroup` por renomeação, sem perder turmas nem alunos.

## Verificação

| Verificação | Resultado |
|---|---|
| `npm test` (backend) | **213/213** em 39 ficheiros |
| `npm run test:e2e` | **12/12** |
| `npx tsc --noEmit` + `nest build` | 0 erros |
| `npm run build` (frontend) | 64 módulos, sem erros |
| `prisma migrate deploy` | 7/7 numa base com dados |
| `seed` + `seed:demo` | base nova com 3 perfis e demo completa |

Verificação HTTP: `/report/summary` responde 200 aos três perfis; `/reports/classes` responde a
`ADMIN`; `EMPLOYEE` lê ocorrências e medidas e recebe 403 ao anular. Detalhe em
[relatório de testes](../docs/relatorio-testes.md).

## Reuniões diárias

| Data | Registo |
|---|---|
| 10/12 | Abertura dos PRs #53/#54 e correcção de âmbito no mesmo dia. |
| 11/12 | Pimba: backend do M2. Mayele: páginas de turmas, alunos e ocorrências. |
| 12/12 | Pimba: API de ocorrências, seed e medidas. Mayele: ligação à API. Juciano: revisão, RN-02, anulação e registo. |
| 13/12 | Pimba: M5, contactos, reuniões e relatórios. Mayele: gestão escolar, aluno, menus e relatórios. Juciano: revisão, interface M4, migrações, manual e integração. |

## Revisão da Sprint (13/12/2026)

**Demonstração.** Entrar com `coordenador.demo@caderneta.test` / `demo12345`: Turmas, Alunos,
Ficha, Ocorrências, Relatórios. Registar ocorrência com dois alunos e uma testemunha, anular
com motivo, registar medida e mudá-la para «Cumprida». Como `ADMIN`, abrir Gestão escolar.
Como `funcionario.demo@caderneta.test`, confirmar que Turmas/Gestão não aparecem e que as
ocorrências e medidas são só de leitura.

**Retorno do coordenador de turno.** Não há retorno registado; o PO representa-o.

**Backlog reordenado?** Sim: ficam a interface de contactos/reuniões, o histórico consolidado e
a gestão de utilizadores. O resto do produto mínimo está entregue.

## Retrospectiva (10–13/12/2026)

| O que correu bem | O que correu mal | O que vamos mudar |
|---|---|---|
| A correcção de âmbito funcionou e o produto fechou. | Duas tentativas para o mesmo trabalho e dois PRs revertidos. | Nenhum PR fora do dono da issue. |
| O backend passou de 31 para 213 testes. | O frontend do Mayele ficou baseado numa `main` antiga e exigiu integração manual. | Sincronizar com a `main` antes de começar e abrir PR cedo. |
| As migrações destrutivas foram corrigidas antes da entrega. | A revisão continuou concentrada no autor e houve auto-merges. | Proibir auto-merge e nomear revisor antes de abrir. |
| A demo cobre os cinco módulos e os três perfis. | Contactos, reuniões e histórico ficaram sem interface. | Fechar o vertical completo, não só o backend. |

## Contribuições e revisões

| Membro | Contribuição na S5 | Revisão na S5 |
|---|---|---|
| Pimba | Backend do M2, M3, M4, M5, contactos, reuniões e relatórios; seed de demonstração | — |
| Mayele | Frontend do M2/M3, gestão escolar, aluno, menus por perfil, relatórios e CSV | — |
| Juciano | Revisão do M3/M4, RN-02, anulação, migrações, manual, relatório e integração | Revisão do #47 e do #66 |
| Yuri | Registos da S4/S5, diagrama de casos de uso | Merge do #68 |

> **Correção de 14/12/2026.** Segundo o GitHub, as revisões formais da S5 foram: Yuri no
> [#61](https://github.com/JucianoSilva153/caderneta-digital/pull/61), Pimba no [#65](https://github.com/JucianoSilva153/caderneta-digital/pull/65) (9 comentários) e Mayele no [#71](https://github.com/JucianoSilva153/caderneta-digital/pull/71) (aprovado). As revisões do
> Juciano referidas na tabela não têm registo formal no GitHub.

**Nota honesta.** Há contribuição dos quatro, mas a revisão cruzada formal continua fraca e os
PRs #62, #64 e #66 foram auto-mergeados.

## Medidas de fluxo (S5)

| Medida | Valor | Nota |
|---|---|---|
| **WIP máximo** | 2 PRs abertos em simultâneo | #61/#62, depois #64/#66. |
| **Débito** | 3 interfaces em falta | Contactos/reuniões, histórico e utilizadores. |
| **Idade do item mais antigo em curso** | 6 dias (#26) | Criado a 07/12. |
| **Tempo de ciclo** | #62 ~3 dias; #64/#66 < 1 dia | Trabalho concentrado em 11–13/12. |
| **Retrabalho** | 2 PRs revertidos + 1 integração manual | Frontend do Mayele baseado em `main` antiga. |

## Riscos e dívida assumida

1. **Duas interfaces em falta:** gestão de utilizadores (RF-03) e criação de turmas.
2. **Dois endpoints de relatórios** (`/report/summary` e `/reports/classes`) a unificar.
3. **Zero testes de frontend** e sem CI.
4. **Lint:** 2 warnings em `student-history`.
5. **`seed:demo`** não é idempotente com cursos de mesmo nome e `id` diferente.
6. **Quadro desatualizado:** `Iteration` por atribuir.

## Adenda — trabalho após o fecho (14/12/2026)

O registo acima descreve o estado a 13/12; só lhe foi acrescentada a nota de correção das revisões.
Depois do fecho:

- **RF-03 concluído:** `PATCH /api/users/:id` e ecrã **Utilizadores** (criar, editar, desativar e
  reativar contas).
- **RN-07 cumprida:** desativar uma conta termina a sessão de imediato.
- **Correção ao registo:** a criação e edição de turmas (RF-07) já existia no ecrã **Turmas**; foi
  indicada como em falta por engano.
- **Defeitos corrigidos e capturas do manual:** ver
  [relatório de testes](../docs/relatorio-testes.md), secção 9.
- **Testes:** 227 unitários e 17 e2e; lint sem avisos.

## Fecho

A etiqueta `sprint-5` ainda aponta para `65c8066`. Depois de a integração do frontend entrar na
`main`, deve ser movida para esse merge:

```bash
git tag -f -a sprint-5 -m "Sprint 5 - M1-M5 no backend, M1-M4 no ecra, gestao escolar e relatorios"
git push -f origin sprint-5
```
