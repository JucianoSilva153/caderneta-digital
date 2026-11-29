# Design system do protótipo

**Versão:** 1.0 · **Data:** 30/11/2026 · Base: export `DESIGN.md` do Stitch + requisitos do Lab 02

Este ficheiro é a **fonte canónica** de cores, tipografia, espaçamento e componentes para a implementação. O `DESIGN.md` exportado pelo Stitch está em inglês e contém um bloco de variáveis Material (`#f9f9ff`, `#151c27`, `#c4c5d7`, etc.); essas variáveis pertencem ao export e **não devem ser copiadas para o código**. A paleta institucional abaixo é a que o projeto já usa em `frontend/src/index.css` e é a que deve ir para `frontend/src/components/styles/tokens.css`.

---

## 1. Cores institucionais (paleta fixa de 10 cores)

| Token CSS | Valor | Uso | Contraste verificado |
|---|---|---|---|
| `--cor-primaria` | `#1d4ed8` | Botão principal, ligações, indicador ativo, foco de 3 px | 6,6:1 com branco; 6,0:1 com `--fundo` |
| `--cor-primaria-escura` | `#0037b0` | Hover do botão principal | 9,7:1 com branco |
| `--marinho` | `#0b2a4a` | Cabeçalho de nível superior, fundo da tela de entrada | 14,5:1 com branco |
| `--marinho-secundario` | `#123c63` | Degradê da tela de entrada, subcabeçalhos | 11,5:1 com branco |
| `--sucesso` | `#14532d` | Estado concluído/regulado, etiqueta de sucesso | 9,0:1 com branco; 8,1:1 com `#dcfce7` |
| `--erro` | `#991b1b` | Erros de validação, estado atrasado | 8,3:1 com branco |
| `--fundo` | `#f3f4f6` | Fundo das páginas autenticadas | — |
| `--superficie` | `#ffffff` | Cartões, tabelas, fundo de campos | — |
| `--texto` | `#111827` | Títulos, corpo, dados de tabela | 16,1:1 com `--fundo` |
| `--texto-suave` | `#374151` | Metadados, texto de ajuda, cabeçalhos de coluna | 9,3:1 com `--fundo` |
| `--borda` | `#6b7280` | Bordo de campos, cartões, divisórias | 4,4:1 com `--fundo`; 4,8:1 com branco |

**Regras de contraste (WCAG 2.2 AA):**

- Texto normal: ≥ **4,5:1** (critério 1.4.3).
- Texto grande (≥ 24 px ou ≥ 18,66 px negrito): ≥ **3:1**.
- Controlos, bordos e indicadores de foco: ≥ **3:1** (critério 1.4.11).
- Estado nunca é só cor: usar também texto e/ou forma (1.4.1). Exemplos: `✓ Concluída`, `▲ Atrasada`, `● Em acompanhamento`.

**Diferença aceite face ao export do Stitch:** as imagens usam `#f9f9ff` como fundo e `#151c27` como texto (16,4:1) e `#747686` como bordo (4,3:1 com `#f9f9ff`). Ambos passam AA, mas a implementação normaliza para os tokens acima para manter uma única paleta com o código existente.

---

## 2. Tipografia

Fonte nativa: `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` (sem download de fontes externas).

| Estilo | Tamanho / peso | Entalhe | Uso |
|---|---|---|---|
| `headline-lg` | 24 px / 700 | 32 px | `h1` em 1280 px |
| `headline-lg-mobile` | 20 px / 700 | 28 px | `h1` em 360 px |
| `headline-md` | 20 px / 600 | 28 px | Títulos de secção |
| `headline-sm` | 18 px / 600 | 24 px | Marca no cabeçalho |
| `body-lg` | 16 px / 400 | 24 px | Corpo, campos de formulário |
| `body-md` | 16 px / 500 | 24 px | Texto de botões e etiquetas destacadas |
| `body-sm` / `label-md` / `label-sm` | 14 px / 400–600 | 20 px | Metadados, etiquetas, cabeçalhos de tabela |

Campos de formulário usam **sempre 16 px** em telemóvel para evitar zoom automático no iOS.

---

## 3. Espaçamento e layout

- Unidade base: **4 px** (`0,25rem`): `xs 4`, `sm 8`, `md 16`, `lg 24`, `xl 32`.
- Grelha: 12 colunas acima de 1024 px; 8 colunas entre 640 e 1024 px; 4 colunas abaixo de 640 px.
- Largura máxima do conteúdo: **1200 px**, centrada.
- Margens externas: 16 px em telemóvel, 24 px em tablet/desktop.
- Altura do cabeçalho: **72 px**.
- Cartões: `padding: 24 px`, `border: 1px solid #6b7280`, `border-radius: 8–12 px`.
- Sem sombras pesadas: a hierarquia vem de bordos e da diferença entre `#f3f4f6` e `#ffffff`.

---

## 4. Componentes

Todos os controlos interativos têm **altura mínima de 48 px** (o AA da WCAG 2.2 pede 24 × 24 px — critério 2.5.8 —, mas 48 px dá margem de segurança) e foco visível de `3px solid #1d4ed8` com `outline-offset: 2px`.

| Componente | Especificação |
|---|---|
| Botão primário | Fundo `#1d4ed8`, texto branco, 48 px, raio 8 px, peso 600. Hover `#0037b0`. |
| Botão secundário | Fundo branco, texto `#111827`, bordo `1px #6b7280`, 48 px, raio 8 px. |
| Campo de texto / select | 48 px de altura, raio 8 px, bordo `1px #6b7280`, fundo branco, texto 16 px. Etiqueta de 14 px acima com 8 px de margem. |
| Estado de erro no campo | Bordo `2px #991b1b`, mensagem de 14 px em `#991b1b` por baixo, `aria-invalid="true"` e `aria-describedby`. |
| Cartão | Fundo branco, bordo `1px #6b7280`, raio 8–12 px, padding 24 px. |
| Linha de lista | Divisória inferior `1px #6b7280`, padding vertical 16 px, título 16 px `#111827`, metadados 14 px `#374151`. |
| Etiqueta de estado | Raio 8 px, texto 14 px. Concluído `#14532d` + branco; Atrasado `#991b1b` + branco; Neutro `#f3f4f6` + `#111827` + bordo. |
| Checkbox/radio | Caixa visual de 24 × 24 px dentro de área clicável de 48 × 48 px. |
| Foco | `outline: 3px solid #1d4ed8; outline-offset: 2px`. **Nunca** `outline: none`. |

### Correções ao HTML exportado pelo Stitch

| Desvio observado | Correção na implementação |
|---|---|
| Ícones Material como texto (`error`, `search`, `dashboard`, `visibility`) | Substituir por SVG inline com `aria-hidden="true"`; nome acessível no controlo ou uso de `<span class="sr-only">`. |
| `focus:outline-none` nos campos da versão 360 px | Aplicar a regra de foco acima também em telemóvel. |
| `autocomplete="email"` no login | Usar `autocomplete="username"` no campo de e-mail, conforme `referencias.md`. |
| Navegação extra: «Visão Geral», «Presenças», «Registos de Turno», «Passagem de Turno» | Fora do produto mínimo; manter apenas «Ocorrências» até essas funcionalidades existirem. |
| Texto «Painel de Turno», «Coordenação de Turno ISPTEC», «Nenhuma ocorrência corresponde aos filtros selecionados» | Normalizar para os textos exatos de `referencias.md`. |

---

## 5. Movimento

`prefers-reduced-motion: reduce` desativa transições e animações. Nenhuma informação depende de animação.
