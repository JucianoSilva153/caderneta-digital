# Sprint 4

**Datas:** 06/12/2026 – 09/12/2026 · **Semanas simuladas:** 7 e 8 · **Duração real:** 4 dias
**Estado:** em curso · **Etiqueta Git:** `sprint-4`
**Planeamento escrito a:** 07/12/2026 (2.º dia) — o fecho administrativo da Sprint 3 atrasou o arranque.

> **Nota de honestidade.** A Sprint 4 começou a 06/12 sem planeamento escrito nem backlog
> próprio. Este documento foi escrito a 07/12, já com trabalho iniciado (PR #41 do Mayele).
> Não se inventam reuniões: as dailies de 06/12 e 07/12 ficam registadas como não documentadas
> no dia, e as restantes são preenchidas à medida que acontecem.

## Ponto de partida (o que a Sprint 3 deixou)

| Módulo | Estado à entrada da S4 |
|---|---|
| M1 — Autenticação e perfis | API concluída (#16, #17, #18). **Falta o ecrã de login ligado à API (#20).** |
| M2 — Turmas e alunos | **Não iniciado.** Estava planeado para a S3 e não começou. |
| M3 — Ocorrências | **Não iniciado.** Estava planeado para a S3 e não começou. |
| M4 — Medidas aplicadas | Não iniciado. |
| M5 — Histórico do aluno | Não iniciado. |

**Replaneamento assumido.** A S3 fechou só a autenticação da API. Com duas sprints até à
entrega (13/12), o plano original (M2 e M3 na S3; M4 e M5 na S4) já não cabe. A S4 passa a
fechar o **percurso vertical** — login, turmas/alunos e ocorrências — e empurra M4 e M5 para a
S5. É um corte de âmbito do PO, registado aqui e não escondido.

## Objectivo da Sprint 4

Ter o **login a funcionar ponta a ponta** e os módulos de **turmas/alunos** e **ocorrências**
a funcionar na API e no ecrã, para que a aplicação deixe de ser só autenticação e passe a
guardar o dado de base do coordenador.

## Planeamento

| Item | Histórias / issues | Responsável | Tamanho | Estado à entrada |
|---|---|---|---|---|
| S4-01 Ligar o ecrã de login à API | #20 (S3-09) | Mayele | M | **Concluído a 07/12** — PR #41 mergeado (`7744b65`) |
| S4-02 Backend M2 — turnos, cursos, classes, turmas e alunos | H-01 a H-05 (RF-04 a RF-09), épico #23 · **issue #45** | Pimba | G | Por começar |
| S4-03 Frontend M2 — lista e formulários de turmas e alunos | H-03 a H-05 · **issue #46** | Mayele | M | Por começar |
| S4-04 Backend M3 — ocorrências, alunos associados, testemunhas e filtros | H-06 a H-09 (RF-10 a RF-13), épico #24 · **issue #47** | Pimba | G | Por começar |
| S4-05 Frontend M3 — lista e registo de ocorrência | H-06, H-09 · **issue #48** | Juciano | M | Por começar |
| S4-06 Testes e revisões cruzadas | Todos os itens acima | Todos | P | Transversal |
| S4-07 Registo da Sprint 4 | **issue #49** | Yuri (SM) | P | Este documento |

**Fora do âmbito da S4 (passa para a S5):** M4 — medidas aplicadas (épico #25), M5 — histórico do
aluno (épico #26), contactos com encarregados, relatórios e impressão. Se a S4 fechar cedo, o
M4 arranca ainda na S4; não é compromisso.

**Nota de quadro (manual).** As issues #45–#49 foram criadas a 07/12. Falta atribuí-las à
**Iteration Sprint 4** no GitHub Projects — a automação usada para o fecho não tem o âmbito
`read:project`. As #23 e #24 passam para a S4; as #25 e #26 para a S5.

## Dependências e ordem de execução

1. **#20 (Mayele)** — concluído. O PR #41 foi sincronizado com a `main` (merge `9cae706`),
   retargetado para `devJuciano` e mergeado a 07/12 (`7744b65`). O ecrã de login já fala com a
   API e valida a sessão em `GET /api/auth/profile`.
2. **M2 backend (Pimba)** é a base de tudo: sem turma não há aluno, sem aluno não há ocorrência.
   Tem de entrar primeiro (dias 1–2).
3. **M3 backend (Pimba)** depende do M2 (aluno e turma). Dias 3–4.
4. **Frontends (Mayele e Juciano)** podem começar pelos ecrãs e ligar à API à medida que os
   endpoints entram. Nenhum frontend espera pelo fim do backend para começar o desenho.

**Risco declarado.** O Pimba continua a ser a única pessoa no backend e leva dois módulos (M2 e
M3). O Mayele leva dois itens de frontend. Se o M2 backend não fechar até ao fim do dia 2
(08/12), o M3 backend passa para a S5 e a S4 fica com M2 completo + #20. Esta decisão é tomada
na daily de 08/12, não no fim da sprint.

## Fluxo de trabalho (obrigatório)

```
feat/<tema> ou fix/<tema>  →  PR para devJuciano  →  revisão  →  merge commit
devJuciano  →  PR para main  →  revisão  →  Create a merge commit (nunca squash)
```

- A issue só passa a **Done** no merge do PR, com `Closes #<n>` no corpo.
- Cada PR tem pelo menos **um comentário concreto** de quem revê.
- O PR #41 segue este fluxo: `devMayele` → **`devJuciano`** → `main`, com `Closes #20`.

## Critérios por membro (contribuição e revisão na S4)

| Membro | Contribuição na S4 | Revisão na S4 |
|---|---|---|
| Juciano (PO) | S4-05 frontend de ocorrências (#48) | Revê o backend do M2 (#45) |
| Yuri (SM) | S4-07 registo da sprint (#49) + apoio aos testes | Revê o frontend M2 (#46) |
| Pimba (Dev) | S4-02 (#45) e S4-04 (#47) backend | Revê o frontend M3 (#48) |
| Mayele (Dev) | S4-01 (#20, concluído) e S4-03 (#46) frontend M2 | Revê o backend M3 (#47) |

**Critérios em falta na S3 que a S4 tem de fechar:** o Pimba não reviu nenhum PR na S3 e o
Mayele não teve contribuição (o #20 foi cortado). Na S4 ambos têm item próprio e revisão
atribuída — se cumprirem, o critério fica fechado.

## Reuniões diárias

| Data | Registo |
|---|---|
| 06/12 | Sem registo escrito — início informal; o PR #41 foi aberto às 21:26. |
| 07/12 | Planeamento escrito neste documento. Daily a preencher. |
| 08/12 | A preencher. Ponto de decisão: M3 backend entra ou passa para a S5? |
| 09/12 | A preencher. Revisão da sprint e retrospectiva. |

## Definição de Pronto da sprint

- [ ] `npm test` e `npm run test:e2e` passam no backend.
- [ ] `tsc --noEmit` sem erros.
- [ ] A aplicação arranca seguindo o README (PostgreSQL 16 na porta 5434, migrações e seed).
- [ ] Login real pela API a partir do ecrã (não estático).
- [ ] CRUD de turmas e alunos com pesquisa por nome e número de processo.
- [ ] Registo de ocorrência com vários alunos, testemunhas e filtro por turma/data.
- [ ] Cada issue fechada só no merge, com `Closes #`.
- [ ] PR de fecho `devJuciano → main` revisto por quem não escreveu o código.

## Revisão da Sprint (09/12/2026)

A preencher no fim da sprint: demonstração, retorno do coordenador, backlog reordenado e
medidas de fluxo (WIP, débito, idade do item mais antigo, tempo de ciclo).

## Retrospectiva (09/12/2026)

A preencher no fim da sprint.

## Pendências para a Sprint 5

- M4 — medidas aplicadas (épico #25): medida ligada a ocorrência e aluno, estado de cumprimento.
- M5 — histórico do aluno (épico #26): linha temporal, filtro por período, impressão.
- Contactos com encarregados (H-15) e relatórios por turma (H-16), se houver tempo.
- Entrega final a **13/12/2026**.
