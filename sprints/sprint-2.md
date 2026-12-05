# Sprint 2

**Datas:** 28/11/2026 – 01/12/2026 · **Semanas simuladas:** 3 e 4
**Etiqueta Git:** `sprint-2` (a criar no fim)

## ⚠️ Impedimento

O dia 1 (28/11) não teve trabalho registado: a equipa reuniu-se pela primeira vez no
dia 2. A sprint fica com 3 dias úteis em vez de 4. Consequência assumida: o Módulo 2
(turmas e alunos) é transferido para a Sprint 3.

Dia 4 (01/12) Atraso na tarefa S2-03 (Diagrama de Casos de Uso): O atraso na conclusão desta tarefa provocou o adiamento de outras actividades que dependiam dela, afectando o progresso planeado da Sprint.

Dia 4 (01/12) As actividades S2-05 ( Registo de utilizadores com palavra-passe protegida), S2-06 (Login com JWT) e S2-07 (Controlo de acesso por perfil) não foram concluídas durante a Sprint 2, pelo que foram transferidas para a Sprint 3. A execução destas actividades dependia da conclusão do modelo de dados (S2-04). Apesar de o modelo de dados e a respectiva migração terem sido concluídos, o tempo restante da Sprint não foi suficiente para finalizar e validar as três funcionalidades. Além disso, o atraso na elaboração do Diagrama de Casos de Uso (S2-03) afectou o progresso inicialmente previsto.


## Objectivo da Sprint

Fechar o Product Backlog do produto mínimo (atores, requisitos, histórias com critérios
e casos de uso) e pôr a autenticação a funcionar ponta a ponta — API NestJS com JWT e
acesso por perfil — ligada ao ecrã de login em React.

## Planeamento (29/11/2026)

| Item | Responsável | Tamanho |
|---|---|---|
| S2-01 Requisitos: atores, perfis, RF e RNF | Juciano | M |
| S2-02 Histórias com critérios de aceitação | Juciano | M |
| S2-03 Diagrama de casos de uso | Yuri | M |
| S2-04 Modelo de dados completo | Pimba | M |
| S2-05 Registo de utilizadores (bcrypt) | Pimba | M |
| S2-06 Login com JWT | Pimba | M |
| S2-07 Controlo de acesso por perfil | Pimba | P |
| S2-08 Protótipo de interface (Stitch) | Mayele | M |
| S2-09 Ecrã de login ligado à API | Mayele | M |
| S2-10 Registo da Sprint 2 | Yuri | P |

**Risco declarado no planeamento:** o Pimba concentra 4 itens e é a única pessoa no
backend; S2-04 bloqueia S2-05, S2-06, S2-07 e S2-09.

**Estado no fecho (01/12):** S2-01 a S2-04 e S2-08 ficaram concluídos. S2-05, S2-06 e S2-07
**não** ficaram concluídos e passaram para a Sprint 3, onde o Pimba os executou (02–05/12);
a S2-09 também não foi concluída e ficou para a S3 (#20). Os identificadores `S2-xx` mantêm-se
por serem os originais — os três primeiros foram executados na Sprint 3 e a S2-09 continua
por executar.

## Reuniões diárias

| Data | Registo |
|---|---|
| 28/11 | Sem registo — equipa reuniu-se apenas a 29/11 (ver impedimento). |
| 29/11 | Ver abaixo. |
| 30/11 | Sem registo — equipa não reuniu-se e deu continuidades nas activadades anteriormente planificada. |
| 01/12 | Ver abaixo. |

### 29/11/2026

**Pimba (Developer)**
- Fiz: análise do modelo de dados; início do schema Prisma.
- Vou fazer: fechar S2-04 e correr a migração.
- Impedimentos: nenhum.

**Mayele (Developer)**
- Fiz: regresso à equipa; leitura do enunciado e do protótipo pretendido.
- Vou fazer: S2-08 — três ecrãs no Stitch (login, painel, ficha do aluno).
- Impedimentos: nenhum.

**Yuri (SM)**
- Fiz: configuração do quadro e criação das issues da Sprint 2.
- Vou fazer: `sprint-2.md` e S2-03 (casos de uso).
- Impedimentos: nenhum.

**Juciano (PO)**
- Fiz: ordenação do backlog e definição do Objectivo da Sprint.
- Vou fazer: S2-01 (requisitos) e S2-02 (histórias).
- Impedimentos: nenhum.

### 30/11/2026

**Pimba (Developer)**
- Fiz: revisão da PR do Yuri(SM)
- Vou fazer: fechar S2-04 e correr a migração, S2-07 -> Controlo de acesso por perfil, S2-06 -> Login com JWT.
- Impedimentos: Atraso em S2-03 impossibilitando o avanço da respectiva actividade.

**Mayele (Developer)**
- Fiz: sem novas actividades atribuídas neste dia.
- Vou fazer: S2-08 — três ecrãs no Stitch (login, painel, ficha do aluno), .
- Impedimentos: nenhum.

**Yuri (SM)**
- Fiz: sem novas actividades atribuídas neste dia.
- Vou fazer: `sprint-2.md` e S2-03 (casos de uso).
- Impedimentos: nenhum.

**Juciano (PO)**
- Fiz: sem novas actividades; S2-01 (requisitos) e S2-02 (histórias) já tinha sido concluída
- Vou fazer: aguardar ou apoiar nas próximas actividades, conforme a necessidade da equipa.
- Impedimentos: nenhum.

### 01/12/2026

**Pimba (Developer)**
- Fiz: fechar S2-04 e correr a migração, S2-05 -> Registo de utilizadores com palavra-passe protegida, S2-06 -> Login com JWT, S2-07 -> Controlo de acesso por perfil.
- Vou fazer: sem novas actividades 
- Impedimentos: Atraso na actividade S2-03 impossibilitando o avanço da respectiva actividade.

**Mayele (Developer)**
- Fiz: S2-08 — três ecrãs no Stitch (login, painel, ficha do aluno)atribuídas neste dia.
- Vou fazer: aguardar ou apoiar nas próximas actividades, conforme a necessidade da equipa.
- Impedimentos: nenhum.

**Yuri (SM)**
- Fiz:`sprint-2.md` e S2-03 (casos de uso) 
- Vou fazer: sem novas actividades.
- Impedimentos: nenhum.

**Juciano (PO)**
- Fiz: sem novas actividades; S2-01 (requisitos) e S2-02 (histórias) já tinha sido concluída
- Vou fazer: aguardar ou apoiar nas próximas actividades, conforme a necessidade da equipa.
- Impedimentos: nenhum.


### Contribuições e revisões

> **Correção de 05/12/2026 (Juciano, PO):** a tabela anterior punha na coluna «Revisões»
> os PRs da própria pessoa e atribuía ao Mayele o PR #1, que é do Yuri. A tabela abaixo foi
> refeita com os dados reais do GitHub — autor de cada PR e revisões submetidas em PRs de
> outros membros. Correção feita pelo Juciano para acelerar o fecho do registo; o SM valida
> e assume o documento.

| Membro | Contribuição (PRs próprios) | Revisões feitas (PRs de outros membros) |
|---|---|---|
| Juciano | [#27](https://github.com/JucianoSilva153/caderneta-digital/pull/27) S2-01 requisitos · [#28](https://github.com/JucianoSilva153/caderneta-digital/pull/28) S2-02 histórias | [#29](https://github.com/JucianoSilva153/caderneta-digital/pull/29) alterações pedidas · [#31](https://github.com/JucianoSilva153/caderneta-digital/pull/31) alterações pedidas · [#32](https://github.com/JucianoSilva153/caderneta-digital/pull/32) comentário · [#33](https://github.com/JucianoSilva153/caderneta-digital/pull/33) aprovado · [#34](https://github.com/JucianoSilva153/caderneta-digital/pull/34) aprovado |
| Yuri | [#29](https://github.com/JucianoSilva153/caderneta-digital/pull/29) S2-03 casos de uso · [#35](https://github.com/JucianoSilva153/caderneta-digital/pull/35) S2-10 registo da sprint | [#27](https://github.com/JucianoSilva153/caderneta-digital/pull/27) aprovado · [#28](https://github.com/JucianoSilva153/caderneta-digital/pull/28) aprovado |
| Pimba | [#32](https://github.com/JucianoSilva153/caderneta-digital/pull/32) aplicação inicial e modelo de dados · [#33](https://github.com/JucianoSilva153/caderneta-digital/pull/33) refinamento do modelo e dados iniciais | [#29](https://github.com/JucianoSilva153/caderneta-digital/pull/29) 3 comentários |
| Mayele | [#31](https://github.com/JucianoSilva153/caderneta-digital/pull/31) protótipo validado (merge na `devMayele`) · [#34](https://github.com/JucianoSilva153/caderneta-digital/pull/34) protótipo integrado na `main` (8 ecrãs) | [#35](https://github.com/JucianoSilva153/caderneta-digital/pull/35) alterações pedidas → aprovado |


### Acções de melhoria para a Sprint 3
- Distribuir melhor as tarefas, evitando concentrar demasiadas actividades num único membro.
- Identificar e acompanhar as dependências entre tarefas.

