# Manual do utilizador — Caderneta Digital do Coordenador de Turno

**Versão:** 1.1 · **Data:** 14/12/2026 · **Responsável:** Juciano Silva (PO)
**Aplicação:** Caderneta Digital · **Repositório:** https://github.com/JucianoSilva153/caderneta-digital

Este manual explica como instalar, entrar e usar a aplicação. Foi escrito para o
**coordenador de turno** e para os restantes perfis que usam a caderneta no dia a dia.
Todas as imagens e dados são fictícios.

---

## 1. O que é a aplicação

A Caderneta Digital reúne, num só sítio:

- as **turmas** e os **alunos** da escola;
- as **ocorrências disciplinares**, com vários alunos e testemunhas;
- as **medidas aplicadas** a cada aluno, com prazo e estado de cumprimento;
- a **ficha do aluno**, com o histórico de ocorrências e medidas.

O acesso é feito por perfil: **Administrador**, **Coordenador** e **Funcionário**. Cada um vê
e faz apenas o que lhe compete.

## 2. Antes de começar

### 2.1 Requisitos

- Node.js 20 ou superior;
- Docker (recomendado) ou PostgreSQL 16 local;
- um navegador actualizado (Chrome, Edge ou Firefox).

### 2.2 Arrancar a aplicação

Na pasta do projecto:

```bash
docker compose up -d
cd backend
npx prisma migrate deploy
npm run seed          # conta de administrador
npm run seed:demo     # dados de demonstração
npm run start:dev

# noutra janela
cd frontend
npm run dev
```

A aplicação fica em **http://localhost:5173** e a API em **http://localhost:3000/api/health**.

> **Atenção:** `docker compose down -v` apaga a base de dados local. Só usar quando se quer
> recomeçar de zero; todos os dados são fictícios.

### 2.3 Contas de demonstração

| Perfil | E-mail | Palavra-passe |
|---|---|---|
| Administrador | `admin.demo@caderneta.test` | `demo12345` |
| Coordenador | `coordenador.demo@caderneta.test` | `demo12345` |
| Funcionário | `funcionario.demo@caderneta.test` | `demo12345` |

A conta criada por `npm run seed` usa o e-mail e a palavra-passe definidos em `backend/.env`
(`SEED_MANAGER_EMAIL` e `SEED_MANAGER_PASSWORD`).

## 3. Entrar e sair

1. Abra a aplicação. Aparece o ecrã **Entrar**.
2. Introduza o e-mail e a palavra-passe.
3. Carregue em **Entrar**.

![Ecrã Entrar, com os campos de e-mail e palavra-passe](manual/imagens/entrar.png)

Se os dados estiverem errados, a aplicação mostra uma mensagem clara e não revela se o erro
está no e-mail ou na palavra-passe. A sessão é guardada no navegador; ao reabrir a aplicação, é
validada automaticamente.

Para terminar sessão, use **Terminar sessão** no fundo do menu lateral (em telemóvel, abra primeiro **Menu**).

## 4. Perfis e permissões

| Acção | Administrador | Coordenador | Funcionário |
|---|---|---|---|
| Entrar e consultar a sessão | ✅ | ✅ | ✅ |
| Ver alunos e ficha do aluno | ✅ | ✅ | ✅ |
| Criar e editar alunos | ✅ | ✅ | ❌ |
| Ver, criar e editar turmas | ✅ | ✅ | ❌ |
| Gestão escolar (cursos, graus, turnos) | ✅ | ❌ | ❌ |
| Registar ocorrências | ✅ | ✅ | ✅ |
| Consultar ocorrências e medidas | ✅ | ✅ | ✅ |
| Anular ocorrências | ✅ | ✅ | ❌ |
| Registar e alterar medidas | ✅ | ✅ | ❌ |
| Ver relatórios | ✅ | ✅ | ✅ |
| Gerir utilizadores (criar, editar, desativar) | ✅ | ❌ | ❌ |

> Os menus são filtrados por perfil. Se abrir directamente uma rota sem acesso, a aplicação
> mostra «Secção não disponível para o seu perfil».

## 5. Navegação

Depois de entrar, a aplicação abre em **Ocorrências**. O menu lateral tem:

- **Ocorrências** — lista e registo de ocorrências;
- **Alunos** — lista, pesquisa e criação/edição de alunos;
- **Turmas** — lista, criação e edição de turmas;
- **Relatórios** — indicadores reais;
- **Gestão escolar** — cursos, graus e turnos (apenas ADMIN);
- **Utilizadores** — contas e perfis (apenas ADMIN).

![Menu lateral visto pelo perfil de coordenador](manual/imagens/menu-perfis.png)

Em telemóvel, a navegação aparece na barra inferior. O botão **Voltar** das páginas de detalhe
regressa à lista anterior.

## 6. Turmas e alunos

### 6.1 Lista de turmas

Abra **Turmas**. A lista mostra, por turma:

- nome da turma;
- ano lectivo;
- classe/grau e turno;
- número de alunos.

Pode filtrar e limpar os filtros. O Administrador e o Coordenador usam **Nova turma** para criar
e **Editar** ou **Eliminar** em cada cartão. Uma turma com alunos não pode ser eliminada.

![Lista de turmas com filtros e botão Nova turma](manual/imagens/turmas.png)

### 6.2 Lista de alunos

Abra **Alunos**. Pode:

- pesquisar por **nome** ou **número de processo**;
- filtrar por **turma**;
- abrir a **ficha** de um aluno.

A lista mostra o nome, o processo, a turma e o estado do aluno.

![Lista de alunos com pesquisa e filtros](manual/imagens/alunos.png)

### 6.3 Ficha do aluno

A ficha reúne:

- identificação: nome, processo, data de nascimento, turma e turno;
- **Histórico** de ocorrências, com data, descrição, gravidade e estado, e filtro por período;
- **Medidas** do aluno, com estado, prazo e aviso **«Em atraso»** quando o prazo já passou;
- **Contactos e reuniões** com o encarregado, por data, com resumo e autor.
- **Encarregado de educação**, com telefone e grau de parentesco.

Acções disponíveis:

- **Imprimir histórico** — abre a impressão do navegador;
- **Registar ocorrência** — abre o formulário já com o aluno seleccionado;
- **Abrir ocorrência** — salta para o detalhe da ocorrência;
- **Registar contacto** e **Registar reunião** — ver secção 8.4.

![Ficha do aluno com histórico, medidas e encarregado](manual/imagens/ficha-aluno.png)

### 6.4 Criar ou editar um aluno

Em **Alunos** → **Novo aluno** (ou **Editar** numa ficha), preencha:

- nome, número de processo, data de nascimento e turma;
- nome, telefone e grau de parentesco do **encarregado de educação**.

Ao guardar, o aluno fica disponível na lista e no formulário de ocorrências. O número de
processo tem de ser único.

![Formulário de novo aluno com encarregado de educação](manual/imagens/novo-aluno.png)

### 6.5 Gestão escolar (apenas ADMIN)

Em **Gestão escolar** há três separadores:

- **Cursos** — criar, renomear e remover cursos;
- **Classes e graus** — criar, renomear e remover graus, associados a um curso;
- **Turnos** — criar, renomear e remover turnos (Manhã, Tarde, Noite).

A ordem recomendada é: curso → grau → turno → turma.

![Gestão escolar no separador Classes e graus](manual/imagens/gestao-escolar.png)

### 6.6 Utilizadores (apenas ADMIN)

Em **Utilizadores** pode:

- **Criar uma conta** — nome, e-mail, perfil e palavra-passe (pelo menos 8 caracteres);
- **Editar** — mudar o nome, o e-mail ou o perfil, ou definir uma nova palavra-passe. Deixe a
  palavra-passe em branco para manter a atual;
- **Desativar** — a sessão da pessoa termina de imediato e ela deixa de poder entrar. Os
  registos que fez mantêm-se;
- **Reativar** — repõe o acesso com a mesma palavra-passe.

Não pode desativar a sua própria conta nem mudar o seu perfil: assim existe sempre, pelo menos,
um administrador.

![Gestão de utilizadores com formulário e lista de contas](manual/imagens/utilizadores.png)

## 7. Ocorrências

### 7.1 Lista e filtros

Em **Ocorrências** vê o total de registos e pode filtrar por:

- **turma**;
- **período** (hoje, últimos 7 dias, últimos 30 dias);
- **estado** (registada, concluída, cancelada);
- **gravidade** (leve, média, grave).

O botão **Limpar filtros** repõe a lista. Cada cartão mostra data, local, gravidade, alunos
envolvidos e testemunhas. Carregue no cartão para abrir o detalhe.

![Lista de ocorrências com filtros](manual/imagens/ocorrencias-lista.png)

### 7.2 Registar uma ocorrência

1. Carregue em **Nova ocorrência**.
2. Em **Alunos envolvidos**, escolha o primeiro aluno e o **papel** (suspeito, vítima ou
   testemunha).
3. Use **Adicionar outro aluno** para associar mais alunos, cada um com o seu papel.
4. Escolha o **local**, a **data** e a **gravidade**.
5. Opcionalmente, em **Testemunhas**, adicione nome e ligação à escola (professor, encarregado,
   aluno ou outro).
6. Escreva a **descrição detalhada** dos factos (até 1000 caracteres).
7. Carregue em **Guardar ocorrência**.

Regras:

- é obrigatório **pelo menos um aluno**;
- o mesmo aluno não pode ser associado duas vezes;
- a data não pode estar no futuro;
- a turma de cada aluno é guardada **no momento da ocorrência** e não muda depois.

Se algo falhar, a mensagem aparece no topo do formulário e diz o que corrigir.

![Nova ocorrência com dois alunos e respetivos papéis](manual/imagens/nova-ocorrencia-alunos.png)

![Secção de testemunhas da nova ocorrência](manual/imagens/nova-ocorrencia-testemunhas.png)

### 7.3 Detalhe da ocorrência

O detalhe mostra:

- descrição, local, data, gravidade e quem registou;
- alunos envolvidos, com papel, processo e turma;
- testemunhas e ligação à escola;
- **adicionar aluno** e **adicionar/remover testemunha** (ADMIN/COORDINATOR);
- linha de acompanhamento (criação, alunos associados e estado actual);
- medidas disciplinares (ver secção 8).

Use **Imprimir ficha** para levar o registo para uma reunião.

![Detalhe da ocorrência com alunos, testemunhas e medidas](manual/imagens/ocorrencia-detalhe.png)

### 7.4 Anular uma ocorrência

Só **Administrador** e **Coordenador** podem anular.

1. No detalhe, carregue em **Anular ocorrência**.
2. Escreva o **motivo** (obrigatório).
3. Confirme em **Confirmar anulação**.

A ocorrência fica com o estado **Cancelada**, o motivo visível no detalhe e o autor da anulação
registado no servidor. A ocorrência **não é apagada**; o histórico mantém-se. Uma segunda
tentativa de anulação é recusada.

![Formulário de anulação com motivo](manual/imagens/anular-ocorrencia.png)

## 8. Medidas aplicadas

### 8.1 Registar uma medida

No detalhe da ocorrência, na secção **Medidas disciplinares**:

1. Escolha o **aluno** (só aparecem alunos associados à ocorrência).
2. Escreva a **medida aplicada**.
3. Opcionalmente, acrescente uma **observação** e um **prazo**.
4. Carregue em **Registar medida**.

A medida fica no estado **Por cumprir**.

![Registo de uma medida no detalhe da ocorrência](manual/imagens/medida-nova.png)

### 8.2 Acompanhar o cumprimento

Cada medida tem um selector de estado:

- **Por cumprir**;
- **Cumprida**;
- **Não cumprida**.

Ao mudar o estado, a alteração é gravada no servidor e fica registada na auditoria da medida
(quem alterou, quando e de que estado para que estado). Se o prazo passar sem a medida estar
cumprida, o ecrã assinala **«Medida em atraso»**.

### 8.3 Na ficha do aluno

A ficha mostra todas as medidas do aluno, com descrição, estado, prazo e atraso. O
**Administrador** e o **Coordenador** podem alterar o estado directamente na ficha, com motivo
opcional; o **Funcionário** só consulta.

![Medida com prazo ultrapassado na ficha do aluno](manual/imagens/ficha-medida-atraso.png)

### 8.4 Contactos e reuniões

Na ficha do aluno, o cartão **Contactos e reuniões** mostra o que já foi registado e permite:

- **Registar contacto**: encarregado, data, método (telefone, e-mail, presencial ou outro) e
  resultado.
- **Registar reunião**: encarregado, data e resumo.

Só o Administrador e o Coordenador registam; o Funcionário consulta. Estas entradas aparecem
no histórico do aluno.

![Cartão de contactos e reuniões na ficha do aluno](manual/imagens/contactos-reunioes.png)

## 9. Relatórios

O ecrã **Relatórios** apresenta dados reais a partir de `GET /api/report/summary`:

- total de ocorrências e evolução nos últimos 30 dias;
- distribuição por gravidade;
- turma com mais ocorrências;
- medidas por estado, em atraso e taxa de cumprimento;
- lista por turma e exportação **CSV**.

O Administrador e o Coordenador podem ainda consultar o relatório por turma e período em
`GET /api/reports/classes`.

![Relatórios com indicadores e distribuição por gravidade](manual/imagens/relatorios.png)

## 10. Estado das funcionalidades

| Funcionalidade | Estado |
|---|---|
| Login, turmas, alunos e ficha | Funcional |
| Criar e editar alunos | Funcional |
| Gestão escolar (cursos, graus e turnos) | Funcional (ADMIN) |
| Ocorrências (lista, registo, testemunhas, anulação) | Funcional |
| Medidas (registo, estado, atraso) | Funcional |
| Relatórios | Funcional (dados reais e CSV) |
| Histórico consolidado do aluno (M5) | Funcional na ficha (ocorrências, medidas, contactos e reuniões) |
| Contactos e reuniões | Funcional (registo e consulta na ficha) |
| Adicionar aluno/testemunha a uma ocorrência | Funcional (ADMIN/COORDINATOR) |
| Criar/editar turmas no ecrã | Funcional (ADMIN/COORDINATOR) |
| Menus por perfil (RF-02) | Funcional |
| Gestão de utilizadores (RF-03) | Funcional (ADMIN) |

## 11. Problemas frequentes

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| «A sessão expirou. Volte a entrar.» | Sessão expirada ou conta desativada | Voltar a entrar; se falhar, falar com o administrador |
| «O perfil não tem permissão para esta acção» | Perfil sem acesso | Usar uma conta com o perfil certo |
| «Ocorrência não encontrada» | Registo apagado ou identificador errado | Voltar à lista |
| Lista vazia | Filtros activos | **Limpar filtros** |
| Erro ao arrancar a API | Base de dados parada | `docker compose up -d` |
| `migrate deploy` falha | Base antiga com migrações já alteradas | `docker compose down -v` e repetir o arranque |
| `seed:demo` falha com `Course_name_key` | Base já tem cursos com o mesmo nome e outro `id` | Repor a base e correr outra vez |
| Porta 3000 ocupada | Outra API a correr | Fechar o processo ou definir `PORT` no `.env` |

## 12. Privacidade e dados fictícios

Todos os nomes, processos, contactos e ocorrências são **fictícios**, em cumprimento da Lei
n.º 22/11, de 17 de Junho (Lei da Protecção de Dados Pessoais). Não introduza dados reais de
alunos ou encarregados na base de demonstração.

## 13. Capturas

As imagens deste manual estão em [`manual/imagens/`](manual/imagens/) e foram tiradas a
14/12/2026 com os dados fictícios de `npm run seed:demo`.
