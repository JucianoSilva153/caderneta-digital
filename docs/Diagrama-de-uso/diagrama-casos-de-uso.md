# Diagrama de casos de uso — Caderneta Digital do Coordenador de Turno

**Origem:** Documento de requisitos v1.0 (29/11/2026), secções 2, 3, 5, 6 e 8.
**Issue:** #12 (S2-01)

 ⚠️ **Aviso de transparência:**  a imagem de diagrama de uso foi **gerado por IA** a partir do documento de requisitos v1.0. Antes de ser usado como referência oficial deve ser **revisto pela equipa** e validado contra a secção 3 do documento de requisitos (ver secção 8 deste ficheiro, «Pressupostos assumidos»)

---

## 1. Objetivo

O diagrama mostra **quem** usa a aplicação e **o que** cada perfil pode fazer. Cada caso de uso corresponde a um requisito funcional (RF) da secção 3 do documento de requisitos, o que permite rastrear cada elipse até à sua origem.

## 2. Como ler o diagrama

| Elemento | Significado |
|---|---|
| Figura de pessoa | Ator: perfil de utilizador com conta no sistema |
| Retângulo grande «Caderneta Digital» | Fronteira do sistema: o que está dentro é o que a aplicação faz |
| Retângulos tracejados (M1 a M5, Extras) | Pacotes: agrupam os casos de uso por módulo |
| Elipse verde-azulada | Caso de uso **obrigatório** (produto mínimo) |
| Elipse cinzenta | Caso de uso **desejável ou opcional** |
| Linha simples | Associação: o ator pode executar o caso de uso |
| Seta com triângulo vazio | Generalização: o Administrador herda do Coordenador |
| Seta tracejada `«include»` | O caso de uso de origem **obriga** o de destino |
| Seta tracejada `«extend»` | O caso de uso de origem **acrescenta, de forma opcional**, comportamento ao de destino |

## 3. Atores

Apenas os três perfis com conta (secção 2 do documento de requisitos).

| Ator | Perfil | O que pode fazer |
|---|---|---|
| Administrador | `ADMIN` | Tudo o que o Coordenador faz, mais a gestão de contas |
| Coordenador de Turno | `COORDENADOR` | Gere turmas, alunos, ocorrências, medidas e contactos; consulta o histórico; emite relatórios |
| Funcionário / Professor | `FUNCIONARIO` | Autentica-se, pesquisa alunos e regista ocorrências; **não** aplica medidas (RN-05) |

**Não representados**, por não acederem ao sistema: Aluno (objeto do registo), Encarregado de Educação (é contactado, sem conta) e Direção (recebe relatórios impressos).

## 4. Casos de uso por módulo

### M1 — Autenticação e perfis

| Caso de uso | RF | Atores | Prioridade |
|---|---|---|---|
| Autenticar-se | RF-01 | Coordenador, Funcionário | Obrigatório |
| Restringir por perfil | RF-02 | — (incluído em RF-01) | Obrigatório |
| Gerir contas | RF-03 | Administrador | Obrigatório |

### M2 — Turmas e alunos

| Caso de uso | RF | Atores | Prioridade |
|---|---|---|---|
| Gerir turnos | RF-04 | Coordenador | Obrigatório |
| Gerir cursos | RF-05 | Coordenador | Obrigatório |
| Gerir classes | RF-06 | Coordenador | Obrigatório |
| Gerir turmas | RF-07 | Coordenador | Obrigatório |
| Registar aluno | RF-08 | Coordenador | Obrigatório |
| Pesquisar alunos | RF-09 | Coordenador, Funcionário | Obrigatório |

### M3 — Ocorrências

| Caso de uso | RF | Atores | Prioridade |
|---|---|---|---|
| Registar ocorrência | RF-10 | Coordenador, Funcionário | Obrigatório |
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
| Consultar histórico | RF-16 | Coordenador | Obrigatório |
| Exportar histórico | RF-21 | — (estende RF-16) | Desejável |

### Extras

| Caso de uso | RF | Atores | Prioridade |
|---|---|---|---|
| Destacar atrasos | RF-22 | — (estende RF-16) | Opcional |
| Registar encarregados | RF-17 | Coordenador | Desejável |
| Registar contactos | RF-18 | Coordenador | Desejável |
| Gerar relatórios | RF-19 | Coordenador | Desejável |
| Registar reuniões | RF-20 | Coordenador | Opcional |

## 5. Relações entre casos de uso

| Origem | Relação | Destino | Justificação |
|---|---|---|---|
| RF-01 Autenticar-se | `«include»` | RF-02 Restringir por perfil | As permissões aplicam-se logo após o login |
| RF-10 Registar ocorrência | `«include»` | RF-11 Associar alunos | RN-02: uma ocorrência tem pelo menos um aluno |
| RF-12 Registar testemunhas | `«extend»` | RF-10 Registar ocorrência | Passo opcional do registo |
| RF-21 Exportar histórico | `«extend»` | RF-16 Consultar histórico | Opção sobre o histórico já consultado |
| RF-22 Destacar atrasos | `«extend»` | RF-16 Consultar histórico | Realce na ficha do aluno |

Nos casos de uso incluídos ou que estendem, o ator liga-se apenas ao caso de uso base. Por exemplo, o Coordenador liga-se a RF-10 e chega a RF-11 e RF-12 através dele.

## 6. Regras de negócio refletidas

- **RN-02:** uma ocorrência tem pelo menos um aluno, daí o `«include»` RF-10 → RF-11.
- **RN-05:** só `ADMIN` e `COORDENADOR` aplicam ou alteram medidas, daí o Funcionário não se ligar a RF-14 e RF-15.
- **RN-06:** o histórico não é editável, daí RF-16 e RF-21 serem apenas de consulta e exportação.
- **RN-07:** uma conta desativada não inicia sessão, o que é tratado em RF-01 e RF-03.

## 7. Rastreabilidade

| Elemento do diagrama | Secção do documento de requisitos |
|---|---|
| Atores e generalização | 2 |
| Casos de uso (um por RF) | 3 |
| Prioridade (cor das elipses) | 3, coluna «Prioridade» |
| Associações Funcionário | 2 e RN-05 (secção 5) |
| Casos de uso RF-21 e RF-22 | 8 (pedidos acrescentados) |
| Casos de uso RF-17 a RF-20 | 3 e 8 (substituem as notificações e o calendário externo) |
| Cenários de validação | 6 |

## 8. Pressupostos assumidos

O documento de requisitos não define estas relações. Foram propostas na elaboração do diagrama e devem ser validadas pela equipa:

1. RF-02 como `«include»` de RF-01. No documento é uma regra transversal, e não uma ação do utilizador.
2. RF-12, RF-21 e RF-22 como `«extend»`, por serem comportamentos opcionais.
3. O Funcionário liga-se só a RF-01, RF-09 e RF-10. A secção 2 diz que "consulta alunos e turmas", mas nenhum RF cobre só a consulta de turmas.
4. RF-17 a RF-20 estão ligados ao Coordenador, por serem extras de gestão.
