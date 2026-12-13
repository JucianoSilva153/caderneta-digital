// Dados fictícios para demonstrar os módulos escolares atualmente disponíveis.
// Idempotente: pode ser executado várias vezes sem duplicar os registos.
// Correr com: npm run seed:demo
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  IncidentRole,
  IncidentSeverity,
  IncidentStatus,
  MeetingStatus,
  MeasureState,
  PrismaClient,
  UserType,
  WitnessBond,
} from '../generated/prisma/client.js';
import { PasswordService } from '../src/security/password/password.service.js';

const DEMO_PASSWORD = 'demo12345';

const ids = {
  courses: {
    informatics: 'b0000000-0000-4000-8000-000000000001',
    management: 'b0000000-0000-4000-8000-000000000002',
  },
  grades: {
    tenth: 'c0000000-0000-4000-8000-000000000001',
    eleventh: 'c0000000-0000-4000-8000-000000000002',
    managementFirst: 'c0000000-0000-4000-8000-000000000003',
  },
  shifts: {
    morning: 'd0000000-0000-4000-8000-000000000001',
    afternoon: 'd0000000-0000-4000-8000-000000000002',
    evening: 'd0000000-0000-4000-8000-000000000003',
  },
  classes: {
    informaticsMorning: 'e0000000-0000-4000-8000-000000000001',
    informaticsAfternoon: 'e0000000-0000-4000-8000-000000000002',
    managementEvening: 'e0000000-0000-4000-8000-000000000003',
  },
  incidents: {
    first: 'f0000000-0000-4000-8000-000000000001',
    second: 'f0000000-0000-4000-8000-000000000002',
    unassigned: 'f0000000-0000-4000-8000-000000000003',
  },
  witnesses: {
    first: 'f1000000-0000-4000-8000-000000000001',
    second: 'f1000000-0000-4000-8000-000000000002',
  },
  measures: {
    overdue: 'f2000000-0000-4000-8000-000000000001',
    fulfilled: 'f2000000-0000-4000-8000-000000000002',
  },
  measureAudits: {
    overdueCreated: 'f3000000-0000-4000-8000-000000000001',
    fulfilledCreated: 'f3000000-0000-4000-8000-000000000002',
    fulfilledCompleted: 'f3000000-0000-4000-8000-000000000003',
  },
  meetings: {
    completed: 'f4000000-0000-4000-8000-000000000001',
    scheduled: 'f4000000-0000-4000-8000-000000000002',
  },
} as const;

const demoUsers = [
  {
    name: 'Administrador de Demonstração',
    email: 'admin.demo@caderneta.test',
    userType: UserType.ADMIN,
  },
  {
    name: 'Coordenadora de Demonstração',
    email: 'coordenador.demo@caderneta.test',
    userType: UserType.COORDINATOR,
  },
  {
    name: 'Funcionário de Demonstração',
    email: 'funcionario.demo@caderneta.test',
    userType: UserType.EMPLOYEE,
  },
];

const courses = [
  { id: ids.courses.informatics, name: 'Informática' },
  { id: ids.courses.management, name: 'Gestão' },
];

const grades = [
  {
    id: ids.grades.tenth,
    name: '10.ª',
    courseId: ids.courses.informatics,
  },
  {
    id: ids.grades.eleventh,
    name: '11.ª',
    courseId: ids.courses.informatics,
  },
  {
    id: ids.grades.managementFirst,
    name: '1.º Ano',
    courseId: ids.courses.management,
  },
];

const shifts = [
  { id: ids.shifts.morning, name: 'Manhã' },
  { id: ids.shifts.afternoon, name: 'Tarde' },
  { id: ids.shifts.evening, name: 'Noite' },
];

const classes = [
  {
    id: ids.classes.informaticsMorning,
    name: '10.ª I1',
    academicYear: '2026/2027',
    gradeId: ids.grades.tenth,
    shiftId: ids.shifts.morning,
  },
  {
    id: ids.classes.informaticsAfternoon,
    name: '11.ª I1',
    academicYear: '2026/2027',
    gradeId: ids.grades.eleventh,
    shiftId: ids.shifts.afternoon,
  },
  {
    id: ids.classes.managementEvening,
    name: '1.º Ano G1',
    academicYear: '2026/2027',
    gradeId: ids.grades.managementFirst,
    shiftId: ids.shifts.evening,
  },
];

const parents = [
  {
    name: 'Maria da Conceição',
    phone: '+244923000101',
    email: 'maria.encarregada@caderneta.test',
  },
  {
    name: 'António Manuel',
    phone: '+244923000102',
    email: 'antonio.encarregado@caderneta.test',
  },
  {
    name: 'Teresa Joaquim',
    phone: '+244923000103',
    email: 'teresa.encarregada@caderneta.test',
  },
];

const students = [
  {
    name: 'Ana Costa',
    processNumber: '20260001',
    birthDate: '2010-03-14',
    classId: ids.classes.informaticsMorning,
    parent: parents[0],
    relationship: 'Mãe',
  },
  {
    name: 'Bruno Manuel',
    processNumber: '20260002',
    birthDate: '2010-07-22',
    classId: ids.classes.informaticsMorning,
    parent: parents[1],
    relationship: 'Pai',
  },
  {
    name: 'Carla António',
    processNumber: '20260003',
    birthDate: '2009-11-05',
    classId: ids.classes.informaticsAfternoon,
    parent: parents[2],
    relationship: 'Mãe',
  },
  {
    name: 'Daniel José',
    processNumber: '20260004',
    birthDate: '2005-01-18',
    classId: ids.classes.managementEvening,
    parent: parents[0],
    relationship: 'Mãe',
  },
];

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('Falta DATABASE_URL no ficheiro .env.');
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url }),
  });

  try {
    const passwordService = new PasswordService();
    const passwordHash = await passwordService.hash(DEMO_PASSWORD);
    const userIds = new Map<string, string>();

    for (const user of demoUsers) {
      const savedUser = await prisma.user.upsert({
        where: { email: user.email },
        update: {
          name: user.name,
          userType: user.userType,
          active: true,
          passwordHash,
        },
        create: {
          ...user,
          passwordHash,
          active: true,
        },
      });
      userIds.set(user.email, savedUser.id);
    }

    for (const course of courses) {
      await prisma.course.upsert({
        where: { id: course.id },
        update: { name: course.name },
        create: course,
      });
    }

    for (const grade of grades) {
      await prisma.grade.upsert({
        where: { id: grade.id },
        update: { name: grade.name, courseId: grade.courseId },
        create: grade,
      });
    }

    for (const shift of shifts) {
      await prisma.shift.upsert({
        where: { id: shift.id },
        update: { name: shift.name },
        create: shift,
      });
    }

    for (const classGroup of classes) {
      await prisma.classGroup.upsert({
        where: { id: classGroup.id },
        update: {
          name: classGroup.name,
          academicYear: classGroup.academicYear,
          gradeId: classGroup.gradeId,
          shiftId: classGroup.shiftId,
        },
        create: classGroup,
      });
    }

    for (const studentData of students) {
      const { parent, relationship, ...student } = studentData;
      const savedParent = await prisma.parent.upsert({
        where: { phone: parent.phone },
        update: { name: parent.name, email: parent.email },
        create: parent,
      });
      const savedStudent = await prisma.student.upsert({
        where: { processNumber: student.processNumber },
        update: {
          name: student.name,
          birthDate: student.birthDate,
          classId: student.classId,
        },
        create: student,
      });

      await prisma.studentParent.upsert({
        where: {
          studentId_parentId: {
            studentId: savedStudent.id,
            parentId: savedParent.id,
          },
        },
        update: { relationship },
        create: {
          studentId: savedStudent.id,
          parentId: savedParent.id,
          relationship,
        },
      });
    }

    const incidentData = [
      {
        id: ids.incidents.first,
        description:
          'Discussão entre alunos durante o intervalo, resolvida com acompanhamento da coordenação.',
        date: daysAgo(5),
        local: 'Pátio principal',
        severity: IncidentSeverity.MEDIUM,
        status: IncidentStatus.PENDING,
        registeredByEmail: 'coordenador.demo@caderneta.test',
        participants: [
          {
            processNumber: '20260001',
            classId: ids.classes.informaticsMorning,
            role: IncidentRole.VICTIM,
          },
          {
            processNumber: '20260002',
            classId: ids.classes.informaticsMorning,
            role: IncidentRole.SUSPECT,
          },
        ],
        witness: {
          id: ids.witnesses.first,
          name: 'Paulo Miguel',
          bond: WitnessBond.TEACHER,
        },
      },
      {
        id: ids.incidents.second,
        description:
          'Dano acidental de material escolar registado pela coordenação.',
        date: daysAgo(12),
        local: 'Sala de aula 2',
        severity: IncidentSeverity.LOW,
        status: IncidentStatus.RESOLVED,
        registeredByEmail: 'coordenador.demo@caderneta.test',
        participants: [
          {
            processNumber: '20260003',
            classId: ids.classes.informaticsAfternoon,
            role: IncidentRole.SUSPECT,
          },
        ],
        witness: {
          id: ids.witnesses.second,
          name: 'Ana Costa',
          bond: WitnessBond.STUDENT,
        },
      },
      {
        id: ids.incidents.unassigned,
        description:
          'Relato de situação no corredor, registado para posterior acompanhamento.',
        date: daysAgo(2),
        local: 'Corredor do bloco A',
        severity: IncidentSeverity.LOW,
        status: IncidentStatus.PENDING,
        registeredByEmail: 'funcionario.demo@caderneta.test',
        participants: [
          {
            processNumber: '20260004',
            classId: ids.classes.managementEvening,
            role: IncidentRole.SUSPECT,
          },
        ],
        witness: undefined,
      },
    ];

    for (const incidentDataItem of incidentData) {
      const { participants, witness, registeredByEmail, ...incidentFields } =
        incidentDataItem;
      const registeredBy = userIds.get(registeredByEmail);
      if (!registeredBy) {
        throw new Error(
          `Utilizador de demonstração não encontrado: ${registeredByEmail}`,
        );
      }
      const incident = { ...incidentFields, registeredBy };

      await prisma.incident.upsert({
        where: { id: incident.id },
        update: incident,
        create: incident,
      });

      for (const participant of participants) {
        const student = await prisma.student.findUniqueOrThrow({
          where: { processNumber: participant.processNumber },
          select: { id: true },
        });

        await prisma.incidentStudent.upsert({
          where: {
            incidentId_studentId: {
              incidentId: incident.id,
              studentId: student.id,
            },
          },
          update: {
            classId: participant.classId,
            role: participant.role,
          },
          create: {
            incidentId: incident.id,
            studentId: student.id,
            classId: participant.classId,
            role: participant.role,
          },
        });
      }

      if (witness) {
        await prisma.witness.upsert({
          where: { id: witness.id },
          update: {
            name: witness.name,
            incidentId: incident.id,
            bond: witness.bond,
          },
          create: {
            ...witness,
            incidentId: incident.id,
          },
        });
      }
    }

    const measureData = [
      {
        id: ids.measures.overdue,
        incidentId: ids.incidents.first,
        processNumber: '20260001',
        description: 'Acompanhamento pedagógico individual',
        observation: 'Agendar conversa com a coordenação.',
        state: MeasureState.PENDING,
        date: daysAgo(5),
        dueDate: daysAgo(1),
        dateOfFulfillment: null,
        registeredByEmail: 'coordenador.demo@caderneta.test',
        audits: [
          {
            id: ids.measureAudits.overdueCreated,
            previousState: null,
            newState: MeasureState.PENDING,
            changedAt: daysAgo(5),
            reason: null,
          },
        ],
      },
      {
        id: ids.measures.fulfilled,
        incidentId: ids.incidents.first,
        processNumber: '20260002',
        description: 'Tarefa de reflexão orientada',
        observation: 'Atividade concluída.',
        state: MeasureState.FULFILLED,
        date: daysAgo(8),
        dueDate: daysAgo(3),
        dateOfFulfillment: daysAgo(2),
        registeredByEmail: 'coordenador.demo@caderneta.test',
        audits: [
          {
            id: ids.measureAudits.fulfilledCreated,
            previousState: null,
            newState: MeasureState.PENDING,
            changedAt: daysAgo(8),
            reason: null,
          },
          {
            id: ids.measureAudits.fulfilledCompleted,
            previousState: MeasureState.PENDING,
            newState: MeasureState.FULFILLED,
            changedAt: daysAgo(2),
            reason: 'Cumprida pelo aluno.',
          },
        ],
      },
    ];

    for (const measureDataItem of measureData) {
      const { processNumber, registeredByEmail, audits, ...measureFields } =
        measureDataItem;
      const student = await prisma.student.findUniqueOrThrow({
        where: { processNumber },
        select: { id: true },
      });
      const registeredBy = userIds.get(registeredByEmail);

      if (!registeredBy) {
        throw new Error(
          `Utilizador de demonstração não encontrado: ${registeredByEmail}`,
        );
      }

      const measure = await prisma.measure.upsert({
        where: { id: measureFields.id },
        update: {
          ...measureFields,
          studentId: student.id,
          registeredBy,
        },
        create: {
          ...measureFields,
          studentId: student.id,
          registeredBy,
        },
      });

      for (const audit of audits) {
        await prisma.measureAudit.upsert({
          where: { id: audit.id },
          update: {
            measureId: measure.id,
            actorId: registeredBy,
            previousState: audit.previousState,
            newState: audit.newState,
            changedAt: audit.changedAt,
            reason: audit.reason,
          },
          create: {
            ...audit,
            measureId: measure.id,
            actorId: registeredBy,
          },
        });
      }
    }

    const meetingData = [
      {
        id: ids.meetings.completed,
        date: daysAgo(2),
        status: MeetingStatus.COMPLETED,
        parentPhone: parents[2].phone,
        registeredByEmail: 'coordenador.demo@caderneta.test',
        summary:
          'A coordenação e a encarregada analisaram a evolução do aluno e acordaram manter o acompanhamento pedagógico.',
      },
      {
        id: ids.meetings.scheduled,
        date: daysFromNow(3),
        status: MeetingStatus.SCHEDULED,
        parentPhone: parents[1].phone,
        registeredByEmail: 'coordenador.demo@caderneta.test',
        summary:
          'Reunião para rever a tarefa de reflexão, ouvir o aluno e definir os próximos passos com a família.',
      },
    ];

    for (const meetingDataItem of meetingData) {
      const { parentPhone, registeredByEmail, ...meetingFields } =
        meetingDataItem;
      const parent = await prisma.parent.findUniqueOrThrow({
        where: { phone: parentPhone },
        select: { id: true },
      });
      const registeredBy = userIds.get(registeredByEmail);

      if (!registeredBy) {
        throw new Error(
          `Utilizador de demonstração não encontrado: ${registeredByEmail}`,
        );
      }

      await prisma.meeting.upsert({
        where: { id: meetingFields.id },
        update: {
          ...meetingFields,
          parentId: parent.id,
          registeredBy,
        },
        create: {
          ...meetingFields,
          parentId: parent.id,
          registeredBy,
        },
      });
    }

    console.log('Seed de demonstração concluído.');
    console.log('Contas de demonstração (palavra-passe: demo12345):');
    for (const user of demoUsers) {
      console.log(`  ${user.userType}: ${user.email}`);
    }
    console.log(
      'Registos criados/atualizados: cursos, classes, turnos, turmas,',
    );
    console.log(
      'alunos, encarregados, ocorrências, testemunhas, medidas e reuniões.',
    );
    console.log(
      'As testemunhas são semeadas separadamente da associação de alunos.',
    );
    console.log(
      'Incluídas medidas pendentes/atrasadas, cumpridas e respetivo histórico.',
    );
    console.log(
      'Incluídas reuniões realizadas e agendadas com resumo das decisões.',
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Falha ao criar os dados de demonstração:', error);
  process.exitCode = 1;
});
