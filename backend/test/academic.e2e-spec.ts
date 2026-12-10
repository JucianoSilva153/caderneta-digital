import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AppModule } from '../src/app.module.js';
import { UserType } from '../generated/prisma/enums.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

/**
 * Testes e2e do Módulo 2 (turmas e alunos) e do Módulo 3 (ocorrências).
 * Usam a base de dados de desenvolvimento e limpam tudo o que criam.
 */
describe('Academic & Incidents E2E', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let prisma: PrismaService;
  let coordinatorToken: string;
  let employeeToken: string;

  const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const emails: string[] = [];

  let shiftId = '';
  let courseId = '';
  let gradeId = '';
  let classId = '';
  let studentA = '';
  let studentB = '';
  let incidentId = '';

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableCors();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
    prisma = moduleFixture.get<PrismaService>(PrismaService);
    moduleFixture
      .get<ConfigService>(ConfigService)
      .getOrThrow<string>('JWT_SECRET');

    const coordinator = await prisma.user.create({
      data: {
        name: 'Coordenador E2E',
        email: `coord-${runId}@test.com`,
        passwordHash: 'hashed',
        userType: UserType.COORDINATOR,
      },
    });
    emails.push(coordinator.email);

    const employee = await prisma.user.create({
      data: {
        name: 'Funcionário E2E',
        email: `employee-${runId}@test.com`,
        passwordHash: 'hashed',
        userType: UserType.EMPLOYEE,
      },
    });
    emails.push(employee.email);

    coordinatorToken = jwtService.sign({
      sub: coordinator.id,
      id: coordinator.id,
      email: coordinator.email,
      userType: coordinator.userType,
    });
    employeeToken = jwtService.sign({
      sub: employee.id,
      id: employee.id,
      email: employee.email,
      userType: employee.userType,
    });
  });

  afterAll(async () => {
    if (incidentId) {
      await prisma.witness.deleteMany({ where: { incidentId } });
      await prisma.measure.deleteMany({ where: { incidentId } });
      await prisma.incidentStudent.deleteMany({ where: { incidentId } });
      await prisma.incident.deleteMany({ where: { id: incidentId } });
    }
    if (classId) {
      await prisma.student.deleteMany({ where: { classId } });
    }
    if (classId) await prisma.class.deleteMany({ where: { id: classId } });
    if (gradeId) await prisma.grade.deleteMany({ where: { id: gradeId } });
    if (courseId) await prisma.course.deleteMany({ where: { id: courseId } });
    if (shiftId) await prisma.shift.deleteMany({ where: { id: shiftId } });
    if (emails.length) {
      await prisma.user.deleteMany({ where: { email: { in: emails } } });
    }
    await app.close();
  });

  it('exige autenticação nas rotas novas', async () => {
    await request(app.getHttpServer()).get('/api/classes').expect(401);
    await request(app.getHttpServer()).get('/api/incidents').expect(401);
  });

  it('cria a estrutura escolar com um coordenador', async () => {
    const turno = await request(app.getHttpServer())
      .post('/api/shifts')
      .set(auth(coordinatorToken))
      .send({ name: `Manhã ${runId}` })
      .expect(201);
    shiftId = turno.body.id;

    const curso = await request(app.getHttpServer())
      .post('/api/courses')
      .set(auth(coordinatorToken))
      .send({ name: `Informática ${runId}` })
      .expect(201);
    courseId = curso.body.id;

    const classe = await request(app.getHttpServer())
      .post('/api/grades')
      .set(auth(coordinatorToken))
      .send({ name: '10.ª', courseId })
      .expect(201);
    gradeId = classe.body.id;

    const turma = await request(app.getHttpServer())
      .post('/api/classes')
      .set(auth(coordinatorToken))
      .send({
        name: `10.ª I1 ${runId}`,
        academicYear: '2026/2027',
        gradeId,
        shiftId,
      })
      .expect(201);
    classId = turma.body.id;

    expect(turma.body.grade.course.name).toContain('Informática');
  });

  it('recusa escrita a um funcionário (403)', async () => {
    await request(app.getHttpServer())
      .post('/api/shifts')
      .set(auth(employeeToken))
      .send({ name: `Turno proibido ${runId}` })
      .expect(403);
  });

  it('regista alunos e recusa o processo duplicado', async () => {
    const primeiro = await request(app.getHttpServer())
      .post('/api/students')
      .set(auth(coordinatorToken))
      .send({
        name: 'Ana Costa',
        processNumber: `P${runId.slice(-6)}1`,
        birthYear: '2009',
        classId,
      })
      .expect(201);
    studentA = primeiro.body.id;

    const segundo = await request(app.getHttpServer())
      .post('/api/students')
      .set(auth(coordinatorToken))
      .send({
        name: 'Bruno Neto',
        processNumber: `P${runId.slice(-6)}2`,
        birthYear: '2010',
        classId,
      })
      .expect(201);
    studentB = segundo.body.id;

    const duplicado = await request(app.getHttpServer())
      .post('/api/students')
      .set(auth(coordinatorToken))
      .send({
        name: 'Outro aluno',
        processNumber: `P${runId.slice(-6)}1`,
        birthYear: '2011',
        classId,
      })
      .expect(409);

    expect(duplicado.body.message).toContain('Já existe');
  });

  it('pesquisa alunos por nome e por processo', async () => {
    const porNome = await request(app.getHttpServer())
      .get('/api/students')
      .query({ search: 'ana' })
      .set(auth(employeeToken))
      .expect(200);

    expect(porNome.body.some((a: { id: string }) => a.id === studentA)).toBe(
      true,
    );

    const porProcesso = await request(app.getHttpServer())
      .get('/api/students')
      .query({ search: `P${runId.slice(-6)}2` })
      .set(auth(employeeToken))
      .expect(200);

    expect(porProcesso.body).toHaveLength(1);
    expect(porProcesso.body[0].id).toBe(studentB);
  });

  it('impede eliminar uma turma com alunos', async () => {
    const resposta = await request(app.getHttpServer())
      .delete(`/api/classes/${classId}`)
      .set(auth(coordinatorToken))
      .expect(409);

    expect(resposta.body.message).toContain('registos associados');
  });

  it('regista uma ocorrência com dois alunos e uma testemunha', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/api/incidents')
      .set(auth(employeeToken))
      .send({
        description: 'Discussão no intervalo com troca de empurrões.',
        local: 'Pátio',
        severity: 'HIGH',
        date: '2026-12-09',
        students: [
          { studentId: studentA, role: 'SUSPECT' },
          { studentId: studentB, role: 'VICTIM' },
        ],
        witnesses: [{ name: 'Professor Silva', bond: 'TEACHER' }],
      })
      .expect(201);

    incidentId = resposta.body.id;
    expect(resposta.body.incidentStudents).toHaveLength(2);
    expect(resposta.body.incidentStudents[0].classAtIncident.name).toContain(
      'I1',
    );
    expect(resposta.body.witnesses).toHaveLength(1);
    expect(resposta.body.registeredByUser.userType).toBeUndefined();
  });

  it('filtra ocorrências por turma e por aluno', async () => {
    const porTurma = await request(app.getHttpServer())
      .get('/api/incidents')
      .query({ classId })
      .set(auth(employeeToken))
      .expect(200);

    expect(porTurma.body.some((o: { id: string }) => o.id === incidentId)).toBe(
      true,
    );

    const porAluno = await request(app.getHttpServer())
      .get('/api/incidents')
      .query({ studentId: studentB })
      .set(auth(employeeToken))
      .expect(200);

    expect(porAluno.body).toHaveLength(1);
  });

  it('recusa ocorrência com aluno inexistente', async () => {
    await request(app.getHttpServer())
      .post('/api/incidents')
      .set(auth(employeeToken))
      .send({
        description: 'Registo com aluno que não existe no sistema.',
        local: 'Sala 3',
        severity: 'LOW',
        students: [
          {
            studentId: '99999999-9999-4999-8999-999999999999',
            role: 'SUSPECT',
          },
        ],
      })
      .expect(404);
  });

  it('anula a ocorrência e deixa de a listar', async () => {
    await request(app.getHttpServer())
      .patch(`/api/incidents/${incidentId}/cancel`)
      .set(auth(coordinatorToken))
      .send({ reason: 'Registo criado para teste e2e' })
      .expect(200);

    const lista = await request(app.getHttpServer())
      .get('/api/incidents')
      .query({ classId })
      .set(auth(coordinatorToken))
      .expect(200);

    expect(lista.body.some((o: { id: string }) => o.id === incidentId)).toBe(
      false,
    );
  });
});
