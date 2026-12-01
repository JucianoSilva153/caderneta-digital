# Diagrama de casos de uso — Caderneta Digital do Coordenador de Turno

**Origem:** Documento de requisitos v1.0 (29/11/2026), secções 2, 3, 5, 6 e 8.
**Issue:** #12 (S2-01)

![Diagrama de casos de uso da Caderneta Digital do Coordenador](img/diagrama-casos-de-uso.png)

*Figura 1 — Diagrama de casos de uso da Caderneta Digital do Coordenador (20 casos de uso). **Imagem gerada por inteligência artificial (Claude, Anthropic) e editada pela equipa no diagrams.net.***

**Fonte editável:** ficheiro `img/diagrama-casos-de-uso.drawio` (guardar a partir do diagrams.net, em *Ficheiro → Guardar como*).

> ⚠️ **Aviso de transparência:** o diagrama acima foi **gerado por IA** a partir do documento de requisitos v1.0 e depois alterado pela equipa. Antes de ser usado como referência oficial deve ser **revisto pela equipa** e validado contra a secção 3 do documento de requisitos. Os pontos ainda em aberto estão na secção 8.

---

## 1. Objetivo

O diagrama mostra **quem** usa a aplicação e **o que** cada perfil pode fazer. Cada elipse corresponde, em regra, a um requisito funcional (RF) da secção 3 do documento de requisitos, o que permite rastrear o caso de uso até à sua origem (secção 4 deste ficheiro).

O diagrama tem **20 casos de uso**:

- **19** correspondem a requisitos funcionais.
- **1** («Pesquisar turma») não tem RF próprio e deriva da secção 2 do documento de requisitos.

Dos 22 RF do documento, **3 não são desenhados**:

- **RF-02** (Restringir menus e ações por perfil), por ser uma regra que se aplica a todos os casos de uso (secção 7).
- **RF-13** (Filtrar ocorrências) e **RF-22** (Destacar medidas em atraso), que estão em aberto (secção 8).

## 2. Descrição do diagrama

### 2.1 Disposição

O desenho está na horizontal, com uma fronteira central e três atores fora dela:

- **Fronteira do sistema:** retângulo com o título «Caderneta Digital do Coordenador». Tudo o que está dentro é o que a aplicação faz.
- **Coordenador:** no topo, ao centro, fora da fronteira. Dele desce uma linha vertical que atravessa a fronteira e se ramifica para os casos de uso que lhe pertencem.
- **Administrador:** à esquerda, fora da fronteira.
- **Funcionário ou professor:** à direita, fora da fronteira.

Dentro da fronteira, os casos de uso estão em quatro blocos, da esquerda para a direita:

| Bloco | Casos de uso | Quem os usa |
|---|---|---|
| 1. Esquerda | Gerir contas | Administrador |
| 2. Centro-esquerda | Gerir turno, Gerir curso, Gerir classe, Gerir turma, Registar aluno, Registar medida, Registar encarregados | Coordenador |
| 3. Centro-direita | Exportar histórico, Consultar histórico, Acompanhar medida, Gerar relatório, Agendar reunião, Registar contacto do encarregado | Coordenador |
| 4. Direita | Iniciar sessão, Pesquisar turma, Pesquisar aluno, Associar alunos, Registar ocorrência, Registar testemunha | Funcionário (e, por herança, Coordenador e Administrador) |

### 2.2 Como ler as linhas e setas

| Elemento | Significado |
|---|---|
| Figura de pessoa | Ator: quem interage com o sistema |
| Elipse | Caso de uso, ou seja, uma ação que o sistema oferece |
| Linha contínua entre ator e elipse | Associação: o ator pode executar o caso de uso |
| Linha vertical central do Coordenador | É uma só linha com ramos: cada ramo liga o Coordenador a um caso de uso (12 ao todo) |
| Seta contínua com triângulo vazio | Generalização, que se lê «**A herda de B**». O triângulo fica junto ao ator de que se herda |
| Seta tracejada com `«include»` | O caso de uso de origem **obriga** o de destino. A ponta aponta para o caso incluído |
| Seta tracejada com `«extend»` | O caso de uso de origem **acrescenta, de forma opcional**, comportamento ao de destino. A ponta aponta para o caso base |

### 2.3 Hierarquia de atores (setas de herança)

- **Administrador → Coordenador:** a seta sai do Administrador, sobe e vai até ao Coordenador. O triângulo vazio está junto ao Coordenador. Significa que o Administrador herda tudo o que o Coordenador faz.
- **Coordenador → Funcionário:** a seta sai do Coordenador, segue para a direita e desce até ao Funcionário. O triângulo vazio está junto ao Funcionário. Significa que o Coordenador herda tudo o que o Funcionário faz.

Por consequência, o Administrador também herda o que o Funcionário faz, por transitividade.

### 2.4 Associações de cada ator

| Ator | Liga-se diretamente a | Herda também |
|---|---|---|
| Administrador | Gerir contas | Tudo o que o Coordenador e o Funcionário fazem |
| Coordenador | Gerir turno, Gerir curso, Gerir classe, Gerir turma, Registar aluno, Registar medida, Registar encarregados, Consultar histórico, Acompanhar medida, Gerar relatório, Agendar reunião, Registar contacto do encarregado (12) | Iniciar sessão, Pesquisar turma, Pesquisar aluno e Registar ocorrência, do Funcionário |
| Funcionário / Professor | Iniciar sessão, Pesquisar turma, Pesquisar aluno, Registar ocorrência (4) | — |

O Funcionário **não** se liga a nenhum caso de uso de medidas, o que reflete a regra RN-05 (só Administrador e Coordenador aplicam ou alteram medidas).

### 2.5 Relações entre casos de uso

| Origem | Relação | Destino | Justificação |
|---|---|---|---|
| Registar ocorrência | `«include»` | Associar alunos | RN-02: uma ocorrência tem pelo menos um aluno (RF-10 e RF-11) |
| Registar testemunha | `«extend»` | Registar ocorrência | Passo opcional do registo (RF-12 e RF-10) |
| Exportar histórico | `«extend»` | Consultar histórico | Só se exporta o que se consultou, e a consulta não obriga a exportar (RF-21 e RF-16) |

Nos casos de uso incluídos ou que estendem, o ator liga-se apenas ao caso de uso base. Por exemplo, o Funcionário liga-se a «Registar ocorrência» e chega a «Associar alunos» e «Registar testemunha» através dele.

## 3. Atores

### 3.1 Atores representados (secção 2 do documento de requisitos)

| Ator | Perfil | Herda de | O que acrescenta |
|---|---|---|---|
| Funcionário / Professor | `FUNCIONARIO` | — (ator base) | Inicia sessão, pesquisa turmas e alunos e regista ocorrências. **Não** aplica medidas (RN-05) |
| Coordenador de Turno | `COORDENADOR` | Funcionário | Gere turnos, cursos, classes, turmas e alunos; regista medidas e acompanha-as; consulta e exporta o histórico; regista encarregados e os contactos com eles; agenda reuniões; gera relatórios |
| Administrador | `ADMIN` | Coordenador | Gere contas de utilizador. **É o único ator ligado a este caso de uso** |

Não existe um ator «Utilizador» separado, porque ficaria sem ações próprias e duplicaria o Funcionário.

### 3.2 Atores não representados

- **Encarregado de Educação:** não tem conta nem acede ao sistema (secção 2). É a parte **contactada**, e quem regista os dados e os contactos é o Coordenador. **Não consta do diagrama** (ponto em aberto, secção 8).
- **Aluno:** é o objeto do registo (RF-08, RF-10, RF-11 e RF-16) e não interage com o sistema.
- **Direção:** recebe relatórios impressos (RF-19, RF-21), emitidos pelo Coordenador, e não tem conta no produto mínimo.

## 4. Casos de uso e requisitos

Cada linha liga o nome que aparece no diagrama ao requisito funcional correspondente. Os módulos (M1 a M5 e Extras) e as prioridades vêm da secção 3 do documento de requisitos. Os módulos e as prioridades **não** aparecem no desenho.

Na coluna «Atores», **(herdado)** indica que o ator chega ao caso de uso através da generalização, sem linha própria.

### M1 — Autenticação e perfis

| Caso de uso no diagrama | RF | Atores | Prioridade |
|---|---|---|---|
| Iniciar sessão | RF-01 | Funcionário (herdado por Coordenador e Administrador) | Obrigatório |
| *(não desenhado)* Restringir por perfil | RF-02 | Regra que se aplica a todos os casos de uso (secção 7) | Obrigatório |
| Gerir contas | RF-03 | Administrador | Obrigatório |

### M2 — Turmas e alunos

| Caso de uso no diagrama | RF | Atores | Prioridade |
|---|---|---|---|
| Gerir turno | RF-04 | Coordenador | Obrigatório |
| Gerir curso | RF-05 | Coordenador | Obrigatório |
| Gerir classe | RF-06 | Coordenador | Obrigatório |
| Gerir turma | RF-07 | Coordenador | Obrigatório |
| Registar aluno | RF-08 | Coordenador | Obrigatório |
| Pesquisar aluno | RF-09 | Funcionário (herdado por Coordenador e Administrador) | Obrigatório |
| Pesquisar turma | — (sem RF próprio) | Funcionário (herdado por Coordenador e Administrador) | — |

### M3 — Ocorrências

| Caso de uso no diagrama | RF | Atores | Prioridade |
|---|---|---|---|
| Registar ocorrência | RF-10 | Funcionário (herdado por Coordenador e Administrador) | Obrigatório |
| Associar alunos | RF-11 | — (incluído em «Registar ocorrência») | Obrigatório |
| Registar testemunha | RF-12 | — (estende «Registar ocorrência») | Obrigatório |
| *(não desenhado)* Filtrar ocorrências | RF-13 | Coordenador | Obrigatório |

### M4 — Medidas aplicadas

| Caso de uso no diagrama | RF | Atores | Prioridade |
|---|---|---|---|
| Registar medida | RF-14 | Coordenador | Obrigatório |
| Acompanhar medida | RF-15 | Coordenador | Obrigatório |

### M5 — Histórico do aluno

| Caso de uso no diagrama | RF | Atores | Prioridade |
|---|---|---|---|
| Consultar histórico | RF-16 | Coordenador | Obrigatório |
| Exportar histórico | RF-21 | — (estende «Consultar histórico») | Desejável |

### Extras

| Caso de uso no diagrama | RF | Atores | Prioridade |
|---|---|---|---|
| *(não desenhado)* Destacar atrasos | RF-22 | Coordenador | Opcional |
| Registar encarregados | RF-17 | Coordenador | Desejável |
| Registar contacto do encarregado | RF-18 | Coordenador | Desejável |
| Gerar relatório | RF-19 | Coordenador | Desejável |
| Agendar reunião | RF-20 | Coordenador | Opcional |

## 5. Regras de negócio refletidas

- **RN-02:** uma ocorrência tem pelo menos um aluno, daí «Registar ocorrência» incluir «Associar alunos».
- **RN-05:** só `ADMIN` e `COORDENADOR` aplicam ou alteram medidas. «Registar medida» e «Acompanhar medida» estão ligados ao Coordenador, e o Funcionário não os herda. É também esta regra, com a secção 2, que concretiza o RF-02.
- **RN-06:** o histórico não é editável, daí «Consultar histórico» e «Exportar histórico» serem apenas de consulta e exportação.
- **RN-07:** uma conta desativada não inicia sessão, o que é tratado em «Iniciar sessão» e «Gerir contas».

## 6. Rastreabilidade

| Elemento do diagrama | Secção do documento de requisitos |
|---|---|
| Atores e hierarquia | 2 |
| Casos de uso (um por RF) | 3 (módulos M1 a M5 e Extras) |
| «Pesquisar turma» | 2 (o Funcionário «consulta alunos e turmas») |
| Prioridade | 3, coluna «Prioridade» |
| Limites do Funcionário | 2 e RN-05 (secção 5) |
| «Exportar histórico» | 8 (pedido acrescentado) |
| «Registar encarregados» a «Agendar reunião» | 3 e 8 (substituem as notificações e o calendário externo) |
| Cenários de validação | 6 |

## 7. Pressupostos assumidos

O documento de requisitos não define estas relações. Foram propostas na elaboração do diagrama e devem ser validadas pela equipa:

1. **Hierarquia de atores:** Administrador → Coordenador → Funcionário. A secção 2 diz que o Administrador faz «tudo o que o coordenador faz». Que o Coordenador faça tudo o que o Funcionário faz é dedução, apoiada nas colunas «O que pode fazer».
2. **RF-02 (Restringir menus e ações por perfil) não é desenhado como caso de uso.** No documento é uma regra transversal, que se aplica a todos os casos de uso, e não uma ação que o utilizador peça ao sistema. Está representada pelas ligações de cada ator e pela hierarquia.
3. «Registar testemunha» e «Exportar histórico» como `«extend»`, por serem comportamentos opcionais.
4. O Funcionário liga-se a «Iniciar sessão», «Pesquisar turma», «Pesquisar aluno» e «Registar ocorrência». «Pesquisar turma» vem da secção 2 («consulta alunos e turmas») e não tem RF próprio.
5. «Registar encarregados», «Registar contacto do encarregado», «Gerar relatório» e «Agendar reunião» estão ligados ao Coordenador, por serem extras de gestão.
6. **Aluno fora do diagrama**, por não interagir com o sistema.

## 8. Pontos em aberto

Estes pontos resultam da comparação do diagrama com o documento de requisitos e devem ser decididos pela equipa antes de o diagrama ser usado como referência.

| # | Ponto | Situação | Opções |
|---|---|---|---|
| 1 | **RF-13 «Filtrar ocorrências» não aparece** | É um requisito **obrigatório** (secção 3) e serve o cenário 3 (resumo do fim do trimestre) | Repor o caso de uso ligado ao Coordenador, ou, se foi retirado de propósito, justificar no documento de requisitos |
| 2 | **RF-22 «Destacar atrasos» não aparece** | Foi acrescentado na secção 8 do documento para responder ao cenário 2 («a medida foi cumprida?»). Sem ele, esse cenário fica coberto só por RF-15 e RF-18 | Repor, como extensão de «Acompanhar medida», ou, se foi retirado de propósito, atualizar o documento de requisitos |
| 3 | **«Pesquisar turma» não tem requisito funcional** | A secção 2 diz que o Funcionário «consulta alunos e turmas», mas nenhum RF da secção 3 cobre a consulta de turmas. O RF-07 é «Gerir turmas» | Acrescentar um RF ao documento (por exemplo, «Consultar turmas»), ou tratar a consulta como parte do RF-07 e retirar o caso de uso |
| 4 | **O Encarregado de Educação não está representado** | O comentário de revisão n.º 2 pedia que ficasse claro que o encarregado é contactado. Sem o ator, o comentário volta a ser válido | Repor o Encarregado, ligado a «Registar encarregados» e «Registar contacto do encarregado», ou responder ao revisor que é um não utilizador e fica descrito na secção 3.2 |
| 5 | **«Agendar reunião» não coincide com o RF-20** | O RF-20 é «Registar reuniões de acompanhamento». A secção 8 do documento rejeitou o **agendamento** com calendário externo, e «agendar» pode ser lido como esse pedido rejeitado | Renomear para «Registar reunião» |
| 6 | **A linha de «Consultar histórico» coincide com a de «Gerir classe»** | As duas estão à mesma altura, e a linha horizontal atravessa a linha central, o que pode ler-se como ligação entre «Gerir classe» e «Consultar histórico» | Deslocar «Consultar histórico» alguns pixels para cima ou para baixo |
| 7 | Sem o rótulo «herda de», a leitura das setas de herança depende do triângulo | O primeiro revisor já tinha confundido o sentido da seta | Repor o rótulo, ou aceitar a leitura pelo triângulo, que está explicada na secção 2.2 |
