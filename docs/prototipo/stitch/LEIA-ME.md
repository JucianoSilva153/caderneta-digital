# Protótipo HTML — ecrãs exportados do Stitch

**Atualizado em 01/12/2026** · Guião: [../prompts-stitch.md](../prompts-stitch.md) · Sistema visual: [../design-system.md](../design-system.md)

Esta pasta guarda as telas do Stitch em HTML, prontas a abrir no browser. Cada ecrã é um ficheiro autónomo que usa a mesma configuração Tailwind, as mesmas fontes e os mesmos tokens de cor do sistema «Campus Caderneta».

## Abrir

1. Abrir [index.html](index.html) no browser — é o índice com os 15 ecrãs e o estado de cada um.
2. Clicar num ecrã marcado como **DISPONÍVEL**.
3. É necessária ligação à Internet: as fontes (Manrope, Space Mono) e os ícones (Material Symbols) vêm do Google Fonts.

## O que existe

| Ficheiro | Origem | Estado |
|---|---|---|
| [index.html](index.html) | Escrito para este repositório | Índice dos 15 ecrãs |
| [nova-ocorrencia/code.html](nova-ocorrencia/code.html) | Export do Stitch, revisto | Disponível |
| [nova-ocorrencia/screen.png](nova-ocorrencia/screen.png) | Export do Stitch | Imagem de referência |
| [nova-ocorrencia/original/](nova-ocorrencia/original/) | Export do Stitch, sem alterações | Arquivo |

O ficheiro `original/code.html` é o que o Stitch devolveu, guardado para se poder comparar. O `code.html` da pasta acima é a versão revista; as diferenças estão na tabela seguinte.

### Proveniência

- `stitch_caderneta_digital_isptec.zip` (01/12/2026) — **um** ecrã: Nova ocorrência. É a fonte de tudo o que está nesta pasta.
- `stitch_caderneta_digital_login.zip` (30/11/2026) — seis ficheiros HTML de três ecrãs (Entrar, Ocorrências, Ficha do aluno, a 360 px e 1280 px). **Não foi integrado**: pertence à direção visual azul «Institutional Shift Ledger», que o grupo rejeitou. Fica como histórico em [../imagens/](../imagens/).

## Correções feitas ao export

| # | O que estava | O que ficou | Porquê |
|---|---|---|---|
| 1 | `lang="pt"` e título «ISPTEC - Caderneta Digital do Coordenador de Turno» | `lang="pt-PT"` e «Nova ocorrência · Caderneta Digital» | O idioma correto e um título que identifica o ecrã no histórico do browser. |
| 2 | Ligação «Voltar a Ocorrências» e itens de menu em `#` | Ligações para o ícone do índice; `aria-current="page"` na entrada ativa | Navegação utilizável e estado atual anunciado ao leitor de ecrã. |
| 3 | Títulos em Title Case («Registar Nova Ocorrência», «Descrição dos Factos») | Frase normal («Nova ocorrência», «Descrição») | Regra do guião: português de Portugal não usa maiúsculas em cada palavra. |
| 4 | «Tipo de infração», «Nível de gravidade», «Docente / Funcionário relator», «Local do incidente» | «Tipo de ocorrência», «Gravidade», «Registado por», «Local» | O domínio é «ocorrência», não «infração»; rótulos mais curtos e iguais aos do resto da aplicação. |
| 5 | Secção 4 «Medida Imediata Proposta» | Secção 4 «Alunos e testemunhas» | A medida não se decide no registo: aplica-se depois, no ecrã «Aplicar medida». A secção passou a listar quem está envolvido. |
| 6 | «O encarregado será notificado via SMS e contacto institucional» | «O contacto é registado manualmente… Não há envio automático» | O sistema não envia SMS nem e-mail. Prometer isso no ecrã seria um requisito falso. |
| 7 | Botões «Submeter ocorrência» e «Guardar rascunho» | «Guardar ocorrência», sem rascunho | Não existe estado de rascunho no modelo de dados; dois botões para a mesma ação confundem. |
| 8 | Campos sem `aria-label` na pesquisa, ícones lidos como texto | `aria-label` na pesquisa e `aria-hidden="true"` em todos os ícones | WCAG 2.2 AA: nome acessível nos campos e ruído removido do leitor de ecrã. |
| 9 | Sem ligação «saltar para o conteúdo» nem foco visível | `skip-link`, `main id="conteudo"` e `:focus-visible` a 3 px | Navegação por teclado com foco sempre visível. |
| 10 | Estrutura fixa de 1232 × 852 px | Regras a 900 px que passam a uma coluna | O export só funcionava num tamanho; assim abre a 360 px sem barra lateral esmagada. |
| 11 | «Carateres: 184 / 1000» e turmas/unidades inventadas | «Caracteres» e turmas do guião (10.º A, 10.º B, 11.º C, 12.º A) | Ortografia e coerência com os dados fictícios dos outros ecrãs. |

## Limitações conhecidas

- Não há backend: os botões não gravam nada e os formulários não validam.
- As entradas de menu de ecrãs ainda não exportados (Alunos, Turmas, Medidas, Relatórios) apontam para `#`.
- O contador de caracteres é estático.
- O ecrã foi desenhado para 1280 px; a vista a 360 px é uma adaptação por CSS, não um desenho próprio como o guião pede.

## Próximo passo

Faltam **14 dos 15 ecrãs**. Para cada um, exportar do Stitch com o prompt correspondente de [../prompts-stitch.md](../prompts-stitch.md), colocar em `docs/prototipo/stitch/<nome-do-ecra>/` e repetir as correções 1 a 11.
