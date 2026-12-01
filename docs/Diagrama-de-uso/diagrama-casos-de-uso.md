# Diagrama de casos de uso — Caderneta Digital do Coordenador de Turno

**Origem:** Documento de requisitos v1.0 (29/11/2026), secções 2, 3, 5, 6 e 8.
**Issue:** #12 (S2-01)


⚠️ **Aviso de transparência:** o diagrama uso foi **gerado por IA** a partir do documento de requisitos v1.0 e depois alterado pela equipa. Antes de ser usado como referência oficial deve ser **revisto pela equipa** e validado contra a secção 3 do documento de requisitos. Os pontos ainda em aberto estão na secção 8.

---

## 1. Objetivo

O diagrama mostra **quem** usa a aplicação e **o que** cada perfil pode fazer. Cada elipse corresponde a um requisito funcional (RF) da secção 3 do documento de requisitos, o que permite rastrear o caso de uso até à sua origem (secção 4 deste ficheiro). O diagrama representa **21 dos 22** requisitos funcionais; o que falta é RF-13 (secção 8).

## 2. Descrição do diagrama

### 2.1 Disposição

O desenho está na horizontal, com uma fronteira central e três atores fora dela:

- **Fronteira do sistema:** retângulo com o título «Caderneta Digital». Tudo o que está dentro é o que a aplicação faz.
- **Coordenador:** no topo, ao centro, fora da fronteira. Dele desce uma linha vertical que atravessa a fronteira e se ramifica para os casos de uso que lhe pertencem.
- **Administrador:** à esquerda, fora da fronteira.
- **Funcionário ou professor:** à direita, fora da fronteira.

Dentro da fronteira, os casos de uso estão em quatro blocos, da esquerda para a direita:

| Bloco | Casos de uso | Quem os usa |
|---|---|---|
| 1. Esquerda | Gerir contas | Administrador |
| 2. Centro-esquerda | Gerir turnos, Gerir cursos, Gerir classes, Gerir turmas, Registar aluno, Registar medida, Registar encarregados | Coordenador |
| 3. Centro-direita | Exportar histórico, Consultar histórico, Acompanhar medida, Destacar atrasos, Gerar relatórios, Registar reuniões, Registar contactos | Coordenador |
| 4. Direita | Autenticar, Restringir por perfil, Pesquisar alunos, Associar alunos, Registar ocorrência, Registar testemunhas | Funcionário (e, por herança, Coordenador e Administrador) |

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
| Coordenador | Gerir turnos, Gerir cursos, Gerir classes, Gerir turmas, Registar aluno, Registar medida, Registar encarregados, Consultar histórico, Acompanhar medida, Gerar relatórios, Registar reuniões, Registar contactos (12) | Autenticar, Pesquisar alunos e Registar ocorrência, do Funcionário |
| Funcionário / Professor | Autenticar, Pesquisar alunos, Registar ocorrência (3) | — |

O Funcionário **não** se liga a nenhum caso de uso de medidas, o que reflete a regra RN-05 (só Administrador e Coordenador aplicam ou alteram medidas).

### 2.5 Relações entre casos de uso

| Origem | Relação | Destino | Justificação |
|---|---|---|---|
| Autenticar | `«include»` | Restringir por perfil | As permissões aplicam-se logo após o login (RF-01 e RF-02) |
| Registar ocorrência | `«include»` | Associar alunos | RN-02: uma ocorrência tem pelo menos um aluno (RF-10 e RF-11) |
| Registar testemunhas | `«extend»` | Registar ocorrência | Passo opcional do registo (RF-12 e RF-10) |
| Exportar histórico | `«extend»` | Consultar histórico | Só se exporta o que se consultou, e a consulta não obriga a exportar (RF-21 e RF-16) |
| Destacar atrasos | `«extend»` | Acompanhar medida | O «atraso» é um estado da medida, e o realce é opcional (RF-22 e RF-15) |

Nos casos de uso incluídos ou que estendem, o ator liga-se apenas ao caso de uso base. Por exemplo, o Funcionário liga-se a «Registar ocorrência» e chega a «Associar alunos» e «Registar testemunhas» através dele.

## 3. Atores

### 3.1 Atores representados (secção 2 do documento de requisitos)

| Ator | Perfil | Herda de | O que acrescenta |
|---|---|---|---|
| Funcionário / Professor | `FUNCIONARIO` | — (ator base) | Autentica-se, pesquisa alunos e regista ocorrências. **Não** aplica medidas (RN-05) |
| Coordenador de Turno | `COORDENADOR` | Funcionário | Gere turnos, cursos, classes, turmas e alunos; regista medidas e acompanha-as; consulta o histórico; regista encarregados, contactos e reuniões; emite relatórios |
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
| Autenticar | RF-01 | Funcionário (herdado por Coordenador e Administrador) | Obrigatório |
| Restringir por perfil | RF-02 | — (incluído em «Autenticar») | Obrigatório |
| Gerir contas | RF-03 | Administrador | Obrigatório |

### M2 — Turmas e alunos

| Caso de uso no diagrama | RF | Atores | Prioridade |
|---|---|---|---|
| Gerir turnos | RF-04 | Coordenador | Obrigatório |
| Gerir cursos | RF-05 | Coordenador | Obrigatório |
| Gerir classes | RF-06 | Coordenador | Obrigatório |
| Gerir turmas | RF-07 | Coordenador | Obrigatório |
| Registar aluno | RF-08 | Coordenador | Obrigatório |
| Pesquisar alunos | RF-09 | Funcionário (herdado por Coordenador e Administrador) | Obrigatório |

### M3 — Ocorrências

| Caso de uso no diagrama | RF | Atores | Prioridade |
|---|---|---|---|
| Registar ocorrência | RF-10 | Funcionário (herdado por Coordenador e Administrador) | Obrigatório |
| Associar alunos | RF-11 | — (incluído em «Registar ocorrência») | Obrigatório |
| Registar testemunhas | RF-12 | — (estende «Registar ocorrência») | Obrigatório |
| *(não representado)* Filtrar ocorrências | RF-13 | Coordenador | Obrigatório |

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
| Destacar atrasos | RF-22 | — (estende «Acompanhar medida») | Opcional |
| Registar encarregados | RF-17 | Coordenador | Desejável |
| Registar contactos | RF-18 | Coordenador | Desejável |
| Gerar relatórios | RF-19 | Coordenador | Desejável |
| Registar reuniões | RF-20 | Coordenador | Opcional |

## 5. Regras de negócio refletidas

- **RN-02:** uma ocorrência tem pelo menos um aluno, daí «Registar ocorrência» incluir «Associar alunos».
- **RN-05:** só `ADMIN` e `COORDENADOR` aplicam ou alteram medidas. «Registar medida» e «Acompanhar medida» estão ligados ao Coordenador, e o Funcionário não os herda.
- **RN-06:** o histórico não é editável, daí «Consultar histórico» e «Exportar histórico» serem apenas de consulta e exportação.
- **RN-07:** uma conta desativada não inicia sessão, o que é tratado em «Autenticar» e «Gerir contas».

## 6. Rastreabilidade

| Elemento do diagrama | Secção do documento de requisitos |
|---|---|
| Atores e hierarquia | 2 |
| Casos de uso (um por RF) | 3 (módulos M1 a M5 e Extras) |
| Prioridade | 3, coluna «Prioridade» |
| Limites do Funcionário | 2 e RN-05 (secção 5) |
| «Exportar histórico» e «Destacar atrasos» | 8 (pedidos acrescentados) |
| «Destacar atrasos» estende «Acompanhar medida» | 6 (cenário 2, «a medida foi cumprida?») e 8 |
| «Registar encarregados» a «Registar reuniões» | 3 e 8 (substituem as notificações e o calendário externo) |
| Cenários de validação | 6 |

## 7. Pressupostos assumidos

O documento de requisitos não define estas relações. Foram propostas na elaboração do diagrama e devem ser validadas pela equipa:

1. **Hierarquia de atores:** Administrador → Coordenador → Funcionário. A secção 2 diz que o Administrador faz «tudo o que o coordenador faz». Que o Coordenador faça tudo o que o Funcionário faz é dedução, apoiada nas colunas «O que pode fazer».
2. «Restringir por perfil» como `«include»` de «Autenticar». No documento é uma regra transversal, e não uma ação do utilizador.
3. «Registar testemunhas» e «Exportar histórico» como `«extend»`, por serem comportamentos opcionais.
4. **«Destacar atrasos» estende «Acompanhar medida»**, e não «Consultar histórico». O RF-22 diz «na ficha do aluno», mas o cenário 2 e a secção 8 ligam-no à pergunta «a medida foi cumprida?», que é tratada pelo acompanhamento da medida. O destaque pode também ver-se na ficha do aluno, sem exigir uma segunda seta.
5. O Funcionário liga-se só a «Autenticar», «Pesquisar alunos» e «Registar ocorrência». A secção 2 diz que «consulta alunos e turmas», mas nenhum RF cobre só a consulta de turmas.
6. «Registar encarregados», «Registar contactos», «Gerar relatórios» e «Registar reuniões» estão ligados ao Coordenador, por serem extras de gestão.
7. **Aluno fora do diagrama**, por não interagir com o sistema.

## 8. Pontos em aberto

Estes pontos resultam da comparação do diagrama com o documento de requisitos e devem ser decididos pela equipa antes de o diagrama ser usado como referência.

| # | Ponto | Situação | Opções |
|---|---|---|---|
| 1 | **RF-13 «Filtrar ocorrências» não aparece** | É um requisito **obrigatório** (secção 3) e serve o cenário 3 (resumo do fim do trimestre). Sem ele, o diagrama cobre 21 dos 22 RF | Repor o caso de uso ligado ao Coordenador, ou, se foi retirado de propósito, justificar no documento de requisitos |
| 2 | **O Encarregado de Educação não está representado** | O comentário de revisão n.º 2 pedia que ficasse claro que o encarregado é contactado. Sem o ator, o comentário volta a ser válido | Repor o Encarregado, ligado a «Registar encarregados» e «Registar contactos», ou responder ao revisor que é um não utilizador e fica descrito na secção 3.2 |
| 3 | Sem o rótulo «herda de», a leitura das setas de herança depende do triângulo | O primeiro revisor já tinha confundido o sentido da seta | Repor o rótulo, ou aceitar a leitura pelo triângulo, que está explicada na secção 2.2 |
