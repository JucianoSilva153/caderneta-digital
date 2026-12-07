# Design system do protótipo

**Versão:** 2.0 · **Data:** 01/12/2026 · Base: export `DESIGN.md` do Stitch (01/12/2026) + guião de [prompts-stitch.md](prompts-stitch.md)

Este ficheiro é a **fonte canónica** de cores, tipografia, espaçamento e componentes do protótipo. O `DESIGN.md` exportado pelo Stitch está em inglês e contém um bloco de variáveis Material (`#fcf9f8`, `#1b1c1c`, `#e0bfb8`, etc.); essas variáveis pertencem ao export e **não devem ser copiadas para o código**. Os tokens abaixo, sim.

> **Substitui a versão 1.0** (30/11/2026), que descrevia a paleta azul «Institutional Shift Ledger». Essa direção foi rejeitada pelo grupo. A paleta e os componentes passam a ser os do sistema «Campus Caderneta», implementado em [stitch/](stitch/).

---

## 1. Cores (paleta «Campus Caderneta»)

| Token CSS | Valor | Uso | Contraste verificado |
|---|---|---|---|
| `--fundo` | `#EDEBE6` | Fundo da aplicação | — |
| `--superficie` | `#FFFFFF` | Shell, cartões, tabelas, campos | — |
| `--tinta` | `#232323` | Texto principal | 15,7:1 com branco; 13,2:1 com `--fundo` |
| `--tinta-suave` | `#5C564D` | Metadados e texto secundário | 7,3:1 com branco; 6,1:1 com `--fundo` |
| `--rust` | `#B23A1E` | Ação primária, ligações, foco | 6,0:1 com branco; 5,0:1 com `--destaque` |
| `--rust-escuro` | `#912207` | Hover da ação primária | 8,6:1 com branco |
| `--amarelo` | `#F2B705` | Filete e destaque, sempre com texto escuro | 8,7:1 com `--tinta` |
| `--verde` | `#1F6B45` sobre `#E7F2EA` | Concluída / cumprida / ativo | 5,6:1 |
| `--vermelho` | `#A61B1B` sobre `#FBE7E2` | Atrasada / erro | 6,3:1 |
| `--aco` | `#2F5D7C` sobre `#E6EEF4` | Em acompanhamento / informação | 6,0:1 |
| `--neutro` | `#F1EFEA` | Registada / sem medida | 13,7:1 com `--tinta` |
| `--destaque` | `#FBE7DE` | Realce de tipo e cabeçalho | 13,2:1 com `--tinta` |
| `--borda` | `#E7E2D9` | Borda decorativa de cartões e divisórias | decorativa |
| `--borda-campo` | `#8B8378` | Borda de campos e controlos | 3,7:1 com branco |

**Regras de contraste (WCAG 2.2 AA):**

- Texto normal: ≥ **4,5:1** (critério 1.4.3).
- Texto grande (≥ 24 px ou ≥ 18,66 px negrito): ≥ **3:1**.
- Controlos, bordos e indicadores de foco: ≥ **3:1** (critério 1.4.11).
- Estado nunca é só cor: usar texto e forma — `■ Registada`, `● Em acompanhamento`, `✓ Concluída`, `▲ Atrasada`.
- O laranja `#E4572E` (3,7:1 com branco) **não** serve para texto normal; fica reservado a ícones grandes e filetes.

---

## 2. Tipografia

- **Manrope** (400/500/600/700) na interface.
- **Space Mono** (500) em datas, horas, processos e números.
- Sem serifas e sem fontes decorativas.

| Estilo | Tamanho / peso | Entrelinha | Uso |
|---|---|---|---|
| `headline-lg` | 24 px / 700 | 32 px | `h1` de cada ecrã |
| `headline-sm` | 16 px / 600 | 24 px | Título de cartão e marca |
| `body-default` | 14 px / 400 | 20 px | Corpo e metadados de tabela |
| `body-strong` | 14 px / 600 | 20 px | Botões, ligações de ação |
| `metadata` | 12 px / 400 | 16 px | Metadados, ajuda, contadores |
| `metadata-strong` | 12 px / 600 | 16 px | Etiquetas de campo |
| `label-caps` | 11 px / 600, tracking 0,08 em | 14 px | Etiquetas de secção em maiúsculas |
| `data-mono` | 13 px / 500 | 18 px | Processos, datas, valores |
| `data-mono-sm` | 11 px / 500 | 14 px | Números dentro de listas |

Campos de formulário usam **16 px em telemóvel** para evitar o zoom automático do iOS.

---

## 3. Espaçamento e layout

- Unidade base: **4 px** (`0,25rem`): `xs 4`, `sm 8`, `md 16`, `lg 24`, `xl 32`.
- Fundo `#EDEBE6`; shell branco de **1232 px** de largura máxima, raio **24 px**, margem de 24 px, sombra `0 24px 60px rgba(35,35,35,0,08)`.
- Barra lateral de **232 px**, padding 20 px, borda direita 1 px `#E7E2D9`.
- Barra superior de **64 px**, com turno, pesquisa de 320 px, ação «Nova ocorrência» e avatar.
- Grelha de **12 colunas**, gap 16 px; conteúdo com padding 24 px.
- **Abaixo de 900 px:** o shell perde margem e raio, a barra lateral é substituída por uma barra com a marca e o botão «Menu», e uma barra inferior fixa de 64 px dá quatro atalhos (Ocorrências, Alunos, Turmas, Mais). Tabelas e listas passam a cartões.

---

## 4. Componentes

| Componente | Especificação |
|---|---|
| Cartão | Branco, borda 1 px `#E7E2D9`, raio 16 px, padding 20 px. Sem sombra. |
| Botão primário | Fundo `#B23A1E`, texto branco, 40 px (44 px em telemóvel), raio 10 px, 14/600. Hover `#912207`. |
| Botão secundário | Branco, borda 1 px `#8B8378`, texto `#232323`, 40 px, raio 10 px. |
| Campo / select | 40 px (44 px em telemóvel), branco, borda 1 px `#8B8378`, raio 10 px; etiqueta 12/600 acima. |
| Estado de erro no campo | Borda 2 px `#A61B1B`, mensagem 12/400 em `#A61B1B` por baixo, `aria-invalid` e `aria-describedby`. |
| Chip de estado | Raio 8 px, fundo tintado, ponto de 6 px, texto 12/600. |
| Avatar | Círculo, iniciais 12/700, fundo `#232323` e texto `#F6F2EA`; na ficha do aluno, 72 px sobre `#B23A1E`. |
| Tile de tipo | Quadrado 40 px, raio 10 px, fundo tintado por tipo, ícone de linha 20 px. |
| Separadores (tabs) | 36 px, fundo `#F1EFEA`, raio 10 px; ativo `#232323` com texto branco. |
| Tabela / lista | Cabeçalho 11/600 em maiúsculas; linhas de 64 px (listas de ocorrências: 88 px); sem zebra e sem sombra. |
| Foco | `outline: 3px solid #B23A1E; outline-offset: 2px`. **Nunca** `outline: none`. |
| Ícones | Material Symbols decorativos com `aria-hidden="true"`; o nome acessível fica no texto visível ou no `aria-label`. |

### Correções ao HTML exportado pelo Stitch

As treze correções e os cinco desvios aceites estão registados em [stitch/LEIA-ME.md](stitch/LEIA-ME.md), com o antes e o depois. As mais relevantes para a implementação:

| Desvio observado | Correção |
|---|---|
| `lang="pt"` e títulos em Title Case | `lang="pt-PT"` e frase normal. |
| Ícones Material lidos como texto | `aria-hidden="true"` em todos os ícones. |
| Sem foco visível nem «saltar para o conteúdo» | `:focus-visible` de 3 px e `skip-link`. |
| Campos com 14 px no telemóvel | 16 px abaixo de 900 px. |
| Barra lateral empilhada a 360 px | Painel «Menu» e barra inferior de atalhos. |
| Promessa de notificação automática por SMS | Texto substituído: o contacto é registado manualmente. |

---

## 5. Movimento

`prefers-reduced-motion: reduce` desativa transições e animações. Nenhuma informação depende de animação.
