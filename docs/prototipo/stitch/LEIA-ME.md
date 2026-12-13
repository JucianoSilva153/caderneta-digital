# Protótipo HTML — ecrãs em ficheiros autónomos

**Atualizado em 13/12/2026** · Guião: [../prompts-stitch.md](../prompts-stitch.md) · Sistema visual: [../design-system.md](../design-system.md)

Esta pasta guarda as telas em HTML prontas a abrir no browser. Cada ecrã é um ficheiro autónomo que usa a mesma configuração Tailwind, as mesmas fontes e os mesmos tokens de cor do sistema «Campus Caderneta».

## Abrir

1. Abrir [index.html](index.html) no browser — é o índice com os 15 ecrãs do guião, cinco telas complementares 2.0 e o estado de cada um.
2. Clicar num ecrã marcado como **DISPONÍVEL**.
3. É necessária ligação à Internet: o Tailwind, as fontes (Manrope, Space Mono) e os ícones (Material Symbols) vêm de CDNs. Sem rede, o HTML abre sem estilo.

## O que existe

| Ficheiro | Origem | Estado |
|---|---|---|
| [index.html](index.html) | Escrito para este repositório | Índice dos 15 ecrãs e das 5 telas 2.0 |
| [entrar/code.html](entrar/code.html) | Export do Stitch, revisto | Disponível |
| [ocorrencias/code.html](ocorrencias/code.html) | Export do Stitch, revisto | Disponível |
| [nova-ocorrencia/code.html](nova-ocorrencia/code.html) | Export do Stitch, revisto | Disponível |
| [detalhe-ocorrencia/code.html](detalhe-ocorrencia/code.html) | Export do Stitch, revisto | Disponível |
| [alunos/code.html](alunos/code.html) | Export do Stitch, revisto | Disponível |
| [turmas/code.html](turmas/code.html) | Export do Stitch, revisto | Disponível |
| [ficha-aluno/code.html](ficha-aluno/code.html) | Export do Stitch, revisto | Disponível |
| [relatorios/code.html](relatorios/code.html) | Export do Stitch, revisto | Disponível |
| [novo-aluno/code.html](novo-aluno/code.html) | Export do Stitch 2.0, cru | Disponível |
| [ocorrencia-intervenientes/code.html](ocorrencia-intervenientes/code.html) | Export do Stitch 2.0, cru | Disponível |
| [ficha-aluno-medidas/code.html](ficha-aluno-medidas/code.html) | Export do Stitch 2.0, cru | Disponível |
| [ficha-aluno-impressao/code.html](ficha-aluno-impressao/code.html) | Export do Stitch 2.0, cru | Disponível |
| [gestao-escolar/code.html](gestao-escolar/code.html) | Export do Stitch 2.0, cru | Disponível |

Cada pasta guarda ainda `screen.png` (imagem de referência do Stitch) e `original/code.html` (export sem alterações, para comparação).

### Proveniência

- `stitch_caderneta_digital_export.zip` (30/11/2026) — **oito** ecrãs: Entrar, Ocorrências, Nova ocorrência, Detalhe da ocorrência, Alunos, Turmas, Ficha do aluno e Relatórios e estatísticas. É a fonte de todos os ficheiros disponíveis. O `DESIGN.md` do pacote foi lido e as cores, tipos e espaçamentos foram reconciliados com [../design-system.md](../design-system.md).
- `stitch_caderneta_digital_login.zip` (30/11/2026) — pacote azul «Institutional Shift Ledger», com três ecrãs duplicados. **Não foi integrado**: pertence a uma direção visual rejeitada pelo grupo. Fica como histórico em [../imagens/](../imagens/).
- As versões anteriores de Entrar, Ocorrências e Ficha do aluno, construídas à mão, foram substituídas pelas exportações revistas.
- `stitch_caderneta_digital_isptec 2.0.zip` (13/12/2026) — **cinco** telas novas: Novo aluno, Detalhe da ocorrência com intervenientes, Ficha do aluno (medidas), Ficha do aluno (período e impressão) e Gestão escolar. Foram guardadas **sem alterações**, tal como saíram do Stitch, no fim do índice. A direção 2.0 usa um cabeçalho global e a navegação «Painel Geral / Presenças», que ainda não substitui os oito ecrãs revistos; serve de referência visual para a próxima iteração. Os originais ficam em `export/<nome-do-export>/` e em cada pasta `original/code.html`.

## Correções feitas ao export

| # | O que estava | O que ficou | Porquê |
|---|---|---|---|
| 1 | `lang="pt"` e títulos «ISPTEC - Caderneta Digital do Coordenador de Turno» | `lang="pt-PT"` e «Ocorrências · Caderneta Digital» | Idioma correto e título que identifica o ecrã no histórico do browser. |
| 2 | Ligações e itens de menu em `#` | Ligações reais entre ecrãs e para o índice; `aria-current="page"` na entrada ativa | Navegação utilizável e estado atual anunciado ao leitor de ecrã. |
| 3 | Títulos em Title Case («Registar Nova Ocorrência», «Relatórios e Estatísticas do Turno», «Descrição dos Factos») | Frase normal («Nova ocorrência», «Relatórios e estatísticas do turno», «Descrição dos factos») | O português de Portugal não usa maiúsculas em cada palavra. |
| 4 | «Tipo de infração», «Nível de gravidade», «Docente / Funcionário relator», «Local do incidente» | «Tipo de ocorrência», «Gravidade», «Registado por», «Local» | O domínio é «ocorrência», não «infração»; rótulos curtos e iguais aos do resto da aplicação. |
| 5 | Extras do login: «Sessão Segura», «Recuperar», «Manter sessão iniciada», «Turno 2026/27», «v1.4.2» e o selo «Acesso reservado» | Removidos; sobrou o formulário essencial | Não existem recuperação de palavra-passe, sessão persistente configurável nem versão visível no produto. O protótipo não deve prometer o que a aplicação não faz. |
| 6 | «O encarregado será notificado via SMS e contacto institucional» | «O contacto é registado manualmente… Não há envio automático» | O sistema não envia SMS nem e-mail. Prometer isso no ecrã seria um requisito falso. |
| 7 | Botões «Submeter ocorrência» e «Guardar rascunho» | «Guardar ocorrência», sem rascunho | Não existe estado de rascunho no modelo de dados; dois botões para a mesma ação confundem. |
| 8 | Secção 4 «Medida Imediata Proposta» | Secção 4 «Alunos e testemunhas» | A medida não se decide no registo: aplica-se depois, no ecrã «Aplicar medida». A secção passou a listar quem está envolvido. |
| 9 | Campos sem nome acessível e ícones lidos como texto | `aria-label` na pesquisa e em todos os `select`; `aria-hidden="true"` nos ícones decorativos | WCAG 2.2 AA: nome acessível nos campos e ruído removido do leitor de ecrã. |
| 10 | Sem ligação «saltar para o conteúdo» nem foco visível | `skip-link`, `main id="conteudo"` e `:focus-visible` a 3 px | Navegação por teclado com foco sempre visível. |
| 11 | Estrutura fixa de 1232 × 852 px, sem adaptação real | Shell em coluna, barra lateral escondida, painel «Menu» e barra inferior abaixo de 900 px | O guião pede 360 px sem barra lateral; a primeira versão só encolhia a barra e empurrava o conteúdo para baixo. |
| 12 | «Carateres: 184 / 1000» e turmas/unidades inventadas | «Caracteres» e turmas do guião (10.º A, 10.º B, 11.º C, 12.º A) | Ortografia e coerência com os dados fictícios dos outros ecrãs. |
| 13 | Campos com 14 px no telemóvel | 16 px abaixo de 900 px | Evita o zoom automático do iOS ao focar um campo. |
| 14 | Centragem vertical que cortava o topo em janelas baixas | Alinhamento pelo topo | O logótipo e a barra superior deixavam de estar cortados. |
| 15 | `select` de filtros sem rótulo, apenas com o texto da opção | Rótulo visível acima (`TURMA`, `ESTADO`, `GRAVIDADE`, `ANO`, `ÁREA`, `SITUAÇÃO`) e `aria-label` correspondente | O placeholder não é um rótulo: desaparece quando há uma opção escolhida e o leitor de ecrã anuncia só o valor. |
| 16 | Estados «Pendente», «Resolvido», «Concluído» | «Registada», «Concluída», «Em acompanhamento» | Estados iguais aos definidos em [../referencias.md](../referencias.md), com texto e forma além da cor. |
| 17 | Ação «Abrir», com 44 px, que partia o texto em duas linhas | «Abrir ocorrência», com largura suficiente e `whitespace-nowrap` | A ação é inequívoca e legível. |
| 18 | Barra inferior com um quarto atalho que saía do protótipo | «Mais» abre o menu lateral, com `aria-expanded`; `Escape` fecha e devolve o foco ao botão | O atalho faz o que o rótulo promete e o teclado não fica preso. |
| 19 | Tabelas de alunos e relatórios mais largas do que o ecrã | Contentor com deslocamento horizontal interno; a página deixa de ter scroll lateral a 360 px | Mantém a leitura em tabela, sem rebentar o layout nem esconder a barra inferior. |
| 20 | Ícones inexistentes (`fitbit_jumping_jacks`, `door_back`) e vírgula decimal com ponto | Ícones válidos e percentagens «7,1 %», «89,3 %» | Convenção portuguesa e ausência de texto solto no lugar do ícone. |
| 21 | Títulos truncados em «Detalhe da ocorrência», «Ficha do aluno» e cartões de relatórios | Título completo, com quebra de linha | O utilizador deixa de precisar de adivinhar o registo. |
| 22 | «tempo lectivo» | «tempo letivo» | Grafia atual do português de Portugal. |

## Desvios assumidos face ao guião

| Desvio | Motivo |
|---|---|
| **Space Mono** em vez de IBM Plex Mono | É a fonte que o export do Stitch já carregava; trocar obrigaria a refazer todas as métricas sem ganho visível. |
| Ponto de rutura único em **900 px** | Evita divergências entre os ecrãs e simplifica a validação a 360 px e 1280 px. |
| Linhas da lista de ocorrências com altura variável no telemóvel | 76 px fixos não deixam caber título, metadados, estado e ação; a linha cresce apenas quando precisa. |
| O ecrã **Entrar é ilustrativo** | O formulário demonstra os estados do guião, mas não autentica. A autenticação real (`POST /api/auth/login`) está implementada no frontend React. |
| Cartões laterais da ficha com **2 medidas** e sem variante Sofia Lopes | A variante de atraso está descrita no guião, mas duplicaria o ecrã; aparece no «Detalhe da ocorrência». |
| Tabelas com deslocamento horizontal a 360 px | São tabelas de dados; empilhar colunas tornaria a comparação ilegível. A página em si não transborda. |

## Acessibilidade aplicada

- Ligação «Saltar para o conteúdo» em todos os ecrãs e foco visível de 3 px `#B23A1E`.
- Rótulos visíveis acima dos filtros e dos campos; `aria-label` nos `select` e na pesquisa.
- Estado sempre com texto e forma (`■ ● ✓ ▲`), nunca só cor.
- Filtros do histórico como grupo de botões com `aria-pressed`; as setas, `Home` e `End` movem o foco.
- Menu móvel com `aria-expanded`, `aria-controls` e fecho por `Escape`; barra inferior com `aria-current`.
- Tabelas de dados com cabeçalho (`th`) e deslocamento horizontal contido.
- Contraste medido: `#232323` sobre `#FFFFFF` 15,7:1; `#5C564D` sobre branco 7,3:1; `#B23A1E` com branco 6,0:1; bordas `#8B8378` 3,7:1.

## Limitações conhecidas

- Não há backend: os botões não gravam nada e o ecrã Entrar não autentica.
- O contador de caracteres da nova ocorrência é estático.
- O Tailwind, as fontes e os ícones são carregados da Internet.
- As tabelas de alunos e de relatórios deslocam-se horizontalmente a 360 px.
- As cinco telas 2.0 são cópias cruas: os links do menu estão em `#`, não há atalho de salto, foco próprio nem adaptação a 360 px, e o item «Alunos» não existe nesse shell. Não passaram por revisão de conteúdo.
- Faltam sete ecrãs do guião (ver abaixo).

## Próximo passo

Faltam **7 dos 15 ecrãs**: Utilizadores, Detalhe da turma, Configurações académicas, Aplicar medida, Medidas, Encarregados e Reuniões. Cada um tem prompt em [../prompts-stitch.md](../prompts-stitch.md); ao acrescentar, repetir as correções 1 a 22 e registar no índice.
