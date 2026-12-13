# Relatório de testes

**Versão:** 1.2 · **Data:** 13/12/2026 · **Responsável:** Juciano Silva (PO)
**Base:** `main` de 13/12/2026, com a revisão final: `GET /api/student/:id`, RN-02, anulação,
formulário multi-aluno, filtros de medidas e migrações de backfill.
**Documento irmão:** [manual do utilizador](manual-utilizador.md)

## 1. Âmbito

Este relatório cobre o **backend** (testes unitários e testes ponta a ponta de segurança), as
**migrações** e a **compilação** do frontend. Não cobre comportamento do frontend: não existem
testes de interface nem de componentes.

## 2. Ambiente

| Elemento | Valor |
|---|---|
| Sistema | Windows 11 |
| Node.js | 24.22.3 |
| Gestor de pacotes | npm |
| Base de dados | PostgreSQL 16 em Docker, `localhost:5434` (`docker-compose.yml`) |
| Test runner | Vitest 4.1.12 |
| Bundler | Vite 8.4.0 (backend) · Vite 5.4.21 (frontend) |
| Data da execução | 13/12/2026, 00:06 |

A pasta do projecto foi renomeada para `Lab2`, pelo que o Vitest já corre no caminho real.

## 3. Como executar

```bash
# Backend
cd backend
npx prisma migrate deploy     # aplica as migrações (inclui backfill de birthDate e ClassGroup)
npm run seed                  # conta de administrador
npm run seed:demo             # 3 perfis + turmas, alunos, ocorrências e medidas
npm test                      # unitários
npm run test:e2e              # ponta a ponta (precisa da base de dados)
npx tsc --noEmit
npx nest build

# Frontend
cd ../frontend
npm run build                 # tsc --noEmit && vite build
```

Pré-requisitos: `docker compose up -d`, `backend/.env` copiado de `.env.example` e `npm ci`.

## 4. Resultados globais

| Verificação | Ficheiros | Testes | Resultado |
|---|---|---|---|
| `npm test` (unitários) | 26 | **170** | ✅ 170/170 |
| `npm run test:e2e` (segurança) | 1 | **12** | ✅ 12/12 |
| `npx tsc --noEmit` | — | — | ✅ 0 erros |
| `npx nest build` | — | — | ✅ sem erros |
| `npm run build` (frontend) | — | — | ✅ 59 módulos, sem erros |
| `prisma migrate deploy` | 6 | — | ✅ aplicado numa base com dados, sem perda |

O `npm test` demora cerca de 10 s e o `test:e2e` cerca de 5 s.

## 5. Resultados por área

| Área | Ficheiros | Testes |
|---|---|---|
| Autenticação | 2 | 7 |
| Utilizadores | 2 | 12 |
| Segurança (JWT + perfis) | 1 | 12 |
| Alunos | 3 | 24 |
| Classes (class-group) | 3 | 18 |
| Turmas (grade) | 3 | 19 |
| Cursos | 3 | 18 |
| Turnos | 3 | 16 |
| Ocorrências | 3 | 31 |
| Medidas | 3 | 13 |
| **Total** | **26** | **170** |

Cada área tem, no mínimo, um teste de controller (delegação e perfis), um de service (regras e
erros) e um de DTO (validação).

## 6. O que está efectivamente coberto

- **Autenticação:** login válido e inválido, verificação da palavra-passe, emissão e leitura do
  JWT, perfil do utilizador autenticado.
- **Segurança (e2e):** 401 sem token, token inválido e token expirado; 403 por perfil em rotas
  `ADMIN` e `ADMIN`/`COORDINATOR`; acesso permitido ao login sem token.
- **CRUD escolar:** turnos, cursos, classes, turmas e alunos — criação, listagem, actualização,
  remoção, conflitos de unicidade e referências inexistentes.
- **Alunos:** pesquisa por nome, número de processo e turma; paginação; encarregados.
- **Ocorrências:** criação atómica com pelo menos um aluno (RN-02), associação de alunos,
  testemunhas, filtros por turma, aluno e datas; anulação com motivo obrigatório, com recusa de
  segunda anulação e de anulação por `EMPLOYEE`; validação de DTOs.
- **Medidas:** criação, transições de estado com auditoria (`MeasureAudit`), filtros por aluno,
  ocorrência e estado, leitura e validação de DTOs.
- **Migrações:** `birthYear` → `birthDate` com backfill e `Class` → `ClassGroup` por renomeação,
  verificadas numa base com alunos e turmas.

## 7. Cobertura dos requisitos não funcionais

| RNF | Como é verificado | Estado |
|---|---|---|
| RNF-04 Segurança | 12 testes e2e de 401/403 + unitários de hash e JWT | ✅ automático |
| RNF-08 Manutenibilidade | `tsc`, `nest build`, `vite build`, migrações versionadas | ✅ automático |
| RNF-06 Desempenho | — | ❌ não medido |
| RNF-01/02 Usabilidade e acessibilidade | — | ❌ sem verificação automática |
| RNF-03 Responsividade | — | ❌ verificação manual |
| RNF-05 Privacidade | — | ❌ revisão manual do seed |
| RNF-07 Portabilidade | — | ❌ instalação manual |

## 8. Limitações conhecidas

1. **Zero testes de frontend.** Nenhuma página é testada; a verificação é só de compilação.
2. **O e2e cobre apenas segurança.** Não há testes ponta a ponta de alunos, ocorrências ou
   medidas contra a base de dados; os fluxos foram verificados manualmente por HTTP.
3. **Sem relatório de cobertura** (`npm run test:cov` existe, mas não foi executado).
4. **Sem CI.** Nada corre automaticamente no GitHub; `.github` só tem o template de PR.
5. **Sem medição de desempenho** (RNF-06).

## 9. Defeitos conhecidos a 13/12/2026

1. **`GET /api/student/:id`** — estava partido (lia `@Param('name')` e chamava o service com
   dois argumentos). **Corrigido:** `@Param('id', ParseUUIDPipe)` e teste alinhado.
2. **Anulação de ocorrências** — **corrigida:** `PATCH /api/incident/:id/cancel`, motivo
   obrigatório, `canceledBy`, `status: REJECTED` e acção no detalhe.
3. **Interface de medidas** — **corrigida:** registo, consulta, estado e destaque de atraso na
   ocorrência e na ficha do aluno.
4. **Migrações destrutivas** — **corrigidas:** `birthDate` com backfill e `ClassGroup` por
   renomeação; aplicadas numa base com dados.
5. **Relatórios em dados fictícios** (`ReportsPage` + `features/dados/ficticios.ts`).
6. **Menus não variam por perfil** (RF-02): `NAVEGACAO` em `AppShell.tsx` é estática.
7. **RF-03 incompleto:** só é possível criar e listar contas; falta editar e desactivar.
8. **M5 sem API.** A ficha mostra ocorrências e medidas, mas não há endpoint de histórico
   consolidado.
9. **Ficheiro morto:** `frontend/src/components/features/incidents/dadosFicticios.ts` não é
   importado por ninguém.
10. **Filtros de estado e gravidade das ocorrências ignorados pelo backend.** O DTO aceita
    `status` e `severity`, mas o controller não os passa ao service; o filtro é feito no browser.
11. **Processo:** os PRs #62, #64 e #66 foram auto-mergeados; o #65 foi mergeado por quem não o
    escreveu, mas sem comentários de revisão registados.

## 10. Conclusão

O backend tem uma base de testes sólida e acima do que o enunciado exige: **170 unitários e 12
e2e**, todos verdes, com validação de DTOs, conflitos de base de dados e migrações seguras. A
compilação do backend e do frontend passa.

O **M3 e o M4 ficaram funcionais de ponta a ponta**: ocorrências com vários alunos, testemunhas
e anulação; medidas com estado, auditoria e integração no ecrã. Continuam em falta a interface
de **relatórios**, o **M5** e os testes de frontend; a avaliação de «software a funcionar»
depende ainda de verificação manual.
