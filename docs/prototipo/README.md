# Protótipo da interface — Caderneta Digital

**Estado:** protótipo validado (6 imagens) · **Atualizado:** 30/11/2026 · **Ferramenta visual:** Stitch (Google)

Este diretório contém o protótipo das três telas exigidas nos critérios de aceitação, em versões de **360 px** (telemóvel) e **1280 px** (computador). Todo o texto visível está em português de Portugal e os dados são fictícios.

## Documentos

| Ficheiro | Para quê |
|---|---|
| [referencias.md](referencias.md) | Guião das telas: textos exatos, estrutura nos dois tamanhos, estados e checklist de acessibilidade. |
| [design-system.md](design-system.md) | Tokens de cor, tipografia, espaçamento, componentes e contrastes verificados. |
| [decisoes.md](decisoes.md) | Justificação das escolhas de design e das correções feitas ao export do Stitch. |
| [prompts-stitch.md](prompts-stitch.md) | Prompts de geração de todas as telas (M1–M5 e extras), com prompt global, dados e composição por ecrã. |
| [imagens/](imagens/) | Seis capturas de referência, com largura exata de 360 px ou 1280 px. |
| [stitch/](stitch/) | Ecrãs exportados do Stitch em HTML, com índice navegável e correções registadas. |

## Galeria de referência

### 1. Entrar

| 360 px | 1280 px |
|---|---|
| ![Ecrã de entrada em telemóvel](imagens/login-360.png) | ![Ecrã de entrada em computador](imagens/login-1280.png) |

### 2. Painel com lista de ocorrências

| 360 px | 1280 px |
|---|---|
| ![Lista de ocorrências em telemóvel](imagens/painel-ocorrencias-360.png) | ![Lista de ocorrências em computador](imagens/painel-ocorrencias-1280.png) |

### 3. Ficha do aluno com histórico

| 360 px | 1280 px |
|---|---|
| ![Ficha do aluno em telemóvel](imagens/ficha-aluno-360.png) | ![Ficha do aluno em computador](imagens/ficha-aluno-1280.png) |

## Prompts para todas as telas

O guião de [referencias.md](referencias.md) cobre as três telas obrigatórias. Para gerar o produto completo — M1–M5 e extras —, usar [prompts-stitch.md](prompts-stitch.md): inclui o prompt global, o bloco de dados e a composição dos 15 ecrãs.

## Protótipo HTML navegável

Em [stitch/](stitch/) estão as telas do Stitch em HTML. Abrir [stitch/index.html](stitch/index.html) para ver o índice dos 15 ecrãs e o estado de cada um.

- **Disponível:** «Nova ocorrência», revisto a partir do export de 01/12/2026.
- **Por exportar:** os outros 14 ecrãs, com prompt já escrito em [prompts-stitch.md](prompts-stitch.md).
- As correções aplicadas ao export (idioma, rótulos, remoção da promessa de SMS, acessibilidade, adaptação a 360 px) estão em [stitch/LEIA-ME.md](stitch/LEIA-ME.md).

> O pacote `stitch_caderneta_digital_login.zip` (30/11/2026) continha três ecrãs em HTML, mas na direção visual azul rejeitada pelo grupo. Não foi integrado.

## Como usar no desenvolvimento

1. Abrir [referencias.md](referencias.md) e confirmar o texto antes de escrever JSX.
2. Consultar [design-system.md](design-system.md) para cores, tipografia e estados de foco.
3. Seguir o guia [docs/frontend/componentes.md](../frontend/componentes.md) para organizar os componentes.
4. Validar com o checklist da secção 7 de `referencias.md` antes de fechar a história.

> **Nota sobre o export do Stitch:** as capturas originais tinham larguras de 706/1600 px (escala do gerador). Foram redimensionadas para 360/1280 px de largura, mantendo a proporção. O HTML exportado serviu apenas de referência visual; contém três desvios corrigidos no guia frontend: ícones como texto ligado (`error`, `search`, `dashboard`), `focus:outline-none` nos campos móveis e ligações de navegação fora do âmbito do protótipo.
