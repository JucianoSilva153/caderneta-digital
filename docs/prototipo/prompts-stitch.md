# Prompts do Stitch — todas as telas

**Versão:** 1.0 · **Data:** 30/11/2026 · **Responsável:** Mayele Da Cruz (Frontend) · **Base:** `requisitos.md`, `historias.md`, `referencias.md`, `design-system.md` e as imagens de referência do grupo.

Este ficheiro gera **todas as telas** da Caderneta Digital, não apenas as três obrigatórias. Segue a estrutura do projeto: módulos **M1–M5**, extras, atores e requisitos funcionais de `docs/requisitos.md`, textos em português de Portugal e dados fictícios.

As três telas exigidas nos critérios de aceitação continuam a ser **Entrar**, **Ocorrências** e **Ficha do aluno** (marcadas com ★). As restantes completam os módulos e os extras, para o grupo poder avaliar o produto inteiro.

> **Nota de paleta:** esta proposta usa a paleta derivada do emblema IPIL (rust, laranja, amarelo, grafite), não o azul do protótipo inicial. Depois da aprovação, os tokens devem ser refletidos em `design-system.md` e em `frontend/src/index.css`.

---

## 1. Como usar no Stitch

1. Criar o projeto **Caderneta Digital** e escolher o preset **Desktop 1280 px**.
2. No editor de tema, fixar: primária `#B23A1E`, fundo `#EDEBE6`, superfície `#FFFFFF`, texto `#232323`, fonte **Manrope**, raio **16 px**.
3. Em cada geração, colar por esta ordem:
   - **Prompt global** (secção 3);
   - **Bloco de dados e textos** (secção 4);
   - **Prompt do ecrã** (secção 5).
4. Gerar primeiro o ecrã âncora **Ocorrências** a 1280 px. Ajustar o tema e só depois gerar os restantes.
5. Para cada ecrã, gerar a versão **1280 px** e a versão **360 px**.
6. Guardar em `docs/prototipo/imagens/` com o nome `<ecra>-1280.png` e `<ecra>-360.png`.
7. Se o resultado escorregar para o genérico, aplicar a correção da secção 7 antes de regenerar.

**Ordem de geração recomendada**

| Fase | Ecrãs | Porquê |
|---|---|---|
| 1 | Ocorrências | Define o shell, a densidade e os componentes. |
| 2 | Entrar, Ficha do aluno | Fecham as três telas obrigatórias. |
| 3 | Detalhe da ocorrência, Nova ocorrência, Aplicar medida | Fecham o fluxo M3/M4. |
| 4 | Alunos, Turmas, Detalhe da turma | Fecham M2. |
| 5 | Medidas, Encarregados, Reuniões | Fecham M4 e extras. |
| 6 | Relatório, Utilizadores, Configurações | Fecham extras e M1. |

---

## 2. Sistema visual «Campus Caderneta»

A ossatura vem dos dashboards de referência: **shell branco flutuante**, barra lateral com ícone e texto, barra superior com pesquisa, cartões suaves e coluna direita de apoio. O que torna a Caderneta específica é o conteúdo: turno, ocorrência, medida, prazo, encarregado e histórico.

### 2.1 Tokens

| Token | Valor | Uso |
|---|---|---|
| `--fundo` | `#EDEBE6` | Fundo da aplicação |
| `--superficie` | `#FFFFFF` | Shell, cartões, tabelas, campos |
| `--tinta` | `#232323` | Texto principal |
| `--tinta-suave` | `#5C564D` | Metadados e texto secundário |
| `--rust` | `#B23A1E` | Ação primária, ligações, foco |
| `--amarelo` | `#F2B705` | Filete, destaque e alerta com texto escuro |
| `--verde` | `#1F6B45` / `#E7F2EA` | Concluída / cumprida |
| `--vermelho` | `#A61B1B` / `#FBE7E2` | Atrasada / erro |
| `--aco` | `#2F5D7C` / `#E6EEF4` | Em acompanhamento / informação |
| `--neutro` | `#F1EFEA` | Registada / sem medida |
| `--destaque` | `#FBE7DE` | Realce de tipo ou cabeçalho |
| `--borda` | `#E7E2D9` | Borda decorativa de cartões |
| `--borda-campo` | `#8B8378` | Borda de campos e controlos (≥ 3:1) |

### 2.2 Tipografia

- **Manrope** (400/500/600/700) na interface.
- **IBM Plex Mono** (500) em datas, horas, processos e números.
- `h1` 24/700 (20/700 em 360 px); `h2` 16/600; corpo 14/400; metadados 12/400; etiquetas 11/600 em maiúsculas.
- Campos com 16 px em mobile, para evitar zoom no iOS.

### 2.3 Componentes

| Componente | Especificação |
|---|---|
| Cartão | Branco, borda 1 px `#E7E2D9`, raio 16 px, padding 20 px. |
| Botão primário | `#B23A1E`, texto branco, 40 px (44 px em mobile), raio 10 px. |
| Botão secundário | Branco, borda 1 px `#8B8378`, raio 10 px. |
| Campo | 40 px (44 px em mobile), borda 1 px `#8B8378`, raio 10 px, etiqueta 12/600 acima. |
| Foco | Contorno 3 px `#B23A1E` com 2 px de afastamento. |
| Chip de estado | Raio 8 px, fundo tintado, ponto de 6 px, texto 12/600. |
| Avatar | Círculo 36 px, iniciais 12/700, fundo `#232323`, texto `#F6F2EA`. |
| Tile de tipo | Quadrado 40 px, raio 10 px, fundo tintado, ícone de linha 20 px. |
| Tabela | Cabeçalho 11/600 em maiúsculas, linhas de 64 px, sem zebra e sem sombra. |

---

## 3. Prompt global

```text
CONTEXTO
Desenha a aplicação web «Caderneta Digital do Coordenador de Turno», do ISPTEC. É uma ferramenta interna de secretaria para registar e acompanhar ocorrências escolares, medidas aplicadas, contactos com encarregados e histórico dos alunos. O utilizador principal é o coordenador de turno; há também funcionários/professores e administradores. Não é uma landing page, não é um dashboard de vendas e não é uma app de cursos.

SISTEMA VISUAL «CAMPUS CADERNETA»
Uma aplicação branca flutuante sobre um fundo quente, com barra lateral de texto e ícone, barra superior com pesquisa, cartões suaves e uma coluna direita de apoio. A suavidade vem de superfícies tintadas e de uma única cor de ação; a precisão vem de réguas de 1 px, números tabulares e estados sempre escritos. Inspira-te na ossatura dos dashboards educacionais, não nas fotografias, ilustrações ou conteúdos.

TELA 1280
Fundo #EDEBE6. Shell #FFFFFF com margem de 24 px, raio 24 px, sombra 0 24px 60px rgba(35,35,35,.08), ocupando a largura disponível menos 48 px.
Barra lateral de 232 px, borda direita 1 px #E7E2D9, padding 20 px. Topo: «Caderneta Digital» 18/700 e «ISPTEC» 11/600 em maiúsculas. Navegação com grupos: PRINCIPAL (Ocorrências, Alunos, Turmas, Medidas), GESTÃO (Relatórios, Encarregados, Reuniões), SISTEMA (Utilizadores, Configurações). Cada item tem 44 px, ícone de linha de 20 px e texto 14/500. Item ativo: fundo #F8E9E2, raio 10 px, texto e ícone #B23A1E. No perfil de coordenador, «Utilizadores» não aparece; no de administrador, aparece.
Fundo da barra: cartão de utilizador com avatar de iniciais de 36 px, nome, perfil e ligação «Terminar sessão».
Barra superior de 64 px, borda inferior 1 px: «Turno da manhã · 30/11/2026» com ponto verde de 6 px; campo de pesquisa de 320 px com ícone e placeholder «Pesquisar aluno, turma ou ocorrência»; botão «Nova ocorrência»; avatar de iniciais.
Conteúdo com padding 24 px, grelha de 12 colunas, gap 16 px. Cada ecrã começa com um cabeçalho: etiqueta 11/600 em maiúsculas, h1 24/700, subtítulo 14/400 e, à direita, as ações.

TOKENS
Tinta #232323; tinta suave #5C564D; rust #B23A1E; amarelo #F2B705 (só filete, destaque e fundo de alerta com texto #1A1A1A); verde #1F6B45 e tinta #E7F2EA; vermelho #A61B1B e tinta #FBE7E2; aço #2F5D7C e tinta #E6EEF4; neutro #F1EFEA; destaque #FBE7DE; borda de cartão #E7E2D9; borda de campo #8B8378. Sem gradientes.

TIPOGRAFIA
Manrope (400/500/600/700) na interface; IBM Plex Mono (500) em datas, horas, processos e números. h1 24/700 (20/700 em 360 px); h2 16/600; corpo 14/400; metadados 12/400; etiquetas 11/600 em maiúsculas com tracking 0.06em. Números tabulares. Campos com 16 px em mobile.

COMPONENTES
Cartão: branco, borda 1 px #E7E2D9, raio 16 px, padding 20 px. Botão primário: #B23A1E, texto branco, 40 px, raio 10 px, 14/600. Botão secundário: branco, borda 1 px #8B8378, raio 10 px. Campo: 40 px, branco, borda 1 px #8B8378, raio 10 px, etiqueta 12/600 acima. Foco: contorno 3 px #B23A1E com 2 px de afastamento. Chip de estado: raio 8 px, fundo tintado, ponto de 6 px, texto 12/600. Avatar: círculo 36 px, iniciais 12/700, fundo #232323, texto #F6F2EA. Tile de tipo: quadrado 40 px, raio 10 px, fundo tintado, ícone de linha 20 px. Segmented control: 36 px, fundo #F1EFEA, raio 10 px, ativo #232323 com texto branco. Tabela: cabeçalho 11/600 em maiúsculas, linhas de 64 px, sem zebra e sem sombra.

ESTADOS
Registada: neutro #F1EFEA, ■. Em acompanhamento: aço #E6EEF4, ●. Concluída/Cumprida: verde #E7F2EA, ✓. Atrasada/Em atraso: vermelho #FBE7E2, ▲. O estado tem sempre texto e forma, nunca só cor.

RESPONSIVO
Em 360 px: o shell perde a margem e o raio; a barra lateral desaparece; a barra superior mostra marca e botão «Menu»; o menu abre em painel com os mesmos itens; a barra inferior fixa tem 4 atalhos (Ocorrências, Alunos, Turmas, Mais). Tabelas passam a cartões com rótulos. Nada de scroll horizontal. Alvos ≥ 44 px.

PROIBIDO
Fotografias de pessoas, ilustrações, avatares gerados, gráficos de donut ou linha, gradientes arco-íris, vidro fosco, cartões KPI com números gigantes, sidebar só com ícones, «Bem-vindo, [nome]», sinos, botão flutuante «+», textos de marketing, molduras de browser ou de macOS, anotações na imagem.

ACESSIBILIDADE
Contraste ≥ 4,5:1 no corpo e ≥ 3:1 em texto grande, ícones e bordas de controlo; foco sempre visível; etiquetas visíveis acima de todos os campos; erros por baixo do campo a explicar como corrigir; estado nunca só por cor; ordem de leitura natural.

IDIOMA
Todo o texto visível em português de Portugal. All visible UI text must be in European Portuguese (pt-PT). Do not translate or paraphrase the provided strings. Datas dd/mm/aaaa, horas HH:mm.

ENTREGA
Gera um ecrã por vez. Aplica a composição do ecrã indicado abaixo. A imagem é o ecrã da aplicação, não uma maquete. Mantém o shell, os tokens e os componentes idênticos entre ecrãs.
```

---

## 4. Bloco de dados e textos

```text
DADOS FICTÍCIOS — usar exatamente estes nomes e números.

Coordenador: Mayele da Cruz · Coordenador de turno.
Turno da manhã · 07:30–12:30 · 30/11/2026 · agora 09:42.
Ano letivo: 2026/2027.

Turmas:
10.º A · Informática · Manhã · 32 alunos · Diretora: Prof.ª Inês Cabral
9.º B · Informática · Tarde · 28 alunos · Diretor: Prof. Domingos Kiala
11.º C · Eletrónica · Manhã · 30 alunos · Diretora: Prof.ª Lúcia Mateus
12.º A · Gestão · Tarde · 26 alunos · Diretor: Prof. Nuno Ferreira

Alunos:
Ana Costa · 2026-0142 · 10.º A · Manhã · Encarregada: Maria Costa (mãe)
Miguel Pena · 2026-0157 · 10.º A · Manhã · Encarregado: António Pena (pai)
Sofia Lopes · 2026-0093 · 9.º B · Tarde · Encarregada: Helena Lopes (mãe)
João Baptista · 2026-0118 · 11.º C · Manhã · Encarregado: Paulo Baptista (pai)
Beatriz Ndala · 2026-0201 · 12.º A · Tarde · Encarregada: Esperança Ndala (mãe)
Carlos Muanza · 2026-0164 · 10.º B · Manhã · Encarregado: José Muanza (pai)
Carla Sebastião · 2026-0171 · 10.º A · Manhã
Nélson Katchi · 2026-0188 · 10.º A · Manhã
Beatriz Tavares · 2026-0195 · 10.º A · Manhã
Paulo Domingos · 2026-0203 · 10.º A · Manhã

Ocorrências, mais recentes primeiro:
#146 · 25/11/2026 · 15:40 · Saída da sala sem autorização · 12.º A · Beatriz Ndala · Registada · Sem medida
#145 · 21/11/2026 · 09:05 · Falta de material recorrente · 10.º B · Carlos Muanza · Registada · Sem medida
#144 · 18/11/2026 · 11:20 · Uso de telemóvel em avaliação · 11.º C · João Baptista · Em acompanhamento · Trabalho de reflexão · até 02/12/2026
#143 · 14/11/2026 · 08:12 · Atraso repetido · 9.º B · Sofia Lopes · Atrasada · Conversa de orientação · prazo 21/11/2026
#142 · 12/11/2026 · 10:35 · Discussão no intervalo · 10.º A · Ana Costa, Miguel Pena · Concluída · Advertência oral · cumprida em 18/11/2026

Medidas:
Ana Costa · #142 · Advertência oral · aplicada 12/11/2026 · prazo 18/11/2026 · Cumprida
Miguel Pena · #142 · Advertência oral · aplicada 12/11/2026 · prazo 18/11/2026 · Cumprida
Sofia Lopes · #143 · Conversa de orientação · aplicada 14/11/2026 · prazo 21/11/2026 · Em atraso (9 dias)
João Baptista · #144 · Trabalho de reflexão · aplicada 18/11/2026 · prazo 02/12/2026 · Em acompanhamento

Contactos:
18/11/2026 · 17:05 · Maria Costa (mãe de Ana Costa) · 4 min · «Medida comunicada; encarregado confirmou o cumprimento.»
17/11/2026 · 09:20 · António Pena (pai de Miguel Pena) · 2 min · «Medida comunicada; encarregado vai acompanhar.»
21/11/2026 · 16:40 · Helena Lopes (mãe de Sofia Lopes) · 3 min · «Prazo em atraso comunicado; pedido de justificação.»

Reuniões:
02/12/2026 · 10:00 · João Baptista · Paulo Baptista, Prof.ª Lúcia Mateus · Agendada
05/11/2026 · 15:30 · Sofia Lopes · Helena Lopes, Prof. Domingos Kiala · Realizada
22/09/2026 · 09:00 · Ana Costa · Maria Costa, Prof.ª Inês Cabral · Realizada

Utilizadores:
Mayele da Cruz · mayele.cruz@isptec.co.ao · Coordenador · Ativo · 30/11/2026 08:02
Inês Cabral · ines.cabral@isptec.co.ao · Funcionário · Ativo · 29/11/2026 17:40
Domingos Kiala · domingos.kiala@isptec.co.ao · Funcionário · Ativo · 30/11/2026 07:55
Lúcia Mateus · lucia.mateus@isptec.co.ao · Coordenador · Inativo · 12/11/2026 09:10
Admin ISPTEC · admin@isptec.co.ao · Administrador · Ativo · 30/11/2026 06:30

Textos fixos:
Aviso de dados fictícios: «Todos os nomes apresentados são fictícios.»
Aviso de privacidade: «Dados fictícios, ao abrigo da Lei n.º 22/11.»
```

---

## 5. Ecrãs

### M1 — Autenticação e perfis

#### 5.1 ★ Entrar

| Campo | Valor |
|---|---|
| Rota | `/entrar` |
| Requisito | RF-01, RF-02 |
| Ator | Todos |
| Componente | `pages/LoginPage.jsx` |

```text
ECRÃ — ENTRAR
Composição: fundo #EDEBE6; shell de 1120×720 centrado, raio 24 px, duas colunas 48/52. Esquerda #232323 com padding 48 px: «ISPTEC» 12/600 em #F2B705; título «Caderneta Digital do Coordenador de Turno» 32/700 branco; filete amarelo de 48×4; três linhas com ícone e texto: «Ocorrências do turno», «Medidas e prazos», «Histórico do aluno»; rodapé «Dados fictícios · Lei n.º 22/11». Direita branca: formulário de 360 px centrado; etiquetas «E-mail» e «Palavra-passe»; botão «Entrar» full-width de 44 px; nota 12/400. Sem cartão dentro do cartão.
Textos: marca «ISPTEC · Engenharia de Software I»; título «Caderneta Digital do Coordenador de Turno»; subtítulo «Entre com a sua conta institucional para consultar alunos, turmas e ocorrências.»; etiquetas «E-mail» e «Palavra-passe»; botão «Entrar»; nota «Protótipo: validação demonstrada no ecrã. A autenticação com JWT entra na Sprint 2. Use dados fictícios.»
Estado de erro (segunda variante): «O e-mail não parece válido. Confirme se tem «@» e o domínio.» e «A palavra-passe deve ter pelo menos 8 caracteres.» As mensagens ficam por baixo de cada campo, com borda de erro #A61B1B.
Mobile 360: uma coluna; o painel escuro passa a uma faixa de 140 px com o título; o formulário ocupa a largura com margem de 16 px; botão de 48 px.
Não incluir: «Esqueceu-se da palavra-passe?», «Criar conta», login social, «Lembrar-me», fotografia ou ilustração.
```

#### 5.2 Utilizadores

| Campo | Valor |
|---|---|
| Rota | `/utilizadores` |
| Requisito | RF-03 |
| Ator | ADMIN |
| Componente | `pages/UsersPage.jsx` |

```text
ECRÃ — UTILIZADORES
Cabeçalho: etiqueta «SISTEMA · CONTAS»; h1 «Utilizadores»; subtítulo «Contas com acesso à Caderneta Digital.»; botão «Novo utilizador».
Filtros: «Pesquisar utilizadores»; «Perfil» (Todos, Administrador, Coordenador, Funcionário); «Estado» (Todos, Ativo, Inativo); «Limpar filtros». Contador «5 de 5 utilizadores».
Grelha 8+4. Esquerda: cartão com tabela de 5 linhas de 64 px. Colunas: Nome, E-mail, Perfil, Estado, Último acesso, Ação. Avatar de iniciais na primeira coluna; chip de estado; ligação «Abrir».
Linhas: Mayele da Cruz · mayele.cruz@isptec.co.ao · Coordenador · Ativo · 30/11/2026 08:02; Inês Cabral · ines.cabral@isptec.co.ao · Funcionário · Ativo · 29/11/2026 17:40; Domingos Kiala · domingos.kiala@isptec.co.ao · Funcionário · Ativo · 30/11/2026 07:55; Lúcia Mateus · lucia.mateus@isptec.co.ao · Coordenador · Inativo · 12/11/2026 09:10; Admin ISPTEC · admin@isptec.co.ao · Administrador · Ativo · 30/11/2026 06:30.
Direita: cartão «Perfis» com 3 linhas: Administrador («Gere contas e permissões.»), Coordenador («Gere turmas, ocorrências, medidas e contactos.»), Funcionário («Consulta alunos e registra ocorrências; não aplica medidas.»).
Mobile 360: lista de cartões com nome, e-mail, perfil e estado; filtros dentro de «Filtrar utilizadores».
Nota de perfil: esta tela só existe para ADMIN. No perfil de coordenador, o item «Utilizadores» não aparece na barra lateral.
```

### M2 — Turmas e alunos

#### 5.3 Alunos

| Campo | Valor |
|---|---|
| Rota | `/alunos` |
| Requisito | RF-09 |
| Ator | Coordenador, Funcionário |
| Componente | `pages/StudentsPage.jsx` |

```text
ECRÃ — ALUNOS
Cabeçalho: etiqueta «M2 · ALUNOS»; h1 «Alunos»; subtítulo «Consulte e pesquise alunos por nome ou número de processo.»; botão «Registar aluno».
Filtros: «Pesquisar alunos» com placeholder «Nome ou n.º de processo»; «Turma» (Todas as turmas, 9.º B, 10.º A, 10.º B, 11.º C, 12.º A); «Turno» (Todos os turnos, Manhã, Tarde); «Limpar filtros». Contador «6 de 214 alunos».
Cartão full-width com tabela de 6 linhas de 64 px. Colunas: Nome, N.º de processo, Turma, Turno, Ocorrências, Medidas ativas, Último registo, Ação. Avatar de iniciais na primeira coluna; ligação «Abrir ficha».
Linhas: Ana Costa · 2026-0142 · 10.º A · Manhã · 2 · 1 · 18/11/2026; Miguel Pena · 2026-0157 · 10.º A · Manhã · 1 · 1 · 18/11/2026; Sofia Lopes · 2026-0093 · 9.º B · Tarde · 2 · 1 · 21/11/2026; João Baptista · 2026-0118 · 11.º C · Manhã · 1 · 1 · 18/11/2026; Beatriz Ndala · 2026-0201 · 12.º A · Tarde · 1 · 0 · 25/11/2026; Carlos Muanza · 2026-0164 · 10.º B · Manhã · 1 · 0 · 21/11/2026.
Mobile 360: cartões com nome, processo, turma, turno, duas contagens e ligação «Abrir ficha».
Estados: a carregar «A carregar alunos…»; vazio «Ainda não há alunos com estes filtros. Ajuste os filtros ou registe um aluno.»; erro «Não foi possível carregar os alunos. Tente novamente.» + «Tentar novamente».
```

#### 5.4 Turmas

| Campo | Valor |
|---|---|
| Rota | `/turmas` |
| Requisito | RF-07 |
| Ator | Coordenador |
| Componente | `pages/ClassesPage.jsx` |

```text
ECRÃ — TURMAS
Cabeçalho: etiqueta «M2 · TURMAS»; h1 «Turmas»; subtítulo «Turmas do ano letivo 2026/2027, por turno e curso.»; botão «Nova turma».
Filtros: «Turno» (Todos, Manhã, Tarde); «Curso» (Todos, Informática, Eletrónica, Gestão); «Limpar filtros». Contador «4 de 18 turmas».
Grelha 2×2 de cartões, gap 16 px. Cada cartão tem filete superior de 4 px, nome da turma 20/700, curso e turno 13/400, diretor de turma 13/400, e 3 linhas de números separadas por réguas: «32 alunos», «14 ocorrências», «0 medidas em atraso». Ligação «Abrir turma» no fundo.
Cartões: 10.º A · Informática · Manhã · Prof.ª Inês Cabral · 32 · 14 · 0; 9.º B · Informática · Tarde · Prof. Domingos Kiala · 28 · 9 · 1; 11.º C · Eletrónica · Manhã · Prof.ª Lúcia Mateus · 30 · 11 · 0; 12.º A · Gestão · Tarde · Prof. Nuno Ferreira · 26 · 6 · 0.
Nota de rodapé: «Ocorrências contadas de 01/09/2026 a 30/11/2026.»
Mobile 360: um cartão por linha, com os mesmos campos.
```

#### 5.5 Detalhe da turma

| Campo | Valor |
|---|---|
| Rota | `/turmas/:id` |
| Requisito | RF-07, RF-13 |
| Ator | Coordenador |
| Componente | `pages/ClassDetailPage.jsx` |

```text
ECRÃ — TURMA 10.º A
Cabeçalho: breadcrumb «Turmas / 10.º A»; etiqueta «M2 · TURMA»; h1 «10.º A»; subtítulo «Informática · Turno da manhã · Prof.ª Inês Cabral · 32 alunos»; ações «Voltar às turmas» e «Nova ocorrência».
Tabs em segmented control: «Alunos» (ativo), «Ocorrências», «Medidas».
Grelha 8+4. Esquerda: cartão «Alunos» com tabela de 6 linhas de 64 px. Colunas: Nome, N.º de processo, Ocorrências, Medidas ativas, Último registo, Ação. Linhas: Ana Costa 2026-0142 2 1 18/11/2026; Miguel Pena 2026-0157 1 1 18/11/2026; Carla Sebastião 2026-0171 2 1 24/11/2026; Nélson Katchi 2026-0188 1 1 20/11/2026; Beatriz Tavares 2026-0195 0 0 05/10/2026; Paulo Domingos 2026-0203 0 0 28/09/2026. Ligação «Abrir ficha».
Direita: cartão «Resumo da turma» com 3 linhas de rótulo/valor (32 alunos, 14 ocorrências, 0 em atraso); cartão «Direção de turma» com Prof.ª Inês Cabral, e-mail fictício e «Marcar reunião».
Mobile 360: cabeçalho compacto, tabs em fila, cartões de aluno.
```

#### 5.6 Configurações académicas

| Campo | Valor |
|---|---|
| Rota | `/configuracoes` |
| Requisito | RF-04, RF-05, RF-06 |
| Ator | Administrador, Coordenador |
| Componente | `pages/SettingsPage.jsx` |

```text
ECRÃ — CONFIGURAÇÕES ACADÉMICAS
Cabeçalho: etiqueta «SISTEMA · CONFIGURAÇÕES»; h1 «Configurações académicas»; subtítulo «Turnos, cursos e classes do ano letivo 2026/2027.»
Tabs: «Turnos» (ativo), «Cursos», «Classes».
Grelha 8+4. Esquerda: cartão com tabela de 3 linhas. Colunas: Turno, Início, Fim, Turmas, Ação. Linhas: Manhã · 07:30 · 12:30 · 8 · Editar; Tarde · 13:00 · 18:00 · 7 · Editar; Noite · 18:00 · 22:00 · 3 · Editar. Botão «Adicionar turno» no cabeçalho do cartão.
Direita: cartão «Novo turno» com campos «Nome», «Início», «Fim» e botão «Guardar turno»; nota «O turno fica disponível para associação a turmas.»
Mobile 360: tabs em fila, cartões de turno, formulário abaixo.
```

### M3 — Ocorrências

#### 5.7 ★ Ocorrências

| Campo | Valor |
|---|---|
| Rota | `/ocorrencias` |
| Requisito | RF-13 |
| Ator | Coordenador, Funcionário |
| Componente | `pages/OccurrencesPage.jsx` |

```text
ECRÃ — OCORRÊNCIAS (ecrã âncora)
Cabeçalho: etiqueta «M3 · OCORRÊNCIAS»; h1 «Ocorrências»; subtítulo «Acompanhe as ocorrências registadas no turno. Todos os nomes apresentados são fictícios.»; botão «Nova ocorrência».
Filtros: «Pesquisar ocorrências» com placeholder «Nome do aluno ou n.º da ocorrência»; «Turma» (Todas as turmas); «Estado» (Todos, Registada, Em acompanhamento, Concluída, Atrasada); «Limpar filtros». Contador «5 de 5 ocorrências · mais recentes primeiro».
Grelha 8+4. Esquerda: cartão com 5 linhas de 76 px. Cada linha: tile de 40 px tintado por tipo (discussão #FBE7DE, atraso #F1EFEA, telemóvel #E6EEF4, material #F1EFEA, saída #FBE7DE); título 15/600; «#146 · 12.º A · 25/11/2026 15:40» 12/400; chip de estado; avatares de iniciais dos alunos; ligação «Abrir».
Linhas: #146 Saída da sala sem autorização · 12.º A · Beatriz Ndala · Registada · Sem medida; #145 Falta de material recorrente · 10.º B · Carlos Muanza · Registada · Sem medida; #144 Uso de telemóvel em avaliação · 11.º C · João Baptista · Em acompanhamento · Trabalho de reflexão; #143 Atraso repetido · 9.º B · Sofia Lopes · Atrasada · Conversa de orientação; #142 Discussão no intervalo · 10.º A · Ana Costa, Miguel Pena · Concluída · Advertência oral.
Direita: exatamente 3 cartões. «Resumo do turno» com 3 linhas (5 ocorrências, 2 em acompanhamento, 1 em atraso); «Medidas em atraso» com Sofia Lopes, Conversa de orientação, 9 dias, ligação «Ver»; «Últimos contactos» com 18/11 Maria Costa 4 min e 17/11 António Pena 2 min.
Mobile 360: cartões de ocorrência com hora, título, turma, alunos, chip e ligação; filtros dentro de «Filtrar ocorrências»; botão «Nova ocorrência» a toda a largura.
Estados: a carregar «A carregar ocorrências…» com 3 esqueletos; vazio «Ainda não há ocorrências com estes filtros. Ajuste os filtros ou registe uma nova ocorrência.»; erro «Não foi possível carregar as ocorrências. Tente novamente.» + «Tentar novamente».
```

#### 5.8 Detalhe da ocorrência

| Campo | Valor |
|---|---|
| Rota | `/ocorrencias/:id` |
| Requisito | RF-10, RF-12, RF-14, RF-15 |
| Ator | Coordenador, Funcionário |
| Componente | `pages/OccurrenceDetailPage.jsx` |

```text
ECRÃ — OCORRÊNCIA #142
Cabeçalho: breadcrumb «Ocorrências / Ocorrência #142»; h1 «Discussão no intervalo»; chip «Concluída»; metadados «12/11/2026 · 10:35 · Pátio central · Gravidade média · Registada por Coordenação de turno»; ações «Voltar às ocorrências», «Imprimir», «Alterar medida».
Grelha 8+4. Esquerda: cartão «Descrição» com o texto «Discussão entre dois alunos durante o intervalo, junto ao bloco B. Interveio o professor Domingos Kiala e a funcionária Teresa Nzinga. Não houve danos materiais.»; cartão «Alunos envolvidos» com 2 linhas de 64 px (Ana Costa · 10.º A · 2026-0142 · «Abrir ficha»; Miguel Pena · 10.º A · 2026-0157 · «Abrir ficha»); cartão «Testemunhas» com Domingos Kiala (professor) e Teresa Nzinga (funcionária).
Direita: cartão «Medidas» com 2 linhas (Ana Costa — Advertência oral — Cumprida em 18/11/2026; Miguel Pena — Advertência oral — Cumprida em 18/11/2026) e uma linha vertical datada: 12/11/2026 Registada · 18/11/2026 Cumprida; cartão «Contactos» com 18/11/2026 · 17:05 · Chamada a Maria Costa (mãe) · 4 min · «Medida comunicada; encarregado confirmou o cumprimento.» e botão «Registar contacto».
Mobile 360: coluna única; descrição, alunos, testemunhas, medidas e contactos; ações no topo.
Nota de perfil: no perfil FUNCIONÁRIO, «Alterar medida» não aparece.
```

#### 5.9 Nova ocorrência

| Campo | Valor |
|---|---|
| Rota | `/ocorrencias/nova` |
| Requisito | RF-10, RF-11, RF-12 |
| Ator | Coordenador, Funcionário |
| Componente | `pages/NewOccurrencePage.jsx` |

```text
ECRÃ — NOVA OCORRÊNCIA
Cabeçalho: etiqueta «M3 · REGISTO»; h1 «Nova ocorrência»; subtítulo «Registe o sucedido. A medida é aplicada depois, na ocorrência.»; ações «Cancelar» e «Guardar ocorrência».
Grelha 7+5. Esquerda: cartão com campos «Data» (12/11/2026), «Hora» (10:35), «Local» (Pátio central), «Gravidade» (Média; ajuda «Baixa: sem interrupção. Média: interrupção do funcionamento normal. Alta: risco para pessoas ou bens.»), «Descrição» (área de texto com «Discussão entre dois alunos durante o intervalo, junto ao bloco B. Interveio o professor Domingos Kiala e a funcionária Teresa Nzinga.»), «Alunos envolvidos» (Ana Costa · 10.º A · 2026-0142 [Remover]; Miguel Pena · 10.º A · 2026-0157 [Remover]; botão «Adicionar aluno»), «Testemunhas» (Domingos Kiala · Professor [Remover]; Teresa Nzinga · Funcionária [Remover]; botão «Adicionar testemunha»).
Direita: cartão «O que acontece a seguir» com 3 passos numerados: «1. A ocorrência fica Registada. 2. O coordenador aplica a medida a cada aluno. 3. O contacto com o encarregado fica no histórico.»; cartão «Resumo» com data, local, gravidade, 2 alunos e 2 testemunhas; nota «Depois de registada uma medida, a ocorrência não pode ser eliminada.»
Estado de erro: resumo no topo «Não foi possível guardar. Corrija os campos assinalados.»; junto ao campo «Associe pelo menos um aluno à ocorrência.»; junto à descrição «Descreva o sucedido em pelo menos 20 caracteres.»
Mobile 360: uma coluna; botão «Guardar ocorrência» fixo no fundo; alunos e testemunhas em cartões de 56 px.
```

### M4 — Medidas

#### 5.10 Aplicar medida

| Campo | Valor |
|---|---|
| Rota | `/ocorrencias/:id/medida` |
| Requisito | RF-14 |
| Ator | Coordenador, Administrador |
| Componente | `pages/ApplyMeasurePage.jsx` |

```text
ECRÃ — APLICAR MEDIDA
Cabeçalho: breadcrumb «Ocorrências / #142 / Medida»; etiqueta «M4 · MEDIDA»; h1 «Aplicar medida»; subtítulo «Ocorrência #142 · Discussão no intervalo · 12/11/2026».
Grelha 7+5. Esquerda: cartão de contexto com Ana Costa · 10.º A · 2026-0142 e o chip «Sem medida»; formulário com «Medida» (Advertência oral, Conversa de orientação, Trabalho de reflexão, Comunicação ao encarregado, Suspensão de atividades extracurriculares), «Prazo» (21/11/2026), «Observações» (área de texto), botões «Guardar medida» e «Cancelar».
Direita: cartão «Regras» com 3 linhas: «Uma medida pertence a uma ocorrência e a um aluno.»; «Só o coordenador e o administrador aplicam medidas.»; «Depois de registada, a ocorrência não pode ser eliminada.»; cartão «Histórico» com «12/11/2026 · Ocorrência registada» e «— · Medida por aplicar».
Estado de erro: «Escolha a medida e indique o prazo. O prazo não pode ser anterior a 12/11/2026.»
Mobile 360: contexto, formulário e regras em coluna; botão de 48 px.
Nota: esta tela é uma página própria; pode ser apresentada como modal de 560 px no detalhe da ocorrência, mantendo os mesmos campos.
```

#### 5.11 Medidas

| Campo | Valor |
|---|---|
| Rota | `/medidas` |
| Requisito | RF-15, RF-22 |
| Ator | Coordenador |
| Componente | `pages/MeasuresPage.jsx` |

```text
ECRÃ — MEDIDAS
Cabeçalho: etiqueta «M4 · ACOMPANHAMENTO»; h1 «Medidas»; subtítulo «Acompanhe prazos e cumprimento das medidas aplicadas.»; botão «Nova ocorrência».
Filtros: «Pesquisar medidas»; «Estado» (Todas, Em acompanhamento, Cumprida, Em atraso); «Turma»; «Prazo» (Todos, Esta semana, Este mês); «Limpar filtros». Contador «4 de 4 medidas · prazo mais próximo primeiro».
Grelha 8+4. Esquerda: cartão com tabela de 4 linhas de 64 px. Colunas: Aluno, Ocorrência, Medida, Aplicada em, Prazo, Estado, Ação. Linhas: Ana Costa · #142 · Advertência oral · 12/11/2026 · 18/11/2026 · Cumprida · Abrir; Miguel Pena · #142 · Advertência oral · 12/11/2026 · 18/11/2026 · Cumprida · Abrir; Sofia Lopes · #143 · Conversa de orientação · 14/11/2026 · 21/11/2026 · Em atraso (9 dias) · Abrir; João Baptista · #144 · Trabalho de reflexão · 18/11/2026 · 02/12/2026 · Em acompanhamento · Abrir.
Direita: cartão «Resumo» com 3 linhas (2 cumpridas, 1 em acompanhamento, 1 em atraso); cartão «Atrasos» com Sofia Lopes, 9 dias, ligação «Ver ocorrência #143»; cartão «Próximo prazo» com João Baptista, 02/12/2026, «Faltam 2 dias».
Mobile 360: cartões com aluno, medida, prazo e chip; filtros dentro de «Filtrar medidas».
```

### M5 — Histórico do aluno

#### 5.12 ★ Ficha do aluno

| Campo | Valor |
|---|---|
| Rota | `/alunos/:id` |
| Requisito | RF-16, RF-21, RF-22 |
| Ator | Coordenador, Funcionário |
| Componente | `pages/StudentProfilePage.jsx` |

```text
ECRÃ — FICHA DO ALUNO
Cabeçalho: breadcrumb «Ocorrências / Alunos / Ficha do aluno»; cartão de identidade full-width de 128 px com avatar de iniciais 72 px (fundo #B23A1E, texto branco), nome «Ana Costa» 24/700, «Turma 10.º A · Turno da manhã · N.º 2026-0142», «Encarregado de educação: Maria Costa (dados fictícios)»; botões «Voltar às ocorrências», «Registar ocorrência» e «Imprimir histórico».
Tabs: «Histórico» (ativo), «Medidas», «Contactos».
Grelha 8+4. Esquerda: cartão «Histórico do aluno» com contador «4 registos · mais recente primeiro» e 4 itens de 88 px com data em coluna de 64 px (mono), rail vertical de 1 px, tile de tipo 32 px, título, descrição e chip:
1. 18/11/2026 — Contacto com encarregado · «Chamada a Maria Costa para comunicar a medida e o acompanhamento.» · Duração: 4 min.
2. 12/11/2026 — Ocorrência disciplinar · «Discussão no intervalo com dois colegas. Testemunhas: professor e funcionária.» · Medida: Advertência oral · Cumprida em 18/11/2026 · «Ver ocorrência #142».
3. 05/10/2026 — Ocorrência disciplinar · «Atraso repetido.» · Medida: Conversa de orientação · Concluída.
4. 22/09/2026 — Reunião de acompanhamento · «Reunião com Maria Costa e a diretora de turma, Prof.ª Inês Cabral.» · Participantes: 3.
Direita: cartão «Medidas» com 2 linhas e estado; cartão «Encarregado» com Maria Costa, telefone fictício «+244 923 000 142», «2 contactos» e botão «Registar contacto».
Variante com atraso (Sofia Lopes): bloco de alerta com borda esquerda de 4 px #A61B1B, ▲ e texto «1 medida em atraso · Conversa de orientação · prazo 21/11/2026 · 9 dias em atraso», ligação «Ver ocorrência #143». Não usar pill vermelha.
Estados: a carregar «A carregar histórico…»; vazio «Este aluno ainda não tem registos no histórico.»; erro «Não foi possível carregar o histórico. Tente novamente.» + «Tentar novamente».
Mobile 360: identidade, tabs, timeline e cartões laterais em coluna; botões de 48 px.
```

### Extras

#### 5.13 Encarregados e contactos

| Campo | Valor |
|---|---|
| Rota | `/encarregados` |
| Requisito | RF-17, RF-18 |
| Ator | Coordenador |
| Componente | `pages/GuardiansPage.jsx` |

```text
ECRÃ — ENCARREGADOS
Cabeçalho: etiqueta «EXTRA · FAMÍLIAS»; h1 «Encarregados»; subtítulo «Contactos e histórico de comunicação com as famílias.»; botão «Registar contacto».
Filtros: «Pesquisar encarregados»; «Turma»; «Último contacto» (Todos, Últimos 7 dias, Últimos 30 dias, Sem contacto); «Limpar filtros». Contador «6 de 198 encarregados».
Grelha 8+4. Esquerda: cartão com tabela de 6 linhas de 64 px. Colunas: Encarregado, Aluno, Contacto, Último contacto, Contactos, Ação. Linhas: Maria Costa · Ana Costa · +244 923 000 142 · 18/11/2026 · 2 · Abrir; António Pena · Miguel Pena · +244 923 000 157 · 17/11/2026 · 1 · Abrir; Helena Lopes · Sofia Lopes · +244 923 000 093 · 21/11/2026 · 2 · Abrir; Paulo Baptista · João Baptista · +244 923 000 118 · 18/11/2026 · 1 · Abrir; Esperança Ndala · Beatriz Ndala · +244 923 000 201 · — · 0 · Abrir; José Muanza · Carlos Muanza · +244 923 000 164 · 21/11/2026 · 1 · Abrir.
Direita: cartão «Contactos recentes» com 3 linhas (18/11 Maria Costa 4 min; 21/11 Helena Lopes 3 min; 17/11 António Pena 2 min); cartão «Sem contacto» com Esperança Ndala e ligação «Registar primeiro contacto».
Mobile 360: cartões com encarregado, aluno, telefone e último contacto.
```

#### 5.14 Relatório do trimestre

| Campo | Valor |
|---|---|
| Rota | `/relatorios` |
| Requisito | RF-19, RF-21 |
| Ator | Coordenador |
| Componente | `pages/ReportsPage.jsx` |

```text
ECRÃ — RELATÓRIO DO 1.º TRIMESTRE
Cabeçalho: etiqueta «EXTRA · RELATÓRIOS»; h1 «Relatório do 1.º trimestre»; subtítulo «Ocorrências, medidas e contactos por turma. Documento para impressão.»; filtros «Turma: 10.º A», «Período: 01/09/2026–30/11/2026»; ações «Gerar relatório», «Imprimir», «Exportar CSV».
Documento full-width dentro do shell: cabeçalho «ISPTEC · Caderneta Digital do Coordenador de Turno»; «Relatório do 1.º trimestre · 10.º A · 01/09/2026–30/11/2026»; «Emitido em 30/11/2026 às 09:14 por Coordenação de turno».
Faixa escura de 140 px, fundo #1E2A32, raio 16 px, com 4 números em #F2B705: 32 alunos, 14 ocorrências, 11 medidas, 0 atrasos; rótulos em 11/600 maiúsculas.
«Ocorrências por tipo»: tabela Tipo | Total | Percentagem — Discussão 5 | 36%; Atraso 4 | 29%; Falta de material 3 | 21%; Outros 2 | 14%. Uma única barra horizontal segmentada com legenda textual por baixo; nenhum gráfico circular.
«Alunos com ocorrências»: tabela Nome | N.º | Ocorrências | Medidas | Em atraso — Ana Costa 2026-0142 2 1 0; Miguel Pena 2026-0157 1 1 0; Carla Sebastião 2026-0171 2 1 0; Nélson Katchi 2026-0188 1 1 0. Rodapé «10 alunos com registos; 22 sem ocorrências.»
Rodapé do documento: «Dados fictícios, ao abrigo da Lei n.º 22/11. Página 1 de 2.»
Mobile 360: documento numa coluna; a faixa escura passa a 2×2; a tabela mantém rótulos e valores.
```

#### 5.15 Reuniões

| Campo | Valor |
|---|---|
| Rota | `/reunioes` |
| Requisito | RF-20 |
| Ator | Coordenador |
| Componente | `pages/MeetingsPage.jsx` |

```text
ECRÃ — REUNIÕES
Cabeçalho: etiqueta «EXTRA · ACOMPANHAMENTO»; h1 «Reuniões»; subtítulo «Acompanhamento com alunos, encarregados e direção de turma.»; botão «Agendar reunião».
Filtros: «Estado» (Todas, Agendada, Realizada, Cancelada); «Turma»; «Período»; «Limpar filtros». Contador «3 de 3 reuniões».
Grelha 8+4. Esquerda: cartão com tabela de 3 linhas de 72 px. Colunas: Data, Aluno, Participantes, Estado, Ação. Linhas: 02/12/2026 10:00 · João Baptista · Paulo Baptista, Prof.ª Lúcia Mateus · Agendada · Abrir; 05/11/2026 15:30 · Sofia Lopes · Helena Lopes, Prof. Domingos Kiala · Realizada · Abrir; 22/09/2026 09:00 · Ana Costa · Maria Costa, Prof.ª Inês Cabral · Realizada · Abrir.
Direita: cartão «Próxima reunião» com 02/12/2026, 10:00, João Baptista, participantes e botão «Ver detalhes»; cartão «Resumo» com 1 agendada, 2 realizadas, 0 canceladas.
Mobile 360: cartões com data, aluno, participantes e chip.
```

---

## 6. Rastreabilidade

| Ecrã | Rota | Módulo | Requisitos | Sprint |
|---|---|---|---|---|
| Entrar | `/entrar` | M1 | RF-01, RF-02 | S2 |
| Utilizadores | `/utilizadores` | M1 | RF-03 | S2 |
| Alunos | `/alunos` | M2 | RF-09 | S3 |
| Turmas | `/turmas` | M2 | RF-07 | S3 |
| Detalhe da turma | `/turmas/:id` | M2 | RF-07, RF-13 | S3 |
| Configurações | `/configuracoes` | M2 | RF-04, RF-05, RF-06 | S3 |
| Ocorrências | `/ocorrencias` | M3 | RF-13 | S3 |
| Detalhe da ocorrência | `/ocorrencias/:id` | M3/M4 | RF-10, RF-12, RF-14, RF-15 | S3/S4 |
| Nova ocorrência | `/ocorrencias/nova` | M3 | RF-10, RF-11, RF-12 | S3 |
| Aplicar medida | `/ocorrencias/:id/medida` | M4 | RF-14 | S4 |
| Medidas | `/medidas` | M4 | RF-15, RF-22 | S4 |
| Ficha do aluno | `/alunos/:id` | M5 | RF-16, RF-21, RF-22 | S4 |
| Encarregados | `/encarregados` | Extra | RF-17, RF-18 | S4/S5 |
| Relatório | `/relatorios` | Extra | RF-19, RF-21 | S5 |
| Reuniões | `/reunioes` | Extra | RF-20 | S5 |

---

## 7. Correções rápidas

```text
CORREÇÃO — apareceu um template de administração
Mantém os dados e o ecrã. Remove cartões KPI, gráficos, ícones decorativos e pills. Reconstrói com a grelha 8+4, a barra lateral de 232 px com ícone e texto, as linhas de 64–76 px com tile tintado e a coluna direita com exatamente 3 cartões. Não acrescentes secções.
```

```text
CORREÇÃO — apareceu uma app de cursos com fotografias
Remove fotografias, ilustrações, avatares gerados e gradientes. Mantém apenas cartões tintados, avatar de iniciais e a timeline com rail de horas. A navegação mobile é uma barra fixa com 4 atalhos.
```

```text
CORREÇÃO — apareceu uma landing page
Remove o hero de marketing, os CTAs promocionais e as fotografias. A faixa escura é o resumo funcional do turno, com números e rótulos. O conteúdo começa imediatamente abaixo.
```

```text
CORREÇÃO — o texto saiu em inglês
Reescreve todo o texto visível em português de Portugal, sem traduzir os nomes próprios nem a marca. Mantém exatamente as strings fornecidas. Não uses «Dashboard», «Class», «Status», «Search», «Save» ou «Back».
```

---

## 8. Checklist antes de guardar cada imagem

- [ ] Todos os textos visíveis em português de Portugal; nenhuma palavra em inglês.
- [ ] Datas `dd/mm/aaaa` e horas `HH:mm`.
- [ ] Etiquetas visíveis acima de todos os campos.
- [ ] Estado com texto + forma, nunca só cor.
- [ ] Contraste de texto ≥ 4,5:1; controlos e foco ≥ 3:1.
- [ ] Foco visível; alvos ≥ 44 px em mobile.
- [ ] Sem fotografias, ilustrações ou avatares gerados.
- [ ] Sem cartões KPI, gráficos decorativos, gradientes ou molduras de browser.
- [ ] Dados fictícios e aviso visível nas telas com nomes.
- [ ] Versão de 1280 px e versão de 360 px sem scroll horizontal.
- [ ] Nomes de ficheiro: `<ecra>-1280.png` e `<ecra>-360.png` em `docs/prototipo/imagens/`.
