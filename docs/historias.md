# Histórias de utilizador — Caderneta Digital do Coordenador de Turno

**Versão:** 1.0 · **Data:** 29/11/2026 · **Responsável:** Juciano Silva (Product Owner)
**Issue:** #13 (S2-02) · **Requisitos:** [`docs/requisitos.md`](requisitos.md)

Formato: **Como** &lt;ator&gt;, **quero** &lt;ação&gt;, **para** &lt;benefício&gt;.
Critérios no formato **Dado / Quando / Então**.

As histórias do **Módulo 1 já existem como issues**: S2-05 (#16), S2-06 (#17),
S2-07 (#18) e S2-09 (#20). As histórias abaixo são as que faltam e devem ser criadas
como issues novas, atribuídas à sprint indicada.

## Definição de Pronta da história (antes de entrar numa sprint)

- [ ] Está no formato acima e tem ator, ação e benefício
- [ ] Tem pelo menos 2 critérios de aceitação verificáveis
- [ ] Está ligada a um requisito (RF) e a um módulo
- [ ] Cabe numa sprint de 4 dias (se não, divide-se)
- [ ] O grupo sabe como a testar

---

## Módulo 2 — Turmas e alunos · Sprint 3

### H-01 · Gerir turnos
**RF-04** · **Ator:** Administrador

> Como administrador, quero criar e editar turnos, para organizar a escola pelos períodos
> de funcionamento.

- **Dado** que não existe um turno «Manhã», **quando** o crio, **então** aparece na lista de turnos.
- **Dado** que existe o turno «Manhã», **quando** tento criar outro com o mesmo nome, **então** vejo uma mensagem que explica o conflito.

### H-02 · Gerir cursos e classes
**RF-05, RF-06** · **Ator:** Administrador

> Como administrador, quero registar cursos e classes, para enquadrar as turmas na estrutura
> da escola.

- **Dado** que existe o curso «Informática», **quando** crio a classe «10.ª», **então** a classe fica associada ao curso.
- **Dado** que tento eliminar um curso com turmas associadas, **então** a aplicação impede e explica porquê.

### H-03 · Gerir turmas
**RF-07** · **Ator:** Coordenador

> Como coordenador, quero criar turmas com ano, classe e turno, para agrupar os alunos.

- **Dado** que existe a classe «10.ª» e o turno «Manhã», **quando** crio a turma «10.ª I1», **então** ela aparece na lista com a lotação.
- **Dado** uma turma com alunos, **quando** tento eliminá-la, **então** a aplicação impede e indica o número de alunos.

### H-04 · Registar alunos
**RF-08** · **Ator:** Coordenador

> Como coordenador, quero registar alunos com número de processo e turma, para os identificar
> sem ambiguidade.

- **Dado** uma turma selecionada, **quando** registo um aluno com nome, processo e data de nascimento, **então** ele aparece na lista da turma.
- **Dado** que o número de processo já existe, **quando** guardo, **então** vejo um erro que explica que o processo é único.

### H-05 · Pesquisar alunos
**RF-09** · **Ator:** Coordenador

> Como coordenador, quero pesquisar um aluno por nome ou número de processo, para o encontrar
> em segundos.

- **Dado** que existe «Ana Silva», **quando** escrevo «ana», **então** a lista mostra os alunos cujo nome contém «ana».
- **Dado** que não há resultados, **então** vejo uma mensagem que sugere verificar o número de processo ou a turma.

---

## Módulo 3 — Ocorrências · Sprint 3

### H-06 · Registar ocorrência
**RF-10** · **Ator:** Funcionário / Professor

> Como funcionário, quero registar uma ocorrência com data, local, gravidade e descrição,
> para documentar o que aconteceu.

- **Dado** que preencho data, local, gravidade e descrição, **quando** guardo, **então** a ocorrência aparece com o meu nome como autor.
- **Dado** que deixo a descrição vazia, **quando** guardo, **então** vejo um erro que explica que a descrição é obrigatória.

### H-07 · Associar vários alunos
**RF-11** · **Ator:** Coordenador

> Como coordenador, quero associar vários alunos à mesma ocorrência, para não duplicar registos.

- **Dado** uma ocorrência em edição, **quando** associo três alunos de turmas diferentes, **então** os três aparecem na ficha da ocorrência.
- **Dado** uma ocorrência já gravada, **quando** adiciono um aluno, **então** a ocorrência aparece no histórico desse aluno.

### H-08 · Registar testemunhas e intervenientes
**RF-12** · **Ator:** Coordenador

> Como coordenador, quero registar quem testemunhou e quem interveio, para saber quem esteve
> presente.

- **Dado** uma ocorrência, **quando** registo uma testemunha com nome e função, **então** ela aparece distinguida dos alunos envolvidos.
- **Dado** uma testemunha registada por engano, **quando** a removo, **então** desaparece da ficha sem apagar a ocorrência.

### H-09 · Filtrar ocorrências
**RF-13** · **Ator:** Coordenador

> Como coordenador, quero filtrar ocorrências por turma, aluno e datas, para preparar o resumo
> do trimestre.

- **Dado** que escolho a turma «10.ª I1» e o período do trimestre, **quando** aplico o filtro, **então** vejo apenas as ocorrências desse período.
- **Dado** um filtro sem resultados, **então** vejo uma mensagem que permite limpar os filtros.

---

## Módulo 4 — Medidas aplicadas · Sprint 4

### H-10 · Registar medida
**RF-14** · **Ator:** Coordenador

> Como coordenador, quero registar a medida aplicada a um aluno, para formalizar a decisão.

- **Dado** uma ocorrência com alunos, **quando** registo uma medida para um deles, **então** a medida fica ligada a essa ocorrência e a esse aluno.
- **Dado** um perfil `FUNCIONARIO`, **quando** tento aplicar uma medida, **então** a aplicação recusa e explica que só o coordenador o pode fazer.

### H-11 · Acompanhar cumprimento
**RF-15** · **Ator:** Coordenador

> Como coordenador, quero marcar a medida como cumprida ou em atraso, para a acompanhar.

- **Dado** uma medida «em curso», **quando** a marco como «cumprida», **então** o estado muda e fica registada a data.
- **Dado** uma medida com a data ultrapassada, **então** aparece destacada como «em atraso».

---

## Módulo 5 — Histórico do aluno · Sprint 4

### H-12 · Histórico individual
**RF-16** · **Ator:** Coordenador

> Como coordenador, quero abrir a ficha de um aluno e ver o seu percurso, para preparar uma
> reunião em minutos.

- **Dado** um aluno com ocorrências e medidas, **quando** abro a ficha, **então** vejo a linha temporal por ordem cronológica.
- **Dado** que o aluno não tem registos, **então** vejo uma mensagem que o indica, em vez de uma página vazia.

### H-13 · Imprimir histórico
**RF-21** · **Ator:** Coordenador

> Como coordenador, quero imprimir o histórico do aluno, para o levar a uma reunião.

- **Dado** a ficha do aluno aberta, **quando** escolho imprimir, **então** a impressão mostra nome, turma e registos sem os menus da aplicação.
- **Dado** a impressão em papel, **então** a informação essencial é legível a preto e branco.

---

## Extras · Sprint 4 e 5

### H-14 · Encarregados de educação
**RF-17** · **Sprint 4/5**

> Como coordenador, quero registar encarregados e associá-los a alunos, para saber quem contactar.

- **Dado** um aluno, **quando** associo um encarregado com nome e telefone, **então** aparece na ficha do aluno.
- **Dado** um encarregado com dois educandos, **então** aparece associado aos dois.

### H-15 · Registar contactos
**RF-18** · **Sprint 4/5**

> Como coordenador, quero registar os contactos feitos ao encarregado, para provar que foi informado.

- **Dado** um aluno, **quando** registo um contacto com data, meio e resultado, **então** aparece no histórico.
- **Dado** um contacto registado, **quando** abro a ficha, **então** consigo ver se o encarregado já foi contactado.

### H-16 · Relatórios por turma
**RF-19** · **Sprint 5**

> Como coordenador, quero um resumo de ocorrências por turma, para responder aos pedidos da direção.

- **Dado** o período escolhido, **quando** abro o relatório, **então** vejo o número de ocorrências por turma e por estado da medida.
- **Dado** o relatório aberto, **quando** imprimo, **então** sai com o período e a data de emissão.

### H-17 · Registar reuniões
**RF-20** · **Sprint 5**

> Como coordenador, quero registar reuniões de acompanhamento, para guardar o que foi decidido.

- **Dado** um aluno, **quando** registo uma reunião com data e participantes, **então** aparece no histórico.
- **Dado** uma reunião futura, **então** aparece como «agendada» até à data.

### H-18 · Lembrete de medida em atraso
**RF-22** · **Sprint 5**

> Como coordenador, quero ver destacadas as medidas em atraso, para agir sem procurar.

- **Dado** que existem medidas em atraso, **quando** abro o painel, **então** vejo o número de medidas em atraso.
- **Dado** uma medida em atraso na ficha do aluno, **então** aparece com cor e texto, não apenas com cor.

---

## Ordem do backlog (justificação)

1. **M1 — autenticação** (S2): sem perfis, nenhum módulo pode guardar dados de alunos com segurança.
2. **M2 — turmas e alunos** (S3): é o dado de base; sem aluno não há ocorrência.
3. **M3 — ocorrências** (S3): é o núcleo do problema do coordenador.
4. **M4 — medidas** (S4): dependem das ocorrências.
5. **M5 — histórico** (S4): só tem conteúdo depois de existirem ocorrências e medidas.
6. **Extras** (S4/S5): valor real, mas nenhum é obrigatório.

## Nota sobre duplicação

As histórias H-06 e H-08 descrevem ações que o perfil `FUNCIONARIO` inicia, mas a associação
de vários alunos (H-07) é do coordenador. Isto é intencional: o funcionário regista o
sucedido; o coordenador decide quem fica associado e que medida se aplica.
