# Resumo do projeto — estado atual

**Data:** 30/11/2026 · **Sprint:** 2 (28/11 – 01/12/2026, semanas simuladas 3–4) · **Atualizado por:** Mayele Da Cruz

Este resumo consolid onde o projeto está depois da entrega do protótipo da interface. Serve de ponto de partida para a reunião diária e para a revisão da Sprint 2.

---

## 1. O que já está entregue

| Área | Estado | Evidência |
|---|---|---|
| Acordo de trabalho (Parte I) | Concluído na Sprint 1 | [processo.md](../processo.md) |
| Backlog inicial com cinco épicos | Criado | [docs/issues.md](issues.md) |
| Quadro Kanban e campo de iteração | Configurado na Sprint 1 | [docs/quadro.md](quadro.md) |
| Registos da Sprint 1 | Fechados, com transparência sobre o impedimento inicial | [sprints/sprint-1.md](../sprints/sprint-1.md) |
| Protótipo da interface | **Validado**: 3 telas × 2 tamanhos, textos em português | [docs/prototipo/README.md](prototipo/README.md) |
| Design system e decisões | Documentados, com contraste verificado | [design-system.md](prototipo/design-system.md), [decisoes.md](prototipo/decisoes.md) |
| Guia para a equipa frontend | Estrutura de pastas e checklist definidos | [docs/frontend/componentes.md](frontend/componentes.md) |
| Declaração de uso de IA | Registada (OpenCode e Stitch) | [processo.md](../processo.md#regras-de-uso-da-inteligência-artificial) |

## 2. Produto mínimo — por módulo

| Módulo | Situação atual |
|---|---|
| 1. Autenticação por palavra-passe e perfil | Ecrã de entrada implementado na Sprint 1 com validação apenas no cliente; API JWT e perfis previstos para a Sprint 2. |
| 2. Gestão de turmas e alunos | Ainda por implementar (épico 2, Sprint 3). |
| 3. Registo de ocorrências com vários alunos | Protótipo pronto; listagem no painel ainda é demonstrativa (épico 3, Sprint 3). |
| 4. Registo de medidas aplicadas | Protótipo mostra o estado da medida; persistência prevista para a Sprint 4. |
| 5. Consulta do histórico do aluno | Protótipo pronto em 360/1280 px; implementação prevista para a Sprint 4. |

## 3. Verificação dos critérios de aceitação da UI

| Critério | Resultado |
|---|---|
| Três ecrãs (login, painel de ocorrências, ficha do aluno) | ✅ |
| Versões de 360 px e 1280 px | ✅ (imagens com largura exata) |
| Textos em português, incluindo a revisão do export do Stitch | ✅ |
| Contraste WCAG 2.2 AA e etiquetas visíveis em todos os campos | ✅ |
| Imagens em `docs/prototipo/` e ligação no README | ✅ |
| Declaração de IA com ferramenta, finalidade e parte do trabalho | ✅ |
| Decisões de design justificadas em `docs/prototipo/decisoes.md` | ✅ |

**Conclusão:** os sete critérios estão satisfeitos ao nível do protótipo e da documentação. A passagem para o React segundo o guia é trabalho das sprints 2 a 4.

## 4. Riscos e próximos passos

1. **Migrar o frontend atual** (`pages/*.tsx`, `index.css`) para a estrutura de `components/` descrita no guia; decidir se se mantém TypeScript ou se adota `.jsx`.
2. **Corrigir os desvios do HTML do Stitch**: ícones-ligadura em inglês, `focus:outline-none` no móvel, `autocomplete` e navegação fora do âmbito.
3. **Ligar a API**: `POST /api/auth/login`, listagem de ocorrências e histórico do aluno, com dados fictícios.
4. **Registar a Sprint 2** no próprio dia (planeamento, diárias, revisão e retrospectiva) e atualizar o Kanban com as histórias detalhadas da atividade 10.
5. **Evidência de uso do Stitch**: as seis imagens e o `DESIGN.md` exportado ficam no protótipo; se a ferramenta passar a ser usada por todos, atualizar a tabela «Ferramentas» do `processo.md`.

---

Voltar ao [README](../README.md) · [Índice do protótipo](prototipo/README.md) · [Guia frontend](frontend/componentes.md)
