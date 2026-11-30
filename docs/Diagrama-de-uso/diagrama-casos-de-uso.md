# Diagrama de casos de uso — Caderneta Digital do Coordenador de Turno

**Origem:** Documento de requisitos v1.0 (29/11/2026), secções 2, 3, 5, 6 e 8.
**Issue:** #12 (S2-01)
**Versão do diagrama:** 3 (acrescenta o Aluno como ator sem conta, ver secção 1)


 ⚠️ **Aviso de transparência:**  a imagem de diagrama de uso foi **gerado por IA** a partir do documento de requisitos v1.0. Antes de ser usado como referência oficial deve ser **revisto pela equipa** e validado contra a secção 3 do documento de requisitos (ver secção 8 deste ficheiro, «Pressupostos assumidos»)
---

## 1. Alterações

### Versão 3

| # | Pedido | Resposta | Alteração no diagrama |
|---|---|---|---|
| 1 | Acrescentar o Aluno ao diagrama, segundo o documento de requisitos | A secção 2 define o Aluno como «Utilizador? Não»: é o objeto do registo e não acede ao sistema. Por isso entra como **ator sem conta** (rótulo no diagrama), tal como o Encarregado, e fica ligado aos RF que o referem (RF-08, RF-10 e RF-16, sendo o RF-11 alcançado através do RF-10) | Novo ator **Aluno** ligado a RF-08, RF-10 e RF-16. Passam a seguir o UML padrão: o Aluno e o Encarregado têm figura e linha contínuas, e a condição de **ator sem conta** fica só no rótulo. Deixam de existir figura tracejada e linha pontilhada. A hierarquia e as restantes ligações não mudam |

### Versão 2

A versão 2 responde a três comentários de revisão.

| # | Comentário | Resposta | Alteração no diagrama |
|---|---|---|---|
| 1 | O Coordenador herdaria funções do Administrador referentes à gestão de perfis, que deveria estar restrita ao Administrador | A herança já ia do Administrador para o Coordenador, e só o Administrador estava ligado a RF-03 (Gerir contas). A leitura da seta é que era ambígua | Legenda «A → B: A herda de B» e rótulo «herda de» junto a cada seta de generalização |
| 2 | O ator Encarregado foi omitido, e não é claro que será contactado | O contacto é RF-18 e o registo do encarregado é RF-17. O RF-20 (reuniões) é um registo interno e não envolve o Encarregado | O Encarregado de Educação passa a constar como **ator secundário sem conta**, ligado a RF-17 e RF-18 por linha pontilhada (na v3 passa a linha contínua) |
| 3 | Os três perfis são funcionários, logo faria sentido um ator genérico com ações herdadas | Aceite. Como o Funcionário / Professor já faz só o que é comum aos três, é ele o ator base, e não se cria um ator «Utilizador» redundante | Hierarquia **Administrador → Coordenador → Funcionário**. RF-01, RF-09 e RF-10 ficam ligados só ao Funcionário e são herdados pelos outros |

## 2. Objetivo

O diagrama mostra **quem** usa a aplicação e **o que** cada perfil pode fazer. Cada caso de uso corresponde a um requisito funcional (RF) da secção 3 do documento de requisitos, o que permite rastrear cada elipse até à sua origem.

## 3. Como ler o diagrama

| Elemento | Significado |
|---|---|
| Figura de pessoa | Ator. Os que têm o rótulo «ator sem conta» participam no processo, mas não usam a aplicação |
| Retângulo grande «Caderneta Digital» | Fronteira do sistema: o que está dentro é o que a aplicação faz |
| Retângulos tracejados (M1 a M5, Extras) | Pacotes: agrupam os casos de uso por módulo |
| Elipse verde-azulada | Caso de uso **obrigatório** (produto mínimo) |
| Elipse cinzenta | Caso de uso **desejável ou opcional** |
| Linha contínua | Associação entre ator e caso de uso. Para um ator sem conta, significa que é a parte registada ou contactada, e não que executa o caso de uso |
| Seta com triângulo vazio | Generalização. **«A → B» lê-se «A herda de B»**: o triângulo fica junto ao ator geral |
| Seta tracejada `«include»` | O caso de uso de origem **obriga** o de destino |
| Seta tracejada `«extend»` | O caso de uso de origem **acrescenta, de forma opcional**, comportamento ao de destino |

## 4. Atores

### 4.1 Atores com conta (secção 2 do documento de requisitos)

| Ator | Perfil | Herda de | O que acrescenta |
|---|---|---|---|
| Funcionário / Professor | `FUNCIONARIO` | — (ator base) | Autentica-se, pesquisa alunos e regista ocorrências. **Não** aplica medidas (RN-05) |
| Coordenador de Turno | `COORDENADOR` | Funcionário | Gere turnos, cursos, classes, turmas e alunos; gere ocorrências, medidas, contactos e reuniões; consulta o histórico; emite relatórios |
| Administrador | `ADMIN` | Coordenador | Gere contas de utilizador (RF-03). **É o único ator ligado a este caso de uso** |

**Hierarquia:** Administrador → Coordenador → Funcionário. Cada perfil faz tudo o que o perfil de que herda faz. Não existe um ator «Utilizador» separado, porque ficaria sem ações próprias e duplicaria o Funcionário.

### 4.2 Atores secundários sem conta

| Ator | Ligação | Papel |
|---|---|---|
| Aluno | RF-08, RF-10 (e RF-11 por inclusão), RF-16 | É o **objeto do registo**: é registado (RF-08), é associado a ocorrências (RF-10, RF-11) e tem um histórico que é consultado (RF-16). Não tem conta nem acede ao sistema (secção 2). A associação significa «é a parte registada ou referida», e nunca «executa» |
| Encarregado de Educação | RF-17, RF-18 | É a parte **contactada**. Os dados e os contactos são registados pelo Coordenador. Não tem conta nem acede ao sistema (secção 2) |

### 4.3 Não representados

- **Direção:** recebe relatórios impressos (RF-19, RF-21), emitidos pelo Coordenador, e não tem conta no produto mínimo.

## 5. Casos de uso por módulo

Na coluna «Atores», **(herdado)** indica que o ator liga-se ao caso de uso através da generalização, sem linha própria no diagrama.

### M1 — Autenticação e perfis

| Caso de uso | RF | Atores | Prioridade |
|---|---|---|---|
| Autenticar-se | RF-01 | Funcionário (herdado por Coordenador e Administrador) | Obrigatório |
| Restringir por perfil | RF-02 | — (incluído em RF-01) | Obrigatório |
| Gerir contas | RF-03 | Administrador | Obrigatório |

### M2 — Turmas e alunos

| Caso de uso | RF | Atores | Prioridade |
|---|---|---|---|
| Gerir turnos | RF-04 | Coordenador | Obrigatório |
| Gerir cursos | RF-05 | Coordenador | Obrigatório |
| Gerir classes | RF-06 | Coordenador | Obrigatório |
| Gerir turmas | RF-07 | Coordenador | Obrigatório |
| Registar aluno | RF-08 | Coordenador; Aluno (ator sem conta) | Obrigatório |
| Pesquisar alunos | RF-09 | Funcionário (herdado por Coordenador e Administrador) | Obrigatório |

### M3 — Ocorrências

| Caso de uso | RF | Atores | Prioridade |
|---|---|---|---|
| Registar ocorrência | RF-10 | Funcionário (herdado por Coordenador e Administrador); Aluno (ator sem conta) | Obrigatório |
| Associar alunos | RF-11 | — (incluído em RF-10) | Obrigatório |
| Registar testemunhas | RF-12 | — (estende RF-10) | Obrigatório |
| Filtrar ocorrências | RF-13 | Coordenador | Obrigatório |

### M4 — Medidas aplicadas

| Caso de uso | RF | Atores | Prioridade |
|---|---|---|---|
| Registar medida | RF-14 | Coordenador | Obrigatório |
| Acompanhar medida | RF-15 | Coordenador | Obrigatório |

### M5 — Histórico do aluno

| Caso de uso | RF | Atores | Prioridade |
|---|---|---|---|
| Consultar histórico | RF-16 | Coordenador; Aluno (ator sem conta) | Obrigatório |
| Exportar histórico | RF-21 | — (estende RF-16) | Desejável |

### Extras

| Caso de uso | RF | Atores | Prioridade |
|---|---|---|---|
| Destacar atrasos | RF-22 | — (estende RF-16) | Opcional |
| Registar encarregados | RF-17 | Coordenador; Encarregado (ator sem conta) | Desejável |
| Registar contactos | RF-18 | Coordenador; Encarregado (ator sem conta) | Desejável |
| Gerar relatórios | RF-19 | Coordenador | Desejável |
| Registar reuniões | RF-20 | Coordenador | Opcional |

## 6. Relações entre casos de uso

| Origem | Relação | Destino | Justificação |
|---|---|---|---|
| RF-01 Autenticar-se | `«include»` | RF-02 Restringir por perfil | As permissões aplicam-se logo após o login |
| RF-10 Registar ocorrência | `«include»` | RF-11 Associar alunos | RN-02: uma ocorrência tem pelo menos um aluno |
| RF-12 Registar testemunhas | `«extend»` | RF-10 Registar ocorrência | Passo opcional do registo |
| RF-21 Exportar histórico | `«extend»` | RF-16 Consultar histórico | Opção sobre o histórico já consultado |
| RF-22 Destacar atrasos | `«extend»` | RF-16 Consultar histórico | Realce na ficha do aluno |

Nos casos de uso incluídos ou que estendem, o ator liga-se apenas ao caso de uso base. Por exemplo, o Funcionário e o Aluno ligam-se a RF-10 e chegam a RF-11 e RF-12 através dele.

## 7. Regras de negócio refletidas

- **RN-02:** uma ocorrência tem pelo menos um aluno, daí o `«include»` RF-10 → RF-11.
- **RN-05:** só `ADMIN` e `COORDENADOR` aplicam ou alteram medidas. Como RF-14 e RF-15 estão ligados ao Coordenador, o Funcionário não os herda.
- **RN-06:** o histórico não é editável, daí RF-16 e RF-21 serem apenas de consulta e exportação.
- **RN-07:** uma conta desativada não inicia sessão, o que é tratado em RF-01 e RF-03.

## 8. Rastreabilidade

| Elemento do diagrama | Secção do documento de requisitos |
|---|---|
| Atores com conta e hierarquia | 2 |
| Aluno como ator sem conta | 2 («Utilizador? Não»), RF-08, RF-10, RF-11, RF-16 e cenários da secção 6 |
| Encarregado como ator sem conta | 2 («Utilizador? Não») e RF-17, RF-18 |
| Casos de uso (um por RF) | 3 |
| Prioridade (cor das elipses) | 3, coluna «Prioridade» |
| Limites do Funcionário | 2 e RN-05 (secção 5) |
| Casos de uso RF-21 e RF-22 | 8 (pedidos acrescentados) |
| Casos de uso RF-17 a RF-20 | 3 e 8 (substituem as notificações e o calendário externo) |
| Cenários de validação | 6 |

## 9. Pressupostos assumidos

O documento de requisitos não define estas relações. Foram propostas na elaboração do diagrama e devem ser validadas pela equipa:

1. **Hierarquia de atores:** Administrador → Coordenador → Funcionário. A secção 2 diz que o Administrador faz «tudo o que o coordenador faz». Que o Coordenador faça tudo o que o Funcionário faz é dedução, apoiada nas colunas «O que pode fazer».
2. RF-02 como `«include»` de RF-01. No documento é uma regra transversal, e não uma ação do utilizador.
3. RF-12, RF-21 e RF-22 como `«extend»`, por serem comportamentos opcionais.
4. O Funcionário liga-se só a RF-01, RF-09 e RF-10. A secção 2 diz que «consulta alunos e turmas», mas nenhum RF cobre só a consulta de turmas.
5. **Encarregado ligado a RF-17 e RF-18**, e não a RF-20. O documento não diz que o Encarregado participe nas reuniões de acompanhamento. Se a equipa decidir que sim, acrescenta-se a ligação a RF-20.
6. RF-17 a RF-20 estão ligados ao Coordenador, por serem extras de gestão.
7. **Aluno ligado a RF-08, RF-10 e RF-16.** São os requisitos em que o documento o refere como alvo do registo (RF-11 fica incluído em RF-10). Não foi ligado a RF-09, RF-13 nem RF-21, onde o aluno é apenas um critério de pesquisa ou de filtro, nem a RF-14 e RF-15, que se associam a ele através da ocorrência (RN-03). Se a equipa quiser mostrar essas ligações, acrescentam-se.
8. A associação do Aluno é uma ligação de **participação**, e não de execução: o Aluno nunca aciona um caso de uso. Se for decidido que o Aluno passa a ter conta (por exemplo, para consultar o seu próprio histórico), muda o âmbito e é preciso rever a secção 2 do documento de requisitos e o RNF-04.
