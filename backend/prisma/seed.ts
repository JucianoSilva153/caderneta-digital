import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, UserType } from '../generated/prisma/client.js';
import { PasswordService } from '../src/security/password/password.service.js';

async function main() {
  const url = process.env.DATABASE_URL;
  const email = process.env.SEED_MANAGER_EMAIL;
  const password = process.env.SEED_MANAGER_PASSWORD;

  if (!url || !email || !password) {
    throw new Error(
      'Faltam DATABASE_URL, SEED_MANAGER_EMAIL ou SEED_MANAGER_PASSWORD no .env (ver backend/.env.example)',
    );
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url }),
  });
  const passwordService = new PasswordService();

  try {
    const passwordHash = await passwordService.hash(password);

    const user = await prisma.user.upsert({
      where: { email },
      update: { userType: UserType.ADMIN, active: true },
      create: {
        email,
        name: 'Administrador',
        passwordHash,
        userType: UserType.ADMIN,
      },
    });

    console.log(`Seed ok: ${user.email} (${user.userType})`);

    // ── Estrutura escolar (Módulo 2) ────────────────────────────────────────
    // Dados fictícios (RNF-05). Os upsert tornam o seed repetível.

    const manha = await prisma.shift.upsert({
      where: { name: 'Manhã' },
      update: {},
      create: { name: 'Manhã' },
    });
    const tarde = await prisma.shift.upsert({
      where: { name: 'Tarde' },
      update: {},
      create: { name: 'Tarde' },
    });

    const informatica = await prisma.course.upsert({
      where: { name: 'Informática' },
      update: {},
      create: { name: 'Informática' },
    });
    const gestao = await prisma.course.upsert({
      where: { name: 'Gestão' },
      update: {},
      create: { name: 'Gestão' },
    });

    const decimaInformatica = await prisma.grade.upsert({
      where: {
        name_courseId: { name: '10.ª', courseId: informatica.id },
      },
      update: {},
      create: { name: '10.ª', courseId: informatica.id },
    });
    const decimaGestao = await prisma.grade.upsert({
      where: { name_courseId: { name: '10.ª', courseId: gestao.id } },
      update: {},
      create: { name: '10.ª', courseId: gestao.id },
    });

    const turmaInformatica = await prisma.class.upsert({
      where: {
        name_academicYear_gradeId_shiftId: {
          name: '10.ª I1',
          academicYear: '2026/2027',
          gradeId: decimaInformatica.id,
          shiftId: manha.id,
        },
      },
      update: {},
      create: {
        name: '10.ª I1',
        academicYear: '2026/2027',
        gradeId: decimaInformatica.id,
        shiftId: manha.id,
      },
    });
    const turmaGestao = await prisma.class.upsert({
      where: {
        name_academicYear_gradeId_shiftId: {
          name: '10.ª G1',
          academicYear: '2026/2027',
          gradeId: decimaGestao.id,
          shiftId: tarde.id,
        },
      },
      update: {},
      create: {
        name: '10.ª G1',
        academicYear: '2026/2027',
        gradeId: decimaGestao.id,
        shiftId: tarde.id,
      },
    });

    const alunos = [
      {
        processNumber: '2026/001',
        name: 'Ana Costa',
        birthYear: '2009',
        classId: turmaInformatica.id,
      },
      {
        processNumber: '2026/002',
        name: 'Bruno Neto',
        birthYear: '2009',
        classId: turmaInformatica.id,
      },
      {
        processNumber: '2026/003',
        name: 'Carla Domingos',
        birthYear: '2010',
        classId: turmaInformatica.id,
      },
      {
        processNumber: '2026/004',
        name: 'Diogo Manuel',
        birthYear: '2009',
        classId: turmaGestao.id,
      },
      {
        processNumber: '2026/005',
        name: 'Eva Ramos',
        birthYear: '2010',
        classId: turmaGestao.id,
      },
    ];

    for (const aluno of alunos) {
      await prisma.student.upsert({
        where: { processNumber: aluno.processNumber },
        update: { name: aluno.name, classId: aluno.classId },
        create: aluno,
      });
    }

    console.log(
      `Seed ok: 2 turnos, 2 cursos, 2 classes, 2 turmas e ${alunos.length} alunos`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
