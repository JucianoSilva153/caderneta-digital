# Documento de requisitos — Caderneta Digital do Coordenador de Turno

**Versão:** 1.0 · **Data:** 29/11/2026 · **Responsável:** Juciano Silva (Product Owner)
**Issue:** #12 (S2-01)

**Fontes:** pedidos do coordenador de turno e cenários do enunciado (p. 4–5);
SOMMERVILLE, I. *Software Engineering*, 10.ª ed. (cap. 3–5); W3C, WCAG 2.2;
NIELSEN, J. *10 Usability Heuristics for User Interface Design* (1994).

---

## 1. Âmbito

Aplicação web responsiva que centraliza alunos, turmas, ocorrências escolares, medidas
aplicadas e o histórico individual do aluno, substituindo cadernos, documentos e folhas de
cálculo dispersos. O produto mínimo obrigatório cobre cinco módulos: autenticação e perfis,
turmas e alunos, ocorrências, medidas aplicadas e histórico do aluno.

## 2. Atores e perfis de utilizador

| Ator | Utilizador? | Perfil | O que pode fazer |
|---|---|---|---|
| **Coordenador de Turno** | Sim | `COORDINATOR` | Gere turmas, alunos, ocorrências, medidas e contactos; consulta o histórico; emite relatórios |
| **Administrador** | Sim | `ADMIN` | Tudo o que o coordenador faz + gestão de utilizadores e permissões |
| **Funcionário / Professor** | Sim | `EMPLOYEE` | Consulta alunos e turmas; registe ocorrências; **não** aplica medidas |
| **Aluno** | Não | — | Objeto do registo; não acede ao sistema |
| **Encarregado de Educação** | Não | — | É contactado; os dados são registados, mas não tem conta |
| **Direção** | Não | — | Recebe relatórios impressos; não justifica conta no produto mínimo |

**Decisão de dimensionamento.** Apenas três perfis. Cada perfil a mais é um conjunto de
permissões a implementar e a testar, e nenhum dos cinco módulos obrigatórios exige login
para a Direção ou para o Encarregado. A Direção é servida pelo relatório impresso (RF-19,
RF-21) e o Encarregado pelo registo de contactos (RF-18).

## 3. Requisitos funcionais

| ID | Requisito | Pedido | Módulo | Prioridade |
|---|---|---|---|---|
| RF-01 | Autenticar com e-mail e palavra-passe | 1 | M1 | Obrigatório |
| RF-02 | Restringir menus e ações por perfil | 1 | M1 | Obrigatório |
| RF-03 | Criar, editar e desativar contas de utilizador | 1 | M1 | Obrigatório |
| RF-04 | Gerir turnos | 2 | M2 | Obrigatório |
| RF-05 | Gerir cursos | 2 | M2 | Obrigatório |
| RF-06 | Gerir classes | 2 | M2 | Obrigatório |
| RF-07 | Gerir turmas | 2 | M2 | Obrigatório |
| RF-08 | Registar alunos com número de processo | 3 | M2 | Obrigatório |
| RF-09 | Consultar e pesquisar alunos por nome ou processo | 3 | M2 | Obrigatório |
| RF-10 | Registar ocorrência com data, local, gravidade e descrição | 5, 7 | M3 | Obrigatório |
| RF-11 | Associar vários alunos à mesma ocorrência | 6 | M3 | Obrigatório |
| RF-12 | Registar testemunhas e intervenientes | 8 | M3 | Obrigatório |
| RF-13 | Listar e filtrar ocorrências por turma, aluno e data | 5 | M3 | Obrigatório |
| RF-14 | Registar medida ou decisão associada a ocorrência e aluno | 9 | M4 | Obrigatório |
| RF-15 | Acompanhar o cumprimento da medida (estado e histórico) | 10 | M4 | Obrigatório |
| RF-16 | Consultar o histórico individual do aluno | 14 | M5 | Obrigatório |
| RF-17 | Registar encarregados e associá-los a alunos | 4 | Extra | Desejável |
| RF-18 | Registar contactos com os encarregados | 11 | Extra | Desejável |
| RF-19 | Gerar relatórios e indicadores por turma | 15 | Extra | Desejável |
| RF-20 | Registar reuniões de acompanhamento | 12 | Extra | Opcional |
| RF-21 | Exportar ou imprimir o histórico do aluno | novo | M5 | Desejável |
| RF-22 | Destacar medidas em atraso na ficha do aluno | novo | Extra | Opcional |

## 4. Requisitos não funcionais

| ID | Categoria | Requisito | Como se verifica |
|---|---|---|---|
| RNF-01 | Usabilidade | Seguir as 10 heurísticas de Nielsen; toda a mensagem de erro diz **como corrigir** | Revisão de cada ecrã antes do fim da sprint |
| RNF-02 | Acessibilidade | WCAG 2.2 nível AA: contraste ≥ 4,5:1; `alt` nas imagens informativas; etiqueta em todos os campos; uso só por teclado com foco visível | Navegação por Tab + verificador de contraste |
| RNF-03 | Responsividade | Funcionar de 360 px (telemóvel) a 1280 px (computador) | Modo dispositivo do navegador |
| RNF-04 | Segurança | argon2id nas palavras-passe; JWT com expiração; autorização por perfil **no servidor** | Testes de 401 e 403 |
| RNF-05 | Privacidade | Apenas dados fictícios; Lei n.º 22/11; nenhum dado pessoal enviado a terceiros | Revisão do seed e das dependências |
| RNF-06 | Desempenho | Listagens respondem em menos de 1 s em ambiente local; listas paginadas | Medição manual com dados de exemplo |
| RNF-07 | Portabilidade | Correr localmente seguindo apenas o README; PostgreSQL 16 em desenvolvimento (Docker Compose), preparado para produção | Instalação numa máquina limpa |
| RNF-08 | Manutenibilidade | TypeScript; migrações versionadas no Git; testes nos fluxos críticos | `npm run build` e `npm test` |
| RNF-09 | Idioma | Interface integralmente em português | Revisão textual |

## 5. Regras de negócio

| ID | Regra |
|---|---|
| RN-01 | Um aluno pertence a exatamente uma turma. |
| RN-02 | Uma ocorrência tem pelo menos um aluno associado. |
| RN-03 | Uma medida pertence a uma ocorrência e a um dos alunos dessa ocorrência. |
| RN-04 | Uma ocorrência com medida registada não pode ser eliminada — apenas corrigida. |
| RN-05 | Apenas `ADMIN` e `COORDINATOR` aplicam ou alteram medidas. |
| RN-06 | O histórico de um aluno é apresentado por ordem cronológica e não é editável. |
| RN-07 | Uma conta desativada não pode iniciar sessão nem manter sessão ativa. |

## 6. Cenários de utilização (enunciado)

| Cenário | Requisitos envolvidos | Como é resolvido |
|---|---|---|
| Discussão no intervalo com três alunos de turmas diferentes, um professor e um funcionário | RF-10, RF-11, RF-12 | Ocorrência única, três alunos associados, testemunhas registadas |
| Uma semana depois: a medida foi cumprida? O encarregado foi contactado? | RF-15, RF-18, RF-22 | Estado da medida + registo de contacto + destaque de atraso |
| Fim do trimestre: resumo das ocorrências por turma | RF-13, RF-19, RF-21 | Filtro por turma e período; relatório e impressão |

## 7. Rastreabilidade

| Pedido do coordenador | Requisito | História | Sprint |
|---|---|---|---|
| Gerir utilizadores e permissões | RF-01–03 | S2-05, S2-06, S2-07 | S2 |
| Gerir turnos, cursos, classes e turmas | RF-04–07 | H-01 a H-03 | S3 |
| Registar e consultar alunos | RF-08, RF-09 | H-04, H-05 | S3 |
| Ocorrências, vários alunos e descrição | RF-10–13 | H-06 a H-09 | S3 |
| Medidas e acompanhamento | RF-14, RF-15 | H-10, H-11 | S4 |
| Histórico individual | RF-16, RF-21 | H-12, H-13 | S4 |
| Encarregados e contactos | RF-17, RF-18 | H-14, H-15 | S4/S5 |
| Relatórios e reuniões | RF-19, RF-20 | H-16, H-17 | S5 |

## 8. Pedidos rejeitados e acrescentados

| Pedido | Decisão | Justificação |
|---|---|---|
| Enviar notificações e lembretes por SMS/e-mail | **Rejeitado** | Exige serviço externo e envio de dados pessoais a terceiros (Lei n.º 22/11). Substituído por RF-22, que resolve o mesmo problema dentro da aplicação. |
| Agendamento com calendário externo (Google) | **Rejeitado** | Integração externa sem valor para o produto mínimo e com custo de aprendizagem alto. Substituído por RF-20. |
| Exportar ou imprimir o histórico | **Acrescentado** | O cenário do fim do trimestre exige levar informação a uma reunião. |
| Destacar medidas em atraso | **Acrescentado** | Responde ao cenário «a medida foi cumprida?» com o menor esforço possível. |

## 9. Critérios de aceitação deste documento

- [x] Todos os atores referidos nas histórias constam da secção 2
- [x] Os 15 pedidos do coordenador aparecem na secção 7
- [x] Nenhum requisito obrigatório depende de um requisito extra
- [x] Requisitos não funcionais incluem usabilidade, acessibilidade e segurança
- [ ] Revisto por outro membro antes do merge
