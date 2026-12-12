# Relatório de testes

**Versão:** 1.1 · **Data:** 12/12/2026 · **Responsável:** Juciano Silva (PO)
**Base:** `b69aea9` (topo da `main`) + revisão de 12/12: `GET /api/student/:id`, RN-02 na
criação de ocorrências, anulação e formulário multi-aluno.
**Documento irmão:** [manual do utilizador](manual-utilizador.md) (a preencher)

## 1. Âmbito

Este relatório cobre o **backend** (testes unitários e testes ponta a ponta de segurança) e a
**compilação** do frontend. Não cobre comportamento do frontend: não existem testes de
interface nem de componentes.

## 2. Ambiente

| Elemento | Valor |
|---|---|
| Sistema | Windows 11 |
| Node.js | 24.22.3 |
| Gestor de pacotes | npm |
| Base de dados | PostgreSQL 16 em Docker, `localhost:5434` (`docker-compose.yml`) |
| Test runner | Vitest 4.1.12 |
| Bundler | Vite 8.4.0 (backend) · Vite 5.4.21 (frontend) |
| Data da execução | 12/12/2026, 23:27 |

A execução foi feita numa **cópia da pasta sem o carácter `#`** (ver §8). Os valores abaixo
são os da execução dessa cópia, sobre o código de `b69aea9` com a correcção referida.

## 3. Como executar

```bash
# Backend
cd backend
npx prisma migrate deploy     # 3 migrações do M2 podem estar pendentes
npm test                      # unitários
npm run test:e2e              # ponta a ponta (precisa da base de dados)
npx tsc --noEmit
npx nest build

# Frontend
cd ../frontend
npm run build                 # tsc --noEmit && vite build
```

Pré-requisitos: `docker compose up -d`, `backend/.env` copiado de `.env.example` e
`npm ci` completo (a instalação local não tinha `supertest`).

## 4. Resultados globais

| Verificação | Ficheiros | Testes | Resultado |
|---|---|---|---|
| `npm test` (unitários) | 26 | **168** | ✅ 168/168 |
| `npm run test:e2e` (segurança) | 1 | **12** | ✅ 12/12 |
| `npx tsc --noEmit` | — | — | ✅ 0 erros (após a correcção do §9.1) |
| `npx nest build` | — | — | ✅ sem erros (após a correcção do §9.1) |
| `npm run build` (frontend) | — | — | ✅ 58 módulos, sem erros |

O `npm test` demora cerca de 14 s e o `test:e2e` cerca de 5 s.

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
| Medidas | 3 | 11 |
| **Total** | **26** | **168** |

Cada área tem, no mínimo, um teste de controller (delegação e perfis), um de service
(regras e erros) e um de DTO (validação).

## 6. O que está efectivamente coberto

- **Autenticação:** login válido e inválido, verificação da palavra-passe, emissão e leitura
  do JWT, perfil do utilizador autenticado.
- **Segurança (e2e):** 401 sem token, token inválido e token expirado; 403 por perfil em rotas
  `ADMIN` e `ADMIN`/`COORDINATOR`; acesso permitido ao login sem token.
- **CRUD escolar:** turnos, cursos, classes, turmas e alunos — criação, listagem,
  actualização, remoção, conflitos de unicidade e referências inexistentes.
- **Alunos:** pesquisa por nome, número de processo e turma; paginação; encarregados.
- **Ocorrências:** criação atómica com pelo menos um aluno (RN-02), associação de alunos,
  testemunhas, filtros por turma, aluno e datas; anulação com motivo obrigatório, com recusa
  de segunda anulação e de anulação por `EMPLOYEE`; validação de DTOs.
- **Medidas:** criação, transições de estado com auditoria (`MeasureAudit`), leitura e
  validação de DTOs.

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
   medidas contra a base de dados.
3. **Sem relatório de cobertura** (`npm run test:cov` existe, mas não foi executado).
4. **Sem CI.** Nada corre automaticamente no GitHub; `.github` só tem o template de PR.
5. **Caminho com `#`.** No directório `Lab #2`, o Vitest falha com
   `Cannot find module '/src/…'` em todos os ficheiros. Renomear para `Lab02` resolve.
6. **`supertest` em falta na instalação local**, apesar de constar do `package.json`; um
   `npm ci` limpo resolve.
7. **Migrações pendentes.** As três migrações do M2 não estavam aplicadas na base local; é
   preciso `npx prisma migrate deploy`.
8. **Sem medição de desempenho** (RNF-06).

## 9. Defeitos conhecidos a 12/12/2026

1. **`GET /api/student/:id`** — o controller lia `@Param('name')` e chamava o service com dois
   argumentos, enquanto o service passou a receber só o `id`. O backend **não compilava**
   (`TS2554`) e a rota devolvia erro em execução. **Corrigido na revisão:** o controller passa
   a usar `@Param('id', ParseUUIDPipe)` e o teste foi alinhado.
2. **Anulação de ocorrências** — implementada em `PATCH /api/incident/:id/cancel`, com motivo
   obrigatório, `canceledBy` e `status: REJECTED`, e acção no detalhe do ecrã. O `EMPLOYEE`
   recebe 403, como previsto.
3. **Gestão de medidas sem interface.** A API existe, mas `OccurrenceDetailPage` e
   `StudentRecordPage` ainda não a usam.
4. **Relatórios em dados fictícios** (`ReportsPage` + `features/dados/ficticios.ts`).
5. **Menus não variam por perfil** (RF-02): `NAVEGACAO` em `AppShell.tsx` é estática.
6. **RF-03 incompleto:** só é possível criar e listar contas; falta editar e desactivar.
7. **M5 sem API.** A ficha mostra ocorrências reais, mas não há endpoint de histórico.
8. **Ficheiro morto:** `frontend/src/components/features/incidents/dadosFicticios.ts` não é
   importado por ninguém.
9. **Processo:** os PRs #62, #64 e #66 foram auto-mergeados; o #65 foi mergeado por quem não
   o escreveu, mas sem comentários de revisão registados.
10. **Migração destrutiva.** `20261208055949_change_birth_year...` faz `DROP COLUMN
    "birthYear"` e `ADD COLUMN "birthDate" TEXT NOT NULL`; numa base com alunos falha com
    `column "birthDate" of relation "Student" contains null values`. É preciso repor a base
    ou corrigir a migração com backfill.
11. **Filtros de estado e gravidade ignorados pelo backend.** O DTO aceita `status` e
    `severity`, mas o controller não os passa ao service; o filtro é feito no browser.

## 10. Conclusão

O backend tem uma base de testes sólida e acima do que o enunciado exige: **168 unitários e
12 e2e**, todos verdes, com validação de DTOs e conflitos de base de dados. A compilação do
backend e do frontend passa.

O **M3 ficou funcional de ponta a ponta**: criação atómica com alunos e testemunhas, leitura
para os três perfis e anulação com motivo. Continuam em falta a interface de medidas, os
relatórios e o M5; e não há testes de frontend nem e2e dos fluxos escolares, pelo que a
avaliação de «software a funcionar» ainda depende de verificação manual.
