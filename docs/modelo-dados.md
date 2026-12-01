# Modelo de dados

Diagrama entidade-relacionamento gerado a partir de `backend/prisma/schema.prisma` usando a ferramenta de IA Claude.
As cardinalidades representam as relações definidas no schema; campos marcados
como `FK` correspondem às chaves estrangeiras.

```mermaid
erDiagram
    User {
        uuid id PK
        string name
        string email UK
        string passwordHash
        UserType profile "default FUNCIONARIO"
        boolean active
        datetime createdAt
        datetime updatedAt
    }

    Course {
        uuid id PK
        string name UK
    }

    Grade {
        uuid id PK
        string name
        uuid courseId FK
    }

    Shift {
        uuid id PK
        string name UK
    }

    ClassEntity["Class"] {
        uuid id PK
        string name
        string academicYear
        uuid gradeId FK
        uuid shiftId FK
    }

    Student {
        uuid id PK
        string processNumber UK
        uuid classId FK
        string name
        string birthYear
        datetime createdAt
        datetime updatedAt
    }

    Parent {
        uuid id PK
        string name
        string phone
        string email
    }

    StudentParent {
        uuid studentId PK, FK
        uuid parentId PK, FK
        string relationship
    }

    Incident {
        uuid id PK
        string description
        datetime date
        string local
        IncidentSeverity severity
        IncidentStatus status
        uuid registeredBy FK
        boolean canceled
        string canceledReason "opcional"
        uuid canceledBy FK "opcional"
        datetime canceledAt "opcional"
        datetime updatedAt
        uuid userId FK "opcional"
    }

    IncidentStudent {
        uuid id PK
        uuid incidentId FK
        uuid studentId FK
        uuid classId FK
        IncidentRole role
    }

    Witness {
        uuid id PK
        string name
        uuid incidentId FK
        WitnessBond bond
    }

    Measure {
        uuid id PK
        uuid incidentId FK
        uuid studentId FK
        uuid registeredBy FK
        string description
        string observation "opcional"
        MeasureState state "default PENDING"
        datetime date
        datetime dueDate "opcional"
        datetime dateOfFulfillment "opcional"
        datetime createdAt
        datetime updatedAt
    }

    MeasureAudit {
        uuid id PK
        uuid measureId FK
        uuid actorId FK
        MeasureState previousState "opcional"
        MeasureState newState
        datetime changedAt
        string reason "opcional"
    }

    Contact {
        uuid id PK
        datetime date
        ContactMethod method
        string result
        uuid registeredBy FK
        uuid studentId FK
        uuid parentId FK
        datetime createdAt
        datetime updatedAt
    }

    Meeting {
        uuid id PK
        datetime date
        MeetingStatus status "default SCHEDULED"
        uuid parentId FK
        uuid registeredBy FK
        datetime createdAt
        datetime updatedAt
    }

    %% Estrutura académica
    Course ||--o{ Grade : "tem"
    Grade ||--o{ ClassEntity : "tem"
    Shift ||--o{ ClassEntity : "tem"
    ClassEntity ||--o{ Student : "matricula"

    %% Alunos e encarregados
    Student ||--o{ StudentParent : "tem"
    Parent ||--o{ StudentParent : "responsável por"
    StudentParent ||--o{ Contact : "origina"
    Parent ||--o{ Meeting : "participa"

    %% Ocorrências
    Incident ||--o{ IncidentStudent : "envolve"
    Student ||--o{ IncidentStudent : "participa"
    ClassEntity ||--o{ IncidentStudent : "turma na data"
    Incident ||--o{ Witness : "tem"

    %% Medidas
    IncidentStudent ||--o{ Measure : "gera"
    Measure ||--o{ MeasureAudit : "auditada em"

    %% Utilizador
    User ||--o{ Incident : "regista (registeredBy)"
    User |o--o{ Incident : "cancela (canceledBy)"
    User |o--o{ Incident : "userId"
    User ||--o{ Measure : "regista"
    User ||--o{ MeasureAudit : "executa (actor)"
    User ||--o{ Contact : "regista"
    User ||--o{ Meeting : "regista"
```

## Restrições e enumerações

- `Class` é único pela combinação de `name`, `academicYear`, `gradeId` e `shiftId`.
- `Grade` declara unicidade pela combinação de `name` e `courseId`.
- `StudentParent` tem chave primária composta por `studentId` e `parentId`.
- `IncidentStudent` é único pela combinação de `incidentId` e `studentId`.
- `Measure` referencia `IncidentStudent` pela combinação de `incidentId` e `studentId`.
- `Contact` referencia a associação `StudentParent` pela combinação de `studentId` e `parentId`.
- `User.email`, `Course.name`, `Shift.name` e `Student.processNumber` são únicos.
- Os campos opcionais `Incident.canceledBy` e `Incident.userId` podem não ter valor;
  os restantes relacionamentos representados são obrigatórios para cada registo do lado
  que contém a chave estrangeira.

Valores dos enums definidos no schema:

- `UserType`: `ADMIN`, `COORDINATOR`, `EMPLOYEE`
- `IncidentStatus`: `PENDING`, `RESOLVED`, `REJECTED`
- `IncidentSeverity`: `LOW`, `MEDIUM`, `HIGH`
- `IncidentRole`: `SUSPECT`, `VICTIM`, `WITNESS`
- `WitnessBond`: `PARENT`, `TEACHER`, `STUDENT`, `OTHER`
- `MeasureState`: `PENDING`, `FULFILLED`, `UNFULFILLED`
- `ContactMethod`: `PHONE`, `EMAIL`, `IN_PERSON`, `OTHER`
- `MeetingStatus`: `SCHEDULED`, `COMPLETED`, `CANCELED`
