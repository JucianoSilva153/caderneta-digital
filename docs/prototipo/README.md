# Protótipo da interface — Caderneta Digital

**Estado:** protótipo navegável em HTML (8 de 15 ecrãs + 5 telas 2.0) · **Atualizado:** 13/12/2026 · **Ferramenta visual:** Stitch (Google)

Este diretório contém o protótipo da interface. A entrega exigida nos critérios de aceitação são três telas — Entrar, Ocorrências e Ficha do aluno — em versões de **360 px** (telemóvel) e **1280 px** (computador). Todo o texto visível está em português de Portugal e os dados são fictícios.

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

> As capturas abaixo foram geradas a partir do protótipo HTML atual, na direção visual «Campus Caderneta», a 360 px e 1280 px. As imagens azuis de 30/11/2026 ficaram apenas como histórico do pacote rejeitado.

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

Em [stitch/](stitch/) estão as telas em HTML. Abrir [stitch/index.html](stitch/index.html) para ver o índice dos 15 ecrãs, das cinco telas 2.0 e o estado de cada um.

- **Disponíveis (8):** Entrar, Ocorrências, Nova ocorrência, Detalhe da ocorrência, Alunos, Turmas, Ficha do aluno e Relatórios e estatísticas.
- **Origem:** todas as oito telas vêm do pacote de exportação do Stitch de 30/11/2026, revistas segundo o design system e as decisões do grupo. Os originais ficam em `stitch/<ecrã>/original/code.html`.
- **Novas (5, Stitch 2.0):** Novo aluno, Detalhe da ocorrência com intervenientes, Ficha do aluno (medidas), Ficha do aluno (período e impressão) e Gestão escolar. Vêm do pacote `stitch_caderneta_digital_isptec 2.0.zip` de 13/12/2026 e ficam guardadas sem alterações, como referência visual (shell com cabeçalho global, ainda não revisto).
- **Por fazer (7):** Utilizadores, Detalhe da turma, Configurações académicas, Aplicar medida, Medidas, Encarregados e Reuniões.
- As correções aplicadas e os desvios assumidos estão em [stitch/LEIA-ME.md](stitch/LEIA-ME.md).

> O pacote `stitch_caderneta_digital_login.zip` (30/11/2026) continha três ecrãs em HTML, mas na direção visual azul rejeitada pelo grupo. Não foi integrado.

## Como usar no desenvolvimento

1. Abrir [referencias.md](referencias.md) e confirmar o texto antes de escrever JSX.
2. Consultar [design-system.md](design-system.md) para cores, tipografia e estados de foco.
3. Seguir o guia [docs/frontend/componentes.md](../frontend/componentes.md) para organizar os componentes.
4. Validar com o checklist da secção 7 de `referencias.md` antes de fechar a história.

> **Nota sobre o export do Stitch:** as exportações originais têm uma estrutura fixa de 1232 × 852 px, títulos em Title Case, filtros sem rótulo e promessas de SMS. Foram revistas e não são servidas tal como saíram do gerador. As alterações estão listadas em [stitch/LEIA-ME.md](stitch/LEIA-ME.md).
