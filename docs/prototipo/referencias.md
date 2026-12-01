# Referências das telas — Caderneta Digital do Coordenador de Turno

**Versão:** 1.1 · **Data:** 30/11/2026 · **Responsável:** Mayele Da Cruz (Frontend) · **Sprint:** 1/2 (protótipo)

Este ficheiro é a **fonte de referência para a elaboração da interface**. Define as três telas do protótipo, nos dois tamanhos exigidos (360 px e 1280 px), com todos os textos em **português de Portugal**. Serve de guião para gerar os rascunhos no Stitch, para traduzir o que o Stitch produzir em inglês e para verificar a acessibilidade antes de implementar em React.

Índice do protótipo: [README.md](README.md) · [design-system.md](design-system.md) · [decisoes.md](decisoes.md) · [guia para a equipa frontend](../frontend/componentes.md).

Âmbito: produto mínimo do Lab 02 — autenticação, ocorrências e histórico do aluno. Os dados de exemplo são **todos fictícios**, em cumprimento da Lei n.º 22/11.

---

## 1. Inventário de telas e ficheiros de imagem

| # | Tela | Objetivo principal | Ficheiro 360 px | Ficheiro 1280 px |
|---|---|---|---|---|
| 1 | **Entrar** (login) | Autenticar por palavra-passe com acesso por perfil. | `imagens/login-360.png` | `imagens/login-1280.png` |
| 2 | **Painel — ocorrências** | Listar, pesquisar e abrir ocorrências do turno. | `imagens/painel-ocorrencias-360.png` | `imagens/painel-ocorrencias-1280.png` |
| 3 | **Ficha do aluno — histórico** | Consultar o histórico individual de um aluno. | `imagens/ficha-aluno-360.png` | `imagens/ficha-aluno-1280.png` |

> As seis imagens já existem em `docs/prototipo/imagens/` e estão ligadas no README. Foram geradas no Stitch e redimensionadas para terem **exatamente 360 px ou 1280 px de largura** (a altura acompanha a proporção da captura de página inteira). O inventário visual está em [README.md](README.md).

Fluxo: `Entrar` → `Painel — ocorrências` → `Ficha do aluno — histórico` → «Voltar às ocorrências» → `Painel — ocorrências`. O botão «Terminar sessão» regressa a `Entrar`.

---

## 2. Convenções visuais e de acessibilidade

### 2.1 Tokens de cor (contraste verificado)

| Token | Valor | Uso | Contraste |
|---|---|---|---|
| `--azul-900` | `#0b2a4a` | Fundo da página de entrada / cabeçalho escuro | 14,5:1 com branco |
| `--azul-700` | `#14532d` | Texto de etiquetas sobre fundo claro | 8,9:1 com branco; 8,1:1 com `#dcfce7` |
| `--azul-600` | `#1d4ed8` | Botão principal, foco, ligações | 6,6:1 com branco |
| `--texto` | `#111827` | Texto principal | 16,9:1 com branco |
| `--texto-suave` | `#374151` | Texto secundário e metadados | 10,2:1 com branco |
| `--fundo` | `#f3f4f6` | Fundo das páginas autenticadas | — |
| `--branco` | `#ffffff` | Cartões e texto sobre fundo escuro | — |
| `--erro` | `#991b1b` | Mensagens de erro e bordo inválido | 8,3:1 com branco |
| `--borda` | **`#6b7280`** | Bordo de campos e controlos interativos | 4,8:1 com branco |

**Ajuste obrigatório:** o CSS atual usa `#d1d5db` como bordo (`frontend/src/index.css`). Esse valor dá cerca de **1,4:1** com branco e **não cumpre o critério 1.4.11 (Contraste não textual, AA)**. Substituir por `#6b7280` ou mais escuro antes de considerar o protótipo conforme.

Regras:

- Texto normal: mínimo **4,5:1**; texto grande (≥ 24 px ou ≥ 18,66 px negrito): mínimo **3:1** (WCAG 2.2, 1.4.3).
- Controlos e estados de foco: mínimo **3:1** contra o fundo adjacente (1.4.11).
- O foco visível é **obrigatório**: `outline: 3px solid #1d4ed8; outline-offset: 2px`. Nunca usar `outline: none`.
- Não usar cor como único meio de informação: o estado «Atrasada» tem texto + ícone/padrão, não só cor vermelha.

### 2.2 Tipografia, espaçamento e alvos

- Fonte: `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`.
- Base: **16 px**; título principal 24 px (desktop) / 20 px (360 px); metadados 14 px; nunca abaixo de 12 px para informação essencial.
- Campos de formulário com `font-size: 16 px` no telemóvel (evita zoom automático no iOS).
- Alvos tocáveis: **mínimo 44 × 44 px** (o AA da WCAG 2.2 exige 24 × 24 px — critério 2.5.8 —, mas 44 px dá margem de segurança).
- Espaçamento entre campos: 16 px; entre secções: 24 px; margem lateral: 16 px em 360 px e 24 px em 1280 px.
- Largura útil do conteúdo em desktop: até 1152 px, centrada.

### 2.3 Texto e idioma

- Todos os textos visíveis, mensagens de erro, `title`, `placeholder` e texto alternativo em **português de Portugal**.
- O nome «Caderneta Digital do Coordenador de Turno» e a marca ISPTEC não se traduzem.
- O Stitch gera frequentemente texto em inglês: aplicar a tabela de tradução da secção 6 **antes** de aprovar qualquer imagem.
- Numerais e datas no formato `dd/mm/aaaa`; hora `HH:mm`.

---

## 3. Tela 1 — Entrar (login)

### 3.1 Objetivo e conteúdo

Autenticar o coordenador de turno por e-mail institucional e palavra-passe. Perfil previsto: `coordenador` (a API aplicará o controlo por perfil na Sprint 2).

**Textos exatos (PT):**

| Elemento | Texto |
|---|---|
| Marca | `ISPTEC · Engenharia de Software I` |
| Título (`h1`) | `Caderneta Digital do Coordenador de Turno` |
| Subtítulo | `Entre com a sua conta institucional para consultar alunos, turmas e ocorrências.` |
| Etiqueta 1 | `E-mail` |
| Etiqueta 2 | `Palavra-passe` |
| Botão | `Entrar` |
| Erro de e-mail vazio | `Escreva o seu e-mail institucional (ex.: nome@isptec.co.ao).` |
| Erro de e-mail inválido | `O e-mail não parece válido. Confirme se tem «@» e o domínio.` |
| Erro de palavra-passe vazia | `Escreva a sua palavra-passe. Se a esqueceu, contacte o administrador.` |
| Erro de palavra-passe curta | `A palavra-passe deve ter pelo menos 8 caracteres.` |
| Erro de credenciais (API) | `E-mail ou palavra-passe incorretos. Confirme os dados e tente novamente.` |
| Nota do protótipo | `Protótipo: validação demonstrada no ecrã. A autenticação com JWT entra na Sprint 2. Use dados fictícios.` |

### 3.2 Estrutura — 1280 px

```
+------------------------------------------------------------------+
|  Fundo: degradê #0b2a4a -> #123c63                               |
|                                                                  |
|                 +--------------------------------+               |
|                 | ISPTEC · ENGENHARIA DE...      |               |
|                 | Caderneta Digital do           |   416 px       |
|                 | Coordenador de Turno           |   cartão branco|
|                 | Entre com a sua conta...       |   raio 12 px   |
|                 |                                |   padding 32 px|
|                 | E-mail                         |               |
|                 | [________________________]      |               |
|                 | Palavra-passe                  |               |
|                 | [________________________]      |               |
|                 | [        Entrar        ]        |               |
|                 | Protótipo: validação...         |               |
|                 +--------------------------------+               |
+------------------------------------------------------------------+
```

- Cartão centrado vertical e horizontalmente, `max-width: 416 px`, `padding: 32 px`, raio `12 px`, sombra discreta.
- Ordem de leitura: marca → `h1` → subtítulo → campo «E-mail» → campo «Palavra-passe» → botão → nota.
- Sem logótipo com informação essencial; se for adicionado, precisa de `alt="ISPTEC"` ou `alt=""` se for decorativo.

### 3.3 Estrutura — 360 px

- Margem da página: **16 px**; cartão ocupa a largura restante (**328 px**), `padding: 24 px`.
- `h1` desce para **20 px**; subtítulo permanece 16 px.
- Campos e botão em coluna única; botão com altura mínima **48 px** e largura total.
- Nota do protótipo com 14 px e linha divisória por cima.
- Nunca cortar a palavra-passe com `overflow: hidden`; usar quebra de linha natural.

### 3.4 Estados e comportamento

| Estado | O que aparece | Requisito |
|---|---|---|
| Inicial | Etiquetas visíveis, nenhum erro. | `label` associado a `input` por `htmlFor`/`id`. |
| Inválido | Mensagem por debaixo do campo, `role="alert"`, `aria-invalid="true"`, `aria-describedby` aponta para a mensagem. | 3.3.1 e 3.3.3 (AA) |
| Erro do servidor | Mensagem «E-mail ou palavra-passe incorretos…» no topo do formulário; foco movido para essa mensagem. | 4.1.3 (AA) |
| A carregar | Botão passa a «A entrar…» com `aria-busy="true"`; não desaparecer. | 4.1.3 |
| Sucesso | Navegação para o painel; `h1` do painel recebe o foco. | 2.4.3 |

Navegação por teclado: `Tab` percorre e-mail → palavra-passe → Entrar; `Enter` no campo submete o formulário. Não usar `div` clicável.

---

## 4. Tela 2 — Painel com lista de ocorrências

### 4.1 Objetivo e conteúdo

Permitir ao coordenador ver, filtrar e abrir ocorrências disciplinares. Corresponde aos módulos 3 e 4 do produto mínimo e à pergunta «o que aconteceu e quem esteve envolvido?».

**Textos exatos (PT):**

| Elemento | Texto |
|---|---|
| Marca | `Caderneta Digital` |
| Perfil | `Coordenador de turno` |
| Botão de sessão | `Terminar sessão` |
| Título (`h1`) | `Ocorrências` |
| Subtítulo | `Acompanhe as ocorrências registadas no turno. Todos os nomes apresentados são fictícios.` |
| Pesquisa | `Pesquisar ocorrências` |
| Filtro 1 | `Turma` |
| Filtro 2 | `Estado` |
| Opções de Estado | `Todos`, `Registada`, `Em acompanhamento`, `Concluída`, `Atrasada` |
| Botão principal | `Nova ocorrência` |
| Colunas | `Data`, `Ocorrência`, `Turma`, `Alunos envolvidos`, `Estado`, `Medida`, `Ações` |
| Ação por linha | `Abrir ficha do aluno` |
| Vazio | `Ainda não há ocorrências com estes filtros. Ajuste os filtros ou registe uma nova ocorrência.` |
| Erro | `Não foi possível carregar as ocorrências. Tente novamente.` |
| Botão de erro | `Tentar novamente` |

### 4.2 Estrutura — 1280 px

```
+--------------------------------------------------------------------------------+
| Caderneta Digital            Coordenador de turno   [Terminar sessão]          |  barra 72 px
+--------------------------------------------------------------------------------+
| Ocorrências                                                                     |
| Acompanhe as ocorrências ...                        [ Nova ocorrência ]         |
+--------------------------------------------------------------------------------+
| [Pesquisar ocorrências] [Turma: Todas v] [Estado: Todos v] [Limpar filtros]    |
+--------------------------------------------------------------------------------+
| Data       | Ocorrência     | Turma  | Alunos            | Estado | Medida | Ações |
| 12/11/2026 | Discussão no   | 10.º A | Ana Costa,        | Em     | Adv.   | Abrir |
| 10:35      | intervalo #142 |        | Miguel Pena       | acomp. | oral   | ficha |
| 14/11/2026 | Atraso         | 9.º B  | Sofia Lopes       | Atrasada| —     | Abrir |
+--------------------------------------------------------------------------------+
```

- Barra superior branca com `border-bottom: 1px solid #6b7280`; altura alvo 72 px.
- Filtros: cada campo com **etiqueta visível** acima; `select` com seta textual/CSS, não apenas cor.
- Tabela com `caption` invisível mas presente: `Lista de ocorrências do turno`. Cabeçalhos com `<th scope="col">`.
- Estado representado por **texto + forma**: `● Em acompanhamento`, `▲ Atrasada`, `✓ Concluída`. A forma é complemento, nunca substituto do texto.
- Cada ação é um `<a>` com texto descriptivo; se for ícone, `aria-label="Abrir ficha de Ana Costa"`.
- Ordenação padrão: data mais recente primeiro. Indicador de ordenação com texto «Mais recentes primeiro».

### 4.3 Estrutura — 360 px

- A barra superior passa a duas linhas: marca + perfil na primeira, «Terminar sessão» na segunda — ou menu com botão de 44 px.
- **A tabela não é usada.** Cada ocorrência passa a um cartão:

```
+--------------------------------+
| 12/11/2026 · 10:35   ● Em acomp.|
| Discussão no intervalo #142     |
| Turma 10.º A                    |
| Alunos: Ana Costa, Miguel Pena  |
| Medida: Advertência oral        |
| [ Abrir ficha do aluno ]        |
+--------------------------------+
```

- Filtros agrupados dentro de `<details>` com `<summary>Filtrar ocorrências</summary>`; o resumo é um alvo de 44 px e não depende de um ícone isolado.
- Botão «Nova ocorrência» a toda a largura, acima da lista (não fixo, para não tapar o último cartão).
- Sem scroll horizontal: nenhuma tabela com 7 colunas em 360 px.

### 4.4 Estados e comportamento

| Estado | Comportamento |
|---|---|
| A carregar | 3 esqueletos de cartão com `aria-busy="true"` e texto «A carregar ocorrências…» para leitores de ecrã. |
| Vazio | Mensagem exata da secção 4.1 + botão «Nova ocorrência». |
| Erro | Mensagem exata + botão «Tentar novamente»; foco na mensagem. |
| Filtro ativo | Contador visível: `3 de 24 ocorrências` (atualizado via `aria-live="polite"`). |
| Teclado | `Tab` percorre pesquisa → turma → estado → limpar → nova ocorrência → linhas/cartões. `Enter` abre a ficha. |

---

## 5. Tela 3 — Ficha do aluno com histórico

### 5.1 Objetivo e conteúdo

Responder a «o coordenador quer saber se a medida foi cumprida e se o encarregado já foi contactado». Mostra a identificação do aluno e a cronologia de ocorrências, medidas e contactos.

**Textos exatos (PT):**

| Elemento | Texto |
|---|---|
| Navegação | `Ocorrências / Ficha do aluno` |
| Título (`h1`) | `Ana Costa` *(nome fictício)* |
| Metadados | `Turma 10.º A · Turno da manhã` |
| Identificador | `N.º de aluno: 2026-0142` |
| Encarregado | `Encarregado de educação: Maria Costa (dados fictícios)` |
| Ação 1 | `Voltar às ocorrências` |
| Ação 2 | `Registar ocorrência` |
| Secção | `Histórico do aluno` |
| Contador | `4 registos · mais recente primeiro` |
| Item 1 | `12/11/2026 — Ocorrência disciplinar` · `Discussão no intervalo com dois colegas. Testemunhas: professor e funcionário.` · `Medida: Advertência oral · Cumprida em 18/11/2026` · `Ver ocorrência #142` |
| Item 2 | `18/11/2026 — Contacto com encarregado` · `Chamada a Maria Costa para comunicar a medida e o acompanhamento.` |
| Item 3 | `05/10/2026 — Ocorrência disciplinar` · `Atraso repetido.` · `Medida: Conversa de orientação · Concluída` |
| Vazio | `Este aluno ainda não tem registos no histórico.` |
| Erro | `Não foi possível carregar o histórico. Tente novamente.` |

### 5.2 Estrutura — 1280 px

```
+--------------------------------------------------------------------------------+
| Caderneta Digital        Coordenador de turno     [Terminar sessão]            |
+--------------------------------------------------------------------------------+
| <- Ocorrências / Ficha do aluno                                                 |
+--------------------------------------------------------------------------------+
| +--------------------------+  +------------------------------------------------+ |
| | [AC] Ana Costa           |  | Histórico do aluno                             | |
| | Turma 10.º A · Manhã     |  | 4 registos · mais recente primeiro             | |
| | N.º 2026-0142            |  | --------------------------------------------   | |
| | Encarregado: Maria Costa |  | 12/11/2026 — Ocorrência disciplinar           | |
| | [Voltar às ocorrências]  |  | Discussão no intervalo ...                    | |
| | [Registar ocorrência]    |  | Medida: Advertência oral · Cumprida 18/11     | |
| +--------------------------+  | [Ver ocorrência #142]                          | |
|       320 px                  | --------------------------------------------   | |
|                               | 18/11/2026 — Contacto com encarregado ...      | |
|                               +------------------------------------------------+ |
+--------------------------------------------------------------------------------+
```

- Grelha de duas colunas: `320 px` + `1fr`, com `gap: 24 px`.
- As iniciais `[AC]` são decorativas: `aria-hidden="true"` — o nome já está no `h1`.
- Cronologia com `<ol>` e `<li>`; cada item tem data legível em texto (não `datetime` visível apenas). Usar `<time datetime="2026-11-12">12/11/2026</time>`.
- Ligações com texto completo («Ver ocorrência #142»), nunca «clique aqui».
- O estado da medida aparece como texto: `Cumprida`, `Em acompanhamento`, `Atrasada`, `Sem medida`.

### 5.3 Estrutura — 360 px

- Coluna única: cartão de identificação primeiro, histórico a seguir, `gap: 16 px`.
- Botões «Voltar às ocorrências» e «Registar ocorrência» empilhados, ambos com 48 px de altura; o primário («Registar ocorrência») em destaque.
- Cada item da cronologia com bordo esquerdo de 4 px na cor `--azul-600` e `padding-left: 12 px` (o bordo é decorativo; o texto identifica o item).
- Sem texto cortado em «N.º de aluno»: quebrar linha após o dois-pontos se necessário.

### 5.4 Estados e comportamento

| Estado | Comportamento |
|---|---|
| A carregar | Esqueleto do cartão + texto «A carregar histórico…». |
| Vazio | Mensagem exata da secção 5.1. |
| Erro | Mensagem exata + botão «Tentar novamente» com foco na mensagem. |
| Teclado | `Tab` percorre navegação → voltar → registar → ligações do histórico. O `h1` recebe o foco ao entrar na tela (`tabIndex={-1}`). |
| Leitor de ecrã | A cronologia é uma lista ordenada; cada item anuncia data, tipo e estado da medida. |

---

## 6. Tradução obrigatória do Stitch (EN → PT)

O Stitch tende a gerar inglês. **Substituir todas as ocorrências** da tabela antes de guardar a imagem e antes de passar o texto para o React:

| Inglês gerado | Português a usar |
|---|---|
| Sign in / Login | Entrar |
| Email | E-mail |
| Password | Palavra-passe |
| Forgot password? | (não incluir no protótipo — contactar o administrador) |
| Dashboard / Home | Painel |
| Occurrences / Incidents | Ocorrências |
| Search occurrences | Pesquisar ocorrências |
| Class / Grade | Turma |
| Status | Estado |
| New occurrence | Nova ocorrência |
| Student record / Student profile | Ficha do aluno |
| History | Histórico |
| Measures applied | Medidas aplicadas |
| Academic year | Ano letivo |
| Save / Cancel | Guardar / Cancelar |
| Back | Voltar |
| No results | Ainda não há ocorrências com estes filtros… |
| Loading… | A carregar… |
| Try again | Tentar novamente |
| Sign out | Terminar sessão |

Regras de tradução:

1. «Turma» e não «Classe» (terminologia do enunciado).
2. «Ocorrência» e não «Incidente».
3. «Medida» e não «Sanção» (o enunciado fala em medidas aplicadas).
4. «Encarregado de educação» por extenso na primeira menção.
5. Ao gerar com o Stitch, escrever o prompt já em português **e** acrescentar: *«All visible text must be in European Portuguese. Do not use English words.»* — ainda assim, rever manualmente.

---

## 7. Verificação antes de aprovar o protótipo

- [ ] As seis imagens existem em `docs/prototipo/imagens/` com os nomes da secção 1.
- [ ] Nenhuma palavra em inglês visível nas imagens (incluindo botões e mensagens de erro).
- [ ] Contraste de texto ≥ 4,5:1 e de controlos ≥ 3:1 (seção 2.1); bordo `#d1d5db` substituído.
- [ ] Todos os campos têm etiqueta visível associada ao controlo.
- [ ] Mensagens de erro explicam **como corrigir**, não apenas «Erro».
- [ ] Foco visível em todos os controlos; percurso completo só com teclado.
- [ ] Texto alternativo em imagens informativas; imagens decorativas com `alt=""`.
- [ ] Teste em 360 px sem scroll horizontal e em 1280 px sem linhas excessivamente longas.
- [ ] Dados fictícios e comunicados como tal na tela 2 e na tela 3.
- [ ] Decisões justificadas em [decisoes.md](decisoes.md).
- [ ] Uso de IA declarado em [processo.md](../../processo.md#regras-de-uso-da-inteligência-artificial) e no README.

Referências: [WCAG 2.2 (W3C)](https://www.w3.org/TR/WCAG22/) · [10 heurísticas de Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/) · enunciado do Lab 02, secções «Interface» e «Entregáveis».
