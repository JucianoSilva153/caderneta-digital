---
name: Caderneta Digital do Coordenador de Turno
colors:
  surface: '#fcf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fcf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae7e7'
  surface-container-highest: '#e5e2e1'
  on-surface: '#1b1c1c'
  on-surface-variant: '#58413c'
  inverse-surface: '#303030'
  inverse-on-surface: '#f3f0ef'
  outline: '#8c716b'
  outline-variant: '#e0bfb8'
  surface-tint: '#ab3519'
  primary: '#912207'
  on-primary: '#ffffff'
  primary-container: '#b23a1e'
  on-primary-container: '#ffd8cf'
  inverse-primary: '#ffb4a3'
  secondary: '#356382'
  on-secondary: '#ffffff'
  secondary-container: '#addafe'
  on-secondary-container: '#32607f'
  tertiary: '#614700'
  on-tertiary: '#ffffff'
  tertiary-container: '#7f5e00'
  on-tertiary-container: '#ffdc95'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad2'
  primary-fixed-dim: '#ffb4a3'
  on-primary-fixed: '#3d0600'
  on-primary-fixed-variant: '#891d03'
  secondary-fixed: '#c9e6ff'
  secondary-fixed-dim: '#9fccef'
  on-secondary-fixed: '#001e2f'
  on-secondary-fixed-variant: '#194b69'
  tertiary-fixed: '#ffdf9d'
  tertiary-fixed-dim: '#f9bd14'
  on-tertiary-fixed: '#251a00'
  on-tertiary-fixed-variant: '#5b4300'
  background: '#fcf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e5e2e1'
typography:
  headline-lg:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-default:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  body-strong:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0em
  metadata:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.01em
  metadata-strong:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-caps:
    fontFamily: Manrope
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.08em
  data-mono:
    fontFamily: Space Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: -0.02em
  data-mono-sm:
    fontFamily: Space Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1.25rem
  space-xl: 1.5rem
---

## Brand & Style

Este sistema de design governa a interface operacional de gestão acadêmica do Instituto Superior Politécnico de Tecnologias e Ciências (ISPTEC). Trata-se de uma ferramenta técnica de secretaria escolar de alta densidade informativa, concebida para coordenadores de turno, secretários acadêmicos e diretores pedagógicos.

### Personalidade da Marca
- **Rigor Institucional:** Sem ornamentos visuais, ilustrações metafóricas ou artifícios decorativos. A confiança provém da legibilidade milimétrica, clareza tabular e previsibilidade das ações.
- **Densidade Funcional:** Prioridade absoluta à visualização compacta de dados de turmas, ocorrências, presenças e matrizes de horários em telas desktop de trabalho diário.
- **Autoridade e Sobriedade:** Postura acadêmica tradicional sustentada pela cor institucional terracota/rust, equilibrada por tons neutros minerais quentes e estruturação tipográfica precisa.

### Diretrizes de Estilo
- **Filosofia Estrutural:** Flat institucional contemporâneo com micro-bordas de contraste deliberado.
- **Vetado:** O uso de gradientes, cantos excessivamente arredondados (estilo lúdico/consumidor), sombras projetadas difusas, fotografias de bancos de imagem e animações elásticas.
- **Iconografia:** Traço linear uniforme (1.5px), geométrico e sem preenchimentos desnecessários, sempre alinhado à grelha óptica da tipografia.

## Colors

A arquitetura cromática prioriza ergonomia visual para jornadas de trabalho contínuas (8h/dia), eliminando o ofuscamento através de um fundo de página mineral aquecido (`#EDEBE6`) em contraste com superfícies de trabalho alvas puras (`#FFFFFF`).

### Cores Fundamentais de Interface
- **Fundo de Página:** `#EDEBE6` (neutro quente que reduz a fadiga ocular em telas desktop).
- **Superfície / Shell Central:** `#FFFFFF` (painel principal de trabalho com alta definição de leitura).
- **Tinta Principal (Texto Base):** `#232323` (preto despoluído para contraste AA/AAA irrepreensível).
- **Tinta Suave (Secundária & Metadados):** `#5C564D` (cinza quente com valor de leitura estável).

### Cores Institucionais e Funcionais
- **Primária Institucional (Rust ISPTEC):** `#B23A1E` — Usada exclusivamente para gatilhos principais, seleções ativas do sistema e barra de identidade visual.
- **Acento / Destaque Institucional:** `#F2B705` — Reservado para filetes divisórios de topo, marcação de alertas de atenção e indicadores de transição de turno.
- **Aço / Azul Acinzentado:** `#2F5D7C` (Superfície contextual: `#E6EEF4`) — Módulos informativos, dados de apoio pedagógico e filtragens ativas.

### Estados e Alertas Críticos
- **Confirmação / Presente / Regular:** Tinta `#1F6B45` sobre fundo `#E7F2EA`.
- **Crítico / Falta / Ocorrência Disciplinar:** Tinta `#A61B1B` sobre fundo `#FBE7E2`.
- **Atenção / Pendência:** Tinta `#8F5D00` sobre fundo `#FEF4D5`.
- **Neutro Informativo / Tags de Apoio:** Tinta `#232323` sobre fundo `#F1EFEA`.

### Contornos e Estrutura Linear
- **Borda de Contenção (Cartões e Painéis):** `#E7E2D9` (linha de 1px limpa).
- **Borda de Campo (Inputs, Seletores e Tabelas):** `#8B8378` (garante delimitação imediata de zonas editáveis).
- **Borda de Foco / Seleção Ativa:** `#B23A1E` (anel externo estrito de 2px, sem blur).

## Typography

O sistema tipográfico opera em duas vias rigorosamente segregadas: **Manrope** para interface, taxonomia e navegação; e fonte monospaçada para dados tabulares, códigos de estudante, registros acadêmicos, horários e carimbos de data/hora.

### Regras de Aplicação
- **Figuras Numéricas Tabulares:** Todas as instâncias numéricas (médias, contagem de faltas, capacidades de sala) utilizam alinhamento mono-espaçado para garantir comparação vertical exata em tabelas de auditoria.
- **Rótulos Estruturais:** `label-caps` (11px / 600) sempre com caixa-alta estrita e rastreamento expandido (+0.08em), aplicado a cabeçalhos de tabela, identificadores de colunas e tags de status.
- **Hierarquia Inviolável:** `headline-lg` (24px) é exclusivo para identificação do módulo ou turno ativo; `headline-sm` (16px) define cartões e seções de síntese.

## Layout & Spacing

O layout adota uma abordagem estritamente desktop-first, projetada para a resolução canônica de **1280px × 900px** com visualização em tela de estação fixa de trabalho.

### Estrutura do Canvas e Shell
- **Mesa de Fundo (Backdrop):** Preenchida com `#EDEBE6`.
- **Shell Flutuante de Trabalho:** Container centralizado de **1232px × 852px** com preenchimento `#FFFFFF`, contornado por borda perimetral de 1px `#E7E2D9` e raio de curvatura exterior de 16px. As margens de respiro entre a borda da janela do navegador e o shell são fixadas em 24px no eixo vertical e horizontal.
- **Divisão Interna do Shell:**
  - **Barra de Controle Superior (Top Bar):** Altura fixa de 56px, com filete decorativo inferior de 2px na cor de acento `#F2B705`.
  - **Painel Lateral de Navegação (Turnos e Turmas):** Largura de 260px com fundo `#FFFFFF` e divisor direito de 1px `#E7E2D9`.
  - **Área Operacional Principal:** Grelha interna fluida de colunas densas, com calhas horizontais de 16px e verticais de 12px.

### Ritmo de Espaçamento Interno
- **Densidade Padrão de Células:** Padding vertical de 8px e horizontal de 12px em linhas de tabela.
- **Margem Interna de Cartões:** 20px uniformes em todos os quadrantes.

## Elevation & Depth

Este sistema recusa formalmente a sobreposição volumétrica baseada em sombras suspensas ou desfoques de vidro. A diferenciação de planos é atingida unicamente através de **fronteiras lineares nítidas** e **degraus tonais controlados**.

### Mecânica dos Níveis de Superfície
1. **Nível 0 (Fundo Operacional):** `#EDEBE6` — O plano base estrutural.
2. **Nível 1 (Superfície do Shell e Cartões):** `#FFFFFF` com borda contínua de 1px em `#E7E2D9`. Não há elevação por sombra; o contraste advém exclusivamente da transição tonal em relação ao plano `#EDEBE6`.
3. **Nível 2 (Superfícies Inset / Áreas de Leitura Densa):** Fundos em `#F1EFEA` com contorno de 1px `#E7E2D9` para agrupar campos auxiliares ou listas secundárias dentro de um cartão.
4. **Modais e Menus de Contexto (Única Exceção de Sombra):** Sombra técnica rígida de secretaria escolar: `0 4px 12px rgba(35, 35, 35, 0.08)`, sem difusão cromática, associada obrigatoriamente a uma borda de 1px `#8B8378`.

## Shapes

O vocabulário formal do sistema emprega uma geometria calibrada para conciliar a seriedade técnica da instituição com um acabamento tátil contemporâneo.

### Regras Geométricas Específicas
- **Shell Principal de Janela:** Raio exterior de 16px (`rounded-xl` equivalente).
- **Cartões de Conteúdo e Contêineres:** Raio constante de 16px.
- **Botões de Ação Primária e Secundária:** Raio preciso de 10px.
- **Campos de Entrada (Input, Select, Textarea):** Raio de 8px com borda densa de 1px.
- **Chips, Etiquetas de Status e Tags:** Raio de 6px (cantos levemente atenuados para reforçar a leitura técnica compacta).
- **Avatares Identificadores:** Círculo perfeito (50% / raio total).

## Components

### 1. Botões
- **Primário Operacional:** Fundo `#B23A1E`, texto `#FFFFFF` (Manrope 14px / 600), altura exata de 40px, padding horizontal de 16px, cantos com raio de 10px. Estado Hover: escurecimento uniforme para `#983119`. Estado Foco: anel exterior de 2px `#B23A1E` com offset de 2px em branco.
- **Secundário / Neutro:** Fundo `#FFFFFF`, borda de 1px `#8B8378`, texto `#232323`, altura de 40px, cantos de 10px.
- **Ação Rápida de Tabela (Micro-Action):** Altura de 28px, fundo `#F1EFEA`, cantos de 6px, texto `#5C564D` (12px / 600).

### 2. Cartões de Métricas e Conteúdo
- Superfície `#FFFFFF`, borda perimetral de 1px `#E7E2D9`, raio de curvatura de 16px e padding interno estrito de 20px.
- O cabeçalho interno do cartão utiliza `headline-sm` (16px / 600) em `#232323` acompanhado por um identificador em `label-caps` (11px) em `#5C564D`. Divisores internos entre blocos de conteúdo utilizam linhas sólidas de 1px `#E7E2D9`.

### 3. Chips e Etiquetas de Estado (Badges)
- Estrutura compacta: altura de 24px, padding horizontal de 8px, raio de 6px, tipografia Manrope 11px / 600.
- **Dot Indicador Obrigatório:** Círculo sólido centralizado de 6px de diâmetro à esquerda do texto com gap de 6px.
  - *Regular / Concluído:* Ponto `#1F6B45`, fundo `#E7F2EA`, texto `#1F6B45`.
  - *Falta / Crítico:* Ponto `#A61B1B`, fundo `#FBE7E2`, texto `#A61B1B`.
  - *Suporte / Em Turno:* Ponto `#2F5D7C`, fundo `#E6EEF4`, texto `#2F5D7C`.
  - *Neutro:* Ponto `#5C564D`, fundo `#F1EFEA`, texto `#232323`.

### 4. Campos de Entrada (Formulários e Filtros)
- Altura padrão de 38px, fundo `#FFFFFF`, borda sólida de 1px `#8B8378`, raio de 8px, texto `#232323` (14px).
- Placeholder: `#5C564D` com peso regular.
- Estado Ativo / Edição: borda de 1.5px `#B23A1E` sem transição difusa de sombra.

### 5. Avatares de Usuário e Coordenador
- Diâmetro restrito a 36px × 36px, formato circular (50%).
- Preenchimento sólido `#232323`, contendo duas iniciais tipográficas centralizadas em Manrope 13px / 600 na cor `#EDEBE6`. Sem imagens ou fotografias externas.

### 6. Tabelas de Frequência e Livro de Turno
- Linhas de 40px de altura com borda inferior de 1px `#E7E2D9`.
- Cabeçalhos fixos com fundo `#F1EFEA`, texto em `label-caps` (11px / 600) `#5C564D`.
- Alternância de linha não zebrada; destaque apenas em estado hover com preenchimento sutil `#F9F8F6`.
- Dados de matrícula, horário e contagem numérica exibidos obrigatoriamente na tipografia monospaçada tabular.