# Sprint 4

**Datas:** 06/12/2026 – 09/12/2026 · **Semanas simuladas:** 7 e 8 · **Duração real:** 4 dias
**Estado:** fechada · **Fecho administrativo:** 10/12/2026 · **Etiqueta Git:** `sprint-4`
**Registo:** Yuri (SM) · **Planeamento escrito a 07/12** e consolidado a 09–10/12.

> **Nota de honestidade.** A Sprint 4 começou a 06/12 sem planeamento escrito. O plano foi
> escrito a 07/12, já com o PR #41 aberto. Nos dias 08/12 e 09/12 **não foi concluída nenhuma
> tarefa**. O Módulo 2 e o Módulo 3, planeados para esta sprint, passaram para a Sprint 5 e
> foram executados a 10/12. Este registo não inventa dailies: onde não há registo, diz que
> não há.

## Objectivo da Sprint 4

Consolidar o Módulo 2 — turmas e alunos — com backend e frontend integrados e controlo de
acesso por perfil, e avançar com a estrutura inicial do Módulo 3 — ocorrências — incluindo
registo, consulta, filtragem e associação de vários alunos, **desde que o Módulo 2 ficasse
concluído**.

A prioridade era o Módulo 2 funcional e integrado. O Módulo 3 ficava condicionado às
dependências do Módulo 2.

## Ponto de partida

| Módulo | Estado à entrada da S4 |
|---|---|
| M1 — Autenticação e perfis | API concluída (#16, #17, #18). Falta o ecrã de login ligado à API (#20). |
| M2 — Turmas e alunos | Não iniciado. |
| M3 — Ocorrências | Não iniciado. |
| M4 — Medidas aplicadas | Não iniciado. |
| M5 — Histórico do aluno | Não iniciado. |

## Planeamento e resultado

| ID | Actividade | Responsável | Resultado na S4 |
|---|---|---|---|
| A1–A4 | Backend do M2: contrato, modelos/seed, CRUD de turnos/cursos/classes/turmas, CRUD de alunos e pesquisa | Pimba | **Não executado** — transitou para a S5 |
| A5 | Corrigir revisão e integrar o backend do M2 | Pimba | **Não executado** |
| B1–B5 | Frontend do M2: páginas e cliente com mock, turmas, alunos, integração com a API | Mayele | **Não executado** — transitou para a S5 |
| C1–C4 | Backend do M3: contrato, ocorrências, filtros, testemunhas e integração | Pimba | **Não executado** — transitou para a S5 |
| D1–D4 | Frontend do M3: lista, filtros, formulário e integração | Juciano | **Não executado** — transitou para a S5 |
| E1 | Quadro: #20 e #45–#49 na Sprint 4; #23/#24 na S4; #25/#26 na S5 | Yuri | Pendente — feito à mão no Projects |
| E2 | Dailies de 08/12 e 09/12 no próprio dia | Yuri | 08/12 registada; 09/12 sem registo |
| E3 | Revisão do #46 com comentário concreto | Yuri | Sem PR para rever |
| E4 | Plano de testes e evidências | Yuri | Transitou para a S5 |
| E5 | Fechar o `sprint-4.md` e criar a tag | Yuri | Concluído a 09–10/12 |
| F1–F5 | Âmbito, revisões, PR final e verificação | Juciano | PR final transitou para a S5 |
| S4-01 | Ecrã de login ligado à API (#20) | Mayele | **Concluído** — PR #41 mergeado a 07/12 (`7744b65`) |

**Desvio declarado.** O único item funcional entregue foi o #20. Os cinco itens do M2 e M3
(A a D) não começaram dentro da sprint. A linha de corte combinada — 08/12 às 16:00 — foi
ultrapassada sem decisão registada; o trabalho só arrancou a 10/12, já na S5.

## Reuniões diárias

| Data | Registo |
|---|---|
| 06/12 | Sem registo escrito. O PR #41 foi aberto às 21:26. |
| 07/12 | **Planeamento da S4.** Escrito o âmbito das actividades A a F, revisões cruzadas e linha de corte. O PR #41 foi sincronizado com a `main` e mergeado. |
| 08/12 | **Sem tarefas concluídas.** As actividades previstas continuaram em curso, sem nenhuma atingir o estado de concluída. Progresso dependente de trabalho por integrar e das revisões. |
| 09/12 | Sem registo escrito. |

**Nota honesta.** As dailies de 06/12 e 09/12 não existem. A de 08/12 regista explicitamente
que nada foi concluído. O trabalho visível no GitHub é a única fonte do que aconteceu.

## O que foi entregue

### PR #41 — ecrã de login ligado à API (#20) · Mayele · mergeado a 07/12

Substitui o `Login.tsx` estático por login real: `POST /api/auth/login`, validação do
formulário, mensagens de erro da API, guarda do token e validação da sessão em
`GET /api/auth/profile`. O ramo foi sincronizado com a `main` (`9cae706`), retargetado para
`devJuciano` e revisto antes do merge. `tsc` e `vite build` limpos.

### Documentação e processo (Juciano, 07/12)

| PR | Conteúdo |
|---|---|
| #42 | Fecho administrativo da S3: estado real, revisão em falta registada, «Rascunho» removido e tags `sprint-2`/`sprint-3` |
| #43 | Requisitos e diagramas alinhados com o código: `COORDINATOR`/`EMPLOYEE`, `argon2id`, PostgreSQL 16, campo `userType` |
| #44 | Links reais do repositório e do quadro, com o replaneamento da S4 |
| #50 | Plano da S4 ligado às issues #45–#49 |
| #51 | Revisões cruzadas distribuídas (autor ≠ revisor) |

### O que não foi entregue

- **#45** backend do M2, **#46** frontend do M2, **#47** backend do M3 e **#48** frontend do M3.
- **#49** registo da S4 — concluído fora da sprint, a 10/12, para fechar o registo.
- A integração do M2 no ecrã e a demonstração de turmas/alunos.

Todos passaram para a **Sprint 5**, com o âmbito e as dependências registados em
[`sprint-5.md`](sprint-5.md).

## Revisão da Sprint (09/12/2026)

**Demonstração possível.** Login real pela API: a conta do seed entra, credenciais erradas
devolvem 401. No frontend, o ecrã deixa de ser estático e valida a sessão ao recarregar.
Turmas, alunos e ocorrências **não têm código** nesta sprint — não havia nada para demonstrar.

**Retorno do coordenador de turno.** Não há retorno registado; o PO representa-o, como o
enunciado permite.

**Backlog reordenado?** Sim, no papel: o M2 e o M3 passaram para a S5 e o M4/M5 ficaram
condicionados. No quadro, a atribuição de `Iteration` continua pendente.

## Retrospectiva (09–10/12/2026)

| O que correu bem | O que correu mal | O que vamos mudar |
|---|---|---|
| O #20 ficou concluído e revisto: o login passou a falar com a API a sério. | A sprint não produziu o M2 nem o M3, que eram o objectivo. | Cada item da sprint tem de ter um PR aberto até ao fim do dia 2. |
| O plano da S4 ficou escrito, com responsáveis, dependências e linha de corte. | O plano existia, mas ninguém o executou; a linha de corte de 08/12 passou sem decisão. | A linha de corte é uma decisão registada na daily, não uma nota no documento. |
| A documentação ficou alinhada com o código (perfis, hashing, base de dados). | Duas dailies em falta (06/12 e 09/12) e nenhum registo de impedimentos. | Daily escrita no próprio dia, mesmo que seja «nada concluído». |
| As revisões cruzadas ficaram distribuídas antes do código existir. | O Pimba não teve contribuição nem revisão na S4. | O trabalho em atraso passa para a frente seguinte com dono explícito. |

**Desafio a vigiar:** *planear sem executar*. A S4 teve o plano mais detalhado até agora e o
pior resultado em entregas. O plano não substitui trabalho feito.

## Contribuições e revisões

| Membro | Contribuição na S4 | Revisão na S4 |
|---|---|---|
| Juciano | PRs #42, #43, #44, #50 e #51 (fecho da S3, alinhamento e plano da S4) | #41 revisto e mergeado |
| Mayele | #41 — ecrã de login ligado à API (#20), mergeado a 07/12 | — |
| Yuri | Registo da S4 (`sprint-4.md`), com as dailies de 07/12 e 08/12 | — |
| Pimba | — (backend do M2/M3 não iniciado) | — |

**Critérios por membro.** Juciano, Mayele e Yuri têm contribuição. Só o Juciano tem revisão.
O Pimba não tem contribuição nem revisão nesta sprint. Os dois critérios continuam em falta
para o Pimba e a revisão continua concentrada no Juciano — fica registado, não corrigido.

> **Correção de 14/12/2026.** A tabela e o parágrafo acima não coincidem com o GitHub, que mostra:
>
> - **Pimba:** quatro commits a 09/12 (`44c7407`, `97b52e0`, `f27d756`, `04b0c17`) com os módulos
>   de turnos e de turmas, e revisão do [#41](https://github.com/JucianoSilva153/caderneta-digital/pull/41) a 07/12 (2 comentários).
> - **Yuri:** revisões do [#40](https://github.com/JucianoSilva153/caderneta-digital/pull/40) (aprovado) e do [#41](https://github.com/JucianoSilva153/caderneta-digital/pull/41) a 07/12.
> - Fica em falta nesta sprint apenas a revisão do Mayele.
>
> Nas medidas abaixo, a idade de #45–#48 no fecho era de 2 dias (criadas a 07/12), e não de 6.

## Medidas de fluxo (S4)

| Medida | Valor | Nota |
|---|---|---|
| **WIP máximo** | não medido | O quadro não foi mantido com os itens da S4. |
| **Débito** | 1 item concluído (#20) | Merge do #41 a 07/12. |
| **Idade do item mais antigo em curso** | ≥ 6 dias (#45–#48) | Criados a 07/12 e sem trabalho até 10/12. |
| **Tempo de ciclo** | ≈ 23,5 h (PR #41) | 06/12 21:26 → 07/12 20:57. PRs de documentação: minutos. |

**Interpretação honesta.** O tempo de ciclo mede um PR, não uma sprint. O WIP não é zero:
é desconhecido, porque o quadro não refletiu o trabalho.

## Pendências para a Sprint 5

- **#45** backend do M2 e **#47** backend do M3.
- **#46** frontend do M2 e **#48** frontend do M3.
- **#49** registo da S4 — concluído a 10/12; o registo da S5 é o #49 sucessor.
- Atribuir a `Iteration` das issues #20, #45–#49, #23 e #24 (S4) e #25/#26 (S5) no Projects.
- Entrega final a **13/12/2026**.

## Fecho

A etiqueta `sprint-4` aponta para o merge deste registo na `main`
(`docs(sprint-4): fecha o registo da Sprint 4`). O estado de código da sprint é o de 07/12
(`e492469`): autenticação completa, login ligado à API e documentação alinhada.

```bash
git tag -a sprint-4 -m "Sprint 4 - login ligado a API; M2/M3 transitados para a S5"
git push origin sprint-4
```
