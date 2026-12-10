# Sprint 5

**Datas:** 10/12/2026 – 13/12/2026 · **Semanas simuladas:** 9 e 10 · **Duração real:** 4 dias
**Estado:** encerrada a 13/12/2026 **sem itens do produto mínimo fechados** · **Etiqueta Git:** `sprint-5`
**Registo:** Yuri (SM) · **Execução registada por** Juciano (PO)

> **Contexto.** A Sprint 4 fechou só com o login ligado à API (#20). O Módulo 2 e o Módulo 3
> transitaram para esta sprint com os donos do plano: Pimba no backend (#45, #47), Mayele no
> frontend de turmas e alunos (#46) e Juciano no frontend de ocorrências (#48).
>
> **Resultado.** Só o #48 avançou, e ficou em dados fictícios. O #45, #46 e #47 continuam
> abertos. Este documento regista o que aconteceu, incluindo a correção de âmbito de 10/12.

## Objectivo da Sprint 5

Fechar o percurso vertical da aplicação — autenticação, turmas e alunos, ocorrências — com
API e ecrã ligados, até **13/12/2026**.

## Âmbito e resultado

| Item | Issue | Dono no plano | Resultado |
|---|---|---|---|
| S5-01 Backend do M2 | #45 | Pimba | **Não entregue** — sem trabalho |
| S5-02 Frontend do M2 | #46 | Mayele | **Não entregue** — sem trabalho |
| S5-03 Backend do M3 | #47 | Pimba | **Não entregue** — sem trabalho |
| S5-04 Frontend do M3 | #48 | Juciano | **Parcial** — ecrã completo em dados fictícios; falta a ligação à API |
| S5-05 Login ligado à API | #20 | Mayele | **Concluído na S4** (PR #41, `7744b65`) |
| S5-06 Registo da sprint | #49 | Yuri | **Concluído** — S4 no PR #56, S5 neste documento |
| S5-07 Quadro | — | Yuri | **Pendente** — `Iteration` a atribuir à mão no Projects |

O **#48 não fecha**: um dos critérios de aceitação é «sem dados simulados: lê e escreve na
API». Enquanto o #47 não existir, o ecrã não cumpre esse critério. As quatro issues do M2/M3
(#45–#48) ficam abertas.

**Fora do âmbito:** M4 — medidas aplicadas (#25) e M5 — histórico do aluno (#26). Sem entrega.

## Correção de âmbito a 10/12

A 10/12 foram abertos e mergeados dois PRs que **não deviam ter existido**:

- **#53** (`3076a19`) — backend dos M2 e M3, que era do Pimba;
- **#54** (`d9e31a7`) — frontend de turmas e alunos (do Mayele) mais ocorrências.

Justificação dada na altura: recuperar o atraso da S4. O efeito real foi outro: retirou ao
Pimba e ao Mayele o trabalho que lhes estava atribuído e deixou a equipa sem contribuições
próprias. O autor dos commits era o Juciano, não os donos das tarefas.

**Correção no mesmo dia (PR de revert).** O backend voltou ao estado da `sprint-3` — saíram
`backend/src/academic/`, `backend/src/incident/`, o `academic.e2e-spec.ts` e as linhas
acrescentadas ao `seed.ts`. Saíram também as páginas **Turmas** e **Alunos** e o cliente HTTP
do M2. O que ficou é apenas o #48, agora sobre dados fictícios.

O registo anterior desta sprint dava o M2 e o M3 como concluídos. Este substitui-o.

## O que ficou entregue

### Ecrã de ocorrências (#48, parcial)

- Lista de ocorrências com data, local, gravidade, descrição, alunos com papel e testemunhas.
- Filtros por turma e por período (de/até), com botão de limpeza.
- Registo com data, local, gravidade, descrição, **vários alunos** com papel por aluno
  (suspeito/vítima/testemunha) e testemunhas com ligação à escola.
- A turma de cada aluno é guardada **no momento da ocorrência** — não muda com transições.
- Anulação com motivo obrigatório, num formulário próprio dentro do cartão (sem `window.prompt`),
  visível apenas a `ADMIN` e `COORDINATOR`.
- Estados de erro e de sucesso anunciados (`role="alert"` / `role="status"`), aviso de que os
  dados são fictícios, estilos responsivos a 360 px e 1280 px.
- Dados em memória em `frontend/src/components/features/incidents/dadosFicticios.ts`: 2 turmas,
  5 alunos e 2 ocorrências. Recarregar repõe o estado inicial.

**O que falta para fechar o #48:** trocar as funções de `dadosFicticios.ts` por pedidos a
`/api/incidents`, que depende do #47. O ecrã já segue esse contrato.

### Verificação

| Verificação | Resultado |
|---|---|
| `npm test` (backend) | **31/31** em 5 ficheiros |
| `npm run test:e2e` (backend) | **12/12** (segurança: JWT e perfis) |
| `npx tsc --noEmit` (backend) | 0 erros |
| `npm run build` (frontend) | `tsc --noEmit` + `vite build` sem erros |
| `prisma migrate deploy` | sem migrações pendentes |

O frontend não tem testes automatizados: os 31 unitários e os 12 e2e são do backend, que
nesta sprint **não foi alterado**. O ecrã do #48 foi verificado com `tsc` e `vite build`, não
com testes de comportamento.

## Reuniões diárias

| Data | Registo |
|---|---|
| 10/12 | Abertura dos PRs #53 e #54 para o backend e frontend dos M2/M3. Ainda no mesmo dia, a correção de âmbito: os módulos eram do Pimba e do Mayele, os PRs foram revertidos e o #48 ficou em dados fictícios. |
| 11/12 | Sem trabalho registado. |
| 12/12 | Sem trabalho registado. |
| 13/12 | Sprint encerrada: registo, verificação e fecho. Nenhum item do produto mínimo fecha. |

## Revisão da Sprint (13/12/2026)

**Demonstração.** Com a conta do seed, entrar na aplicação e percorrer o ecrã de ocorrências:
filtrar por turma, registar uma ocorrência com dois alunos e uma testemunha, ver a lista
atualizada e anular como `ADMIN`. Os dados são fictícios e não saem do browser.

**Retorno do coordenador de turno.** Não há retorno registado; o PO representa-o.

**Backlog reordenado?** Sim: #45–#48 continuam abertos, com os donos do plano. O #25 e o #26
seguem no backlog. O #20 e o #49 estão fechados.

## Retrospectiva (10–13/12/2026)

| O que correu bem | O que correu mal | O que vamos mudar |
|---|---|---|
| O erro de âmbito foi detetado e corrigido no mesmo dia, antes de ficar como entrega. | Começou por se fazer o trabalho dos outros dois membros em vez de o cobrar. | Nenhum PR fora do dono da issue; se o dono não entrega, escala-se, não se substitui. |
| O ecrã do #48 ficou completo e testável, com anulação sem `window.prompt`. | Ficou em dados fictícios: sem a API do #47 não fecha o critério de aceitação. | Fazer backend e frontend do mesmo módulo na mesma ronda, com um só dono por camada. |
| A verificação do backend confirma que o revert não partiu nada (31 + 12 verdes). | Duas sprints seguidas sem entregar o M2/M3. | Reduzir o âmbito da sprint a um módulo por vez. |
| O registo diz o que não foi feito e porque foi revertido. | Revisão continua concentrada no autor; o quadro segue sem `Iteration`. | Fechar o quadro no dia 1 e pedir revisão a quem não escreveu o código. |

## Contribuições e revisões

| Membro | Contribuição na S5 | Revisão na S5 |
|---|---|---|
| Juciano | Ecrã de ocorrências (#48, em dados fictícios), correção de âmbito, registos da S4 e S5 | — (auto-revisão; o GitHub não permite autoaprovação) |
| Yuri | Registo da S5 (este documento) e o da S4 | — |
| Mayele | — | — |
| Pimba | — | — |

**Nota honesta.** Os PRs #53 e #54 foram escritos pelo Juciano sobre tarefas do Pimba e do
Mayele e foram revertidos. Com isso, **nenhum dos dois tem contribuição nesta sprint** e o
critério «cada membro com contribuição e revisão» volta a não ser cumprido. É a terceira
sprint seguida com esta falha; fica registado, não corrigido.

## Medidas de fluxo (S5)

| Medida | Valor | Nota |
|---|---|---|
| **WIP máximo** | 2 PRs abertos em simultâneo | #53 e #54, ambos revertidos no mesmo dia. |
| **Débito** | 0 itens fechados do produto mínimo | #48 parcial; #45, #46 e #47 sem entrega. |
| **Idade do item mais antigo em curso** | 6 dias (#45–#48) | Criados a 07/12, ainda abertos a 13/12. |
| **Tempo de ciclo** | < 1 dia | O PR de correção de âmbito foi aberto e mergeado a 10/12. |
| **Retrabalho** | 2 PRs revertidos | Trabalho feito fora do dono da tarefa. |

## Riscos e dívida assumida

1. **Produto mínimo incompleto.** Turmas, alunos e ocorrências não estão funcionais: o ecrã de
   ocorrências não tem API. As histórias H-01 a H-09 continuam por cumprir.
2. **Dados fictícios no ecrã.** O #48 demonstra o fluxo, mas não persiste nada. Fechá-lo exige
   o #47.
3. **Revisão concentrada no autor.** Não houve segunda pessoa a rever; o critério de revisão
   cruzada não foi cumprido.
4. **Quadro desatualizado.** A `Iteration` das issues tem de ser atribuída à mão no Projects.
5. **M4 e M5 não iniciados.** Medidas aplicadas (#25) e histórico do aluno (#26) seguem no
   backlog.

## Fecho

A etiqueta `sprint-5` aponta para o merge `devJuciano → main` que contém a correção de âmbito
e este registo. Não fecha issues de produto: o único item fechado é o registo (#49).

```bash
git tag -f -a sprint-5 -m "Sprint 5 - ecra de ocorrencias em dados ficticios; M2/M3 por entregar"
git push -f origin sprint-5
```
