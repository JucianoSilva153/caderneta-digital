# Caderneta Digital do Coordenador de Turno

Projeto integrador da disciplina de **Engenharia de Software I** — ISPTEC, 2026/2027.
Turma **M3** · Grupo **GXX**.

Aplicação web responsiva que centraliza a informação de que um coordenador de turno de
uma instituição de ensino médio técnico-profissional precisa: alunos, turmas,
encarregados de educação, ocorrências disciplinares, medidas aplicadas e o histórico
individual de cada aluno.

## Equipa

| Membro | Responsabilidade Scrum | Foco no projeto |
|---|---|---|
| Juciano Silva | Product Owner | Backlog, priorização, Objectivo do Produto, relação com o coordenador de turno |
| Yuri Rodrigues | Scrum Master | Eventos, quadro Kanban, limites de WIP, remoção de impedimentos |
| Pimba Cristovão | Developer | Backend (NestJS), modelo de dados, autenticação e perfis |
| Mayele Da Cruz | Developer | Frontend (React), testes e revisões de código |

> Nota: em Scrum 2020 não existem "papéis" nem hierarquia dentro da equipa. "Developer"
> não é um cargo júnior — todos os membros da Scrum Team são Developers no sentido do
> Guia. Ver a secção «Equipa» de [processo.md](processo.md).

## Links

- **Repositório:** https://github.com/JucianoSilva153/caderneta-digital
- **Quadro Kanban (GitHub Projects):** https://github.com/users/JucianoSilva153/projects/4
- **Aplicação publicada:** ainda não publicada

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + Vite + TypeScript |
| Backend | NestJS + TypeScript |
| Base de dados | PostgreSQL 16 via Prisma (Docker Compose em desenvolvimento) |
| Processo | Git, GitHub, GitHub Projects (Kanban), Scrum |
| Autenticação | JWT com controlo de acesso por perfil |

## Como executar localmente

Requisitos: Node.js 20 ou superior e Docker (ou um PostgreSQL 16 local).

### 1. Base de dados

```bash
docker compose up -d
# PostgreSQL 16 em localhost:5434 — utilizador, palavra-passe e base: caderneta
```

Sem Docker, instale o PostgreSQL 16, crie a base `caderneta` e ajuste o
`DATABASE_URL` em `backend/.env`.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npx prisma generate
npx prisma migrate deploy   # aplica as migrações versionadas
npm run seed                # cria a conta de administrador (dados fictícios)
npm run start:dev
# API em http://localhost:3000/api/health
```

O `npm run seed` lê `SEED_MANAGER_EMAIL` e `SEED_MANAGER_PASSWORD` do `.env` e pode
ser executado mais de uma vez (não duplica a conta).

Para recomeçar a base de dados do zero:

```bash
docker compose down -v && docker compose up -d
cd backend && npx prisma migrate deploy && npm run seed
```

> Nota: esta pasta ("Lab #2") contém o carácter `#`, que o Vite não suporta bem. Por isso os
> imports do frontend incluem a extensão (`./App.tsx`) e o `index.html` usa caminho relativo.
> Se puderem, renomeiem a pasta para `Lab02` — o projeto funciona igual, sem o aviso do Vite.

### Frontend

```bash
cd frontend
npm install
npm run dev
# Aplicação em http://localhost:5173
```

O ecrã **Entrar** envia `POST /api/auth/login` e guarda o token JWT; ao reabrir a
aplicação, valida a sessão com `GET /api/auth/profile`. O Vite reencaminha `/api` para
`http://localhost:3000` (ver `frontend/vite.config.ts`). Para apontar para outra API,
copiar `frontend/.env.example` para `.env` e definir `VITE_API_URL`.

Depois de entrar, a aplicação tem três secções: **Ocorrências**, **Turmas** e **Alunos**.
A escrita está reservada a `ADMIN` e `COORDINATOR`; o perfil `EMPLOYEE` consulta e registra
ocorrências.

### API (Módulos 2 e 3)

| Rota | Métodos | Perfis com escrita |
|---|---|---|
| `/api/shifts` | GET, POST, PATCH, DELETE | `ADMIN`, `COORDINATOR` |
| `/api/courses` | GET, POST, PATCH, DELETE | `ADMIN`, `COORDINATOR` |
| `/api/grades` | GET, POST, PATCH, DELETE | `ADMIN`, `COORDINATOR` |
| `/api/classes` | GET, POST, PATCH, DELETE | `ADMIN`, `COORDINATOR` |
| `/api/students` | GET (`?search=` e `?classId=`), POST, PATCH, DELETE | `ADMIN`, `COORDINATOR` |
| `/api/incidents` | GET (`?classId=&studentId=&from=&to=&severity=`), POST | `ADMIN`, `COORDINATOR`, `EMPLOYEE` |
| `/api/incidents/:id/cancel` | PATCH | `ADMIN`, `COORDINATOR` |

A leitura está aberta aos três perfis. As rotas exigem `Authorization: Bearer <token>`,
exceto `POST /api/auth/login`.

## Documentação

- [processo.md](processo.md) — acordo de trabalho da equipa (Parte I do laboratório).
- [sprints/](sprints/) — planeamento, reuniões diárias, revisões e retrospectivas.
- [docs/](docs/) — textos das atividades, regras do quadro e _backlog_ inicial.
- [Protótipo da interface](docs/prototipo/) — [referências das telas](docs/prototipo/referencias.md),
  [design system](docs/prototipo/design-system.md), [decisões de design](docs/prototipo/decisoes.md)
  e as seis imagens em 360 px e 1280 px (galeria abaixo).
- [Guia de implementação frontend](docs/frontend/componentes.md) — estrutura de pastas,
  responsabilidade dos componentes, contrato com a API e checklist de acessibilidade.
- **Manual do utilizador:** a preencher na Sprint 5.
- **Relatório de testes:** a preencher na Sprint 5.

## Protótipo da interface

Protótipo gerado no Stitch e validado em português, com dados fictícios.

| Ecrã | Telemóvel (360 px) | Computador (1280 px) |
|---|---|---|
| Entrar | ![Entrar em telemóvel](docs/prototipo/imagens/login-360.png) | ![Entrar em computador](docs/prototipo/imagens/login-1280.png) |
| Ocorrências | ![Ocorrências em telemóvel](docs/prototipo/imagens/painel-ocorrencias-360.png) | ![Ocorrências em computador](docs/prototipo/imagens/painel-ocorrencias-1280.png) |
| Ficha do aluno | ![Ficha do aluno em telemóvel](docs/prototipo/imagens/ficha-aluno-360.png) | ![Ficha do aluno em computador](docs/prototipo/imagens/ficha-aluno-1280.png) |

Índice completo: [docs/prototipo/README.md](docs/prototipo/README.md).

## Dados pessoais

Todos os dados usados em testes e demonstrações são fictícios, em cumprimento da
Lei n.º 22/11, de 17 de Junho (Lei da Proteção de Dados Pessoais).

## Uso de inteligência artificial

A inteligência artificial foi usada como ferramenta de apoio (OpenCode para organizar as
referências e o Stitch para gerar os rascunhos visuais), nos termos declarados em
[processo.md](processo.md#regras-de-uso-da-inteligência-artificial).
