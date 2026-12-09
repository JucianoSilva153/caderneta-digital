# Sprint 3

**Datas:** 06/12/2026 – 09/12/2026 · **Semanas simuladas:** 7 e 8 · **Duração real:** 4 dias
**Estado:** em fecho (05/12/2026) · **Etiqueta Git:** `sprint-3` (a criar no fim)


## Objectivo da Sprint

Consolidar e concluir a implementação do Módulo 2 — Turmas e Alunos — através da integração entre o backend e o frontend, garantindo o funcionamento dos respectivos CRUDs e o controlo de acesso por perfil. Em paralelo, avançar com a estrutura inicial do Módulo 3 — Ocorrências —, incluindo o registo, consulta, filtragem e associação de vários alunos, desde que as dependências do Módulo 2 sejam cumpridas.

A prioridade é entregar o Módulo 2 funcional e integrado. O avanço do Módulo 3 fica condicionado à conclusão e integração das tarefas necessárias do Módulo 2.

## Planeamento das actividades

### A. Pimba — Backend Módulo 2 (#45)

| ID | Actividade | Pré-requisito/Saída |
|---|---|---|
| A1 | Publicar o contrato da API: rotas, métodos, DTOs, perfis, erros e exemplos. | Permite a Mayele e Juciano começarem os ecrãs. |
| A2 | Confirmar/criar modelos Prisma de turno, curso, classe, turma e aluno; executar migração e seed com 1 turno, 2 cursos, 2 turmas e 5 alunos. | Permite testes manuais do frontend com dados reais. |
| A3 | CRUD de turnos, cursos, classes e turmas, com guards por perfil. | A2 concluída; frontend pode integrar turmas. |
| A4 | CRUD de alunos, pesquisa por nome/processo e processo único. | A3 concluída. |
| A5 | Corrigir a revisão do Juciano e fazer merge. | A4 e revisão concluídas; Mayele pode substituir os mocks pela API real. |

### B. Mayele — Frontend Módulo 2 (#46)

| ID | Actividade | Pré-requisito/Saída |
|---|---|---|
| B1 | Ler o contrato e o protótipo; criar páginas e cliente API com adaptador mock. | Ecrãs navegáveis sem backend. |
| B2 | Criar lista e formulário de turmas. | B1 concluída; turmas a funcionar com mock. |
| B3 | Criar lista, formulário e pesquisa de alunos, incluindo estados de erro. | B2 concluída; alunos a funcionar com mock. |
| B4 | #45 integrada; PR #46 até às 12h. | #45 integrada. |
| B5 | Corrigir a revisão do Yuri e fazer merge. | B4 e revisão concluídas; fecho da S4. |

### C. Pimba — Backend Módulo 3 (#47)

| ID | Actividade | Pré-requisito/Saída |
|---|---|---|
| C1 | Publicar o contrato das ocorrências. | A2 concluída; Juciano começa o ecrã de ocorrências. |
| C2 | Criar, listar e filtrar ocorrências e associar vários alunos. | A4 integrada; API utilizável. |
| C3 | Implementar testemunhas e intervenientes. | C2 concluída. |
| C4 | Corrigir a revisão da Mayele e fazer merge. | C3 e revisão concluídas; integração do #48. |

### D. Juciano — Frontend Módulo 3 (#48)

| ID | Actividade | Pré-requisito/Saída |
|---|---|---|
| D1 | Estruturar a lista e o formulário de ocorrência com mock e contrato. | Ecrã navegável. |
| D2 | Criar lista com filtros por turma/data e formulário com alunos e testemunhas. | D1 concluída; fluxo completo com mock. |
| D3 | Integrar a API real quando o #47 estiver integrado. | PR #48 | 
| D4 | Corrigir a revisão do Pimba e fazer merge. | D3 e revisão concluídas; fecho da S4. |

### E. Yuri — Scrum Master, processo, QA e fecho (#49)

| ID | Actividade | Saída |
|---|---|---|
| E1 | Actualizar o quadro: #20 e #45–#49 para Sprint 4; #23/#24 para S4; #25/#26 para S5. | Quadro coerente com o plano. |
| E2 | Registar as Daily Scrums de 08/12 e 09/12 no próprio dia | Registo real das reuniões. | Rever a PR #46 e deixar um comentário concreto. |
| E3 | Rever a PR #46 e deixar um comentário concreto. | PR revista e desbloqueada. |
| E4 |  Preparar e executar plano de testes: testes unitários, E2E, clone limpo pelo README, resoluções 360/1280px e teclado; guardar evidências | Evidências para a entrega. |
| E5 | Fechar sprint-4.md, incluindo revisão, retrospectiva e métricas de fluxo; criar a tag sprint-4 no commit final da main. | Sprint fechada. |

### F. Juciano — Product Owner, revisões e aceitação
| ID | Actividade | Saída |
|---|---|---|
| F1 | Confirmar o âmbito e a linha de corte na reunião; impedir abertura de trabalho fora do âmbito acordado. | Scope freeze. |
| F2 |  Rever a PR #45 (backend Módulo 2) | Pimba desbloqueado. |
| F3 | Rever a PR #49 (registo do Yuri). | Registo validado. | 
| F4 | Abrir PR final devJuciano → main, incluindo os Closes #20, #45, #46, #47, #48 e #49; garantir merge commit. | S4 na main. |
| F5 | Verificar o fecho da #20, os critérios da Definition of Done e se a tag aponta para o commit correcto. | Fecho verificável. |

## Reuniões diárias

| Data | Registo |
|---|---|
| 06/12 | Sem registo escrito. |
| 07/12 | Ver abaixo. |
| 08/12 | Sem registo escrito. |
| 09/12 | Sem registo escrito. |


## 07/12/2026

Planeamento e preparação da Sprint 4. Registar as actividades efectivamente realizadas pelos membros e a confirmação do âmbito.

## 08/12/2026

Não foram concluídas tarefas durante este dia. As actividades previstas continuaram em desenvolvimento, sem que nenhuma atingisse o estado de concluída.

Ponto de situação da equipa:

- As tarefas em andamento mantiveram-se em execução.

- Não houve novas tarefas concluídas para integrar.

- O progresso da Sprint continuou dependente da conclusão das actividades em curso e das respectivas revisões.

Impedimentos: A registar conforme os impedimentos efectivamente identificados pelos membros.

Próximo passo: Dar continuidade às tarefas pendentes, acompanhar as dependências entre backend e frontend e procurar evitar novos atrasos.