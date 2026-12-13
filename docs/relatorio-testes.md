# Relatório de testes

**Versão:** 1.4 · **Data:** 13/12/2026 · **Responsável:** Juciano Silva (PO)
**Base:** `integration/s5-frontend` + contactos/reuniões e intervenientes na interface: M1–M5,
relatórios, migrações de backfill e 7 migrações aplicadas.
**Documento irmão:** [manual do utilizador](manual-utilizador.md)

## 1. Âmbito

Este relatório cobre o **backend** (unitários e e2e de segurança), as **migrações** e a
**compilação** do frontend. Não cobre comportamento do frontend: não existem testes de
interface nem de componentes.

## 2. Ambiente

| Elemento | Valor |
|---|---|
| Sistema | Windows 11 |
| Node.js | 24.22.3 |
| Gestor de pacotes | npm |
| Base de dados | PostgreSQL 16 em Docker, `localhost:5434` |
| Test runner | Vitest 4.1.12 |
| Bundler | Vite 8.4.0 (backend) · Vite 5.4.21 (frontend) |
| Data da execução | 13/12/2026, 22:07 |

## 3. Como executar

```bash
cd backend
npx prisma migrate deploy
npm run seed && npm run seed:demo
npm test
npm run test:e2e
npx tsc --noEmit
npx nest build

cd ../frontend
npm run build
```

## 4. Resultados globais

| Verificação | Ficheiros | Testes | Resultado |
|---|---|---|---|
| `npm test` (unitários) | 39 | **213** | ✅ 213/213 |
| `npm run test:e2e` | 1 | **12** | ✅ 12/12 |
| `npx tsc --noEmit` | — | — | ✅ 0 erros |
| `npx nest build` | — | — | ✅ sem erros |
| `npm run build` (frontend) | — | — | ✅ 64 módulos, sem erros |
| `prisma migrate deploy` | 7 | — | ✅ base com dados, sem perda |

O `npm test` demora cerca de 16 s e o `test:e2e` cerca de 4 s.

## 5. Resultados por área

| Área | Ficheiros | Testes |
|---|---|---|
| Autenticação | 2 | 7 |
| Utilizadores | 2 | 12 |
| Segurança (JWT + perfis) | 1 | 12 |
| Alunos (inclui encarregados) | 3 | 34 |
| Classes (class-group) | 3 | 18 |
| Turmas (grade) | 3 | 19 |
| Cursos | 3 | 18 |
| Turnos | 3 | 16 |
| Ocorrências | 3 | 31 |
| Medidas | 3 | 15 |
| Contactos | 3 | 6 |
| Reuniões | 3 | 7 |
| Relatórios por turma (`/reports`) | 3 | 6 |
| Resumo de relatórios (`/report`) | 2 | 4 |
| Histórico do aluno | 2 | 8 |
| **Total** | **39** | **213** |

## 6. O que está coberto

- **Autenticação:** login, palavra-passe, JWT e perfil autenticado.
- **Segurança (e2e):** 401 sem/inválido/expirado; 403 por perfil; login público.
- **CRUD escolar:** cursos, turnos, classes, turmas e alunos; conflitos e referências.
- **Alunos:** pesquisa, paginação, encarregados e associação/remoção de encarregados.
- **Ocorrências:** criação atómica com alunos (RN-02), testemunhas, filtros, anulação.
- **Medidas:** criação, transições com auditoria, filtros e atraso.
- **Contactos e reuniões:** criação e validação de DTOs.
- **Relatórios:** resumo (`/report/summary`) e relatório por turma (`/reports/classes`).
- **Histórico:** `GET /students/:id/history`.
- **Migrações:** `birthDate` com backfill, `ClassGroup` por renomeação e `Meeting.summary`.
- **Interface:** ficha com histórico consolidado, contactos/reuniões e medidas; detalhe da
  ocorrência com adição de alunos e testemunhas; menus por perfil; gestão escolar; relatórios
  com CSV. Verificado manualmente por HTTP e build.

## 7. Requisitos não funcionais

| RNF | Verificação | Estado |
|---|---|---|
| RNF-04 Segurança | 12 e2e + unitários de hash/JWT | ✅ |
| RNF-08 Manutenibilidade | `tsc`, builds, migrações versionadas | ✅ |
| RNF-06 Desempenho | — | ❌ não medido |
| RNF-01/02 Usabilidade/acessibilidade | — | ❌ manual |
| RNF-03 Responsividade | — | ❌ manual |
| RNF-05 Privacidade | — | ❌ manual |
| RNF-07 Portabilidade | — | ❌ manual |

## 8. Limitações

1. **Zero testes de frontend.**
2. **e2e cobre apenas segurança**; os fluxos escolares foram verificados por HTTP.
3. **Sem cobertura** (`npm run test:cov` não executado).
4. **Sem CI.**
5. **Sem medição de desempenho.**

## 9. Defeitos e dívida conhecida

1. **Gestão de utilizadores (RF-03):** criar/listar na API; falta editar e desactivar.
2. **Criação de turmas no ecrã:** existe na API; a Gestão escolar cobre cursos, graus e turnos.
3. **Dois endpoints de relatórios:** `/report/summary` (resumo) e `/reports/classes` (por
   turma). Funcionam, mas devem ser unificados numa próxima ronda.
4. **Lint:** 2 warnings em `student-history` (variáveis não usadas).
5. **`seed:demo` não é idempotente** se a base já tiver cursos com o mesmo nome e outro `id`.
6. **Filtros de estado/gravidade das ocorrências** continuam a ser aplicados no browser.
7. **Revisão:** os PRs #62/#64/#66 foram auto-mergeados; o #65 foi revisto por outra pessoa.

## 10. Conclusão

O backend está **completo e testado**: 213 unitários e 12 e2e, migrações seguras e todos os
módulos do produto mínimo, incluindo contactos, reuniões, relatórios e histórico. O frontend
compila e cobre **M1–M5**, gestão escolar, alunos, relatórios, contactos e reuniões.

Ficam em falta a **gestão de utilizadores (RF-03)**, a criação de turmas no ecrã e testes de
frontend. A avaliação de «software a funcionar» continua a depender de verificação manual.
