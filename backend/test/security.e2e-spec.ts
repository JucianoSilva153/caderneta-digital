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
 * Testes e2e de segurança: autenticação JWT e autorização por perfis.
 * Verifica os códigos HTTP 401 (não autenticado) e 403 (não autorizado).
 */

describe('Security E2E (JWT + Perfis)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let jwtSecret: string;
  let prisma: PrismaService;
  let adminToken: string;
  let coordinatorToken: string;
  let employeeToken: string;

  const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const adminEmail = `admin-${runId}@test.com`;
  const coordinatorEmail = `coordinator-${runId}@test.com`;
  const employeeEmail = `employee-${runId}@test.com`;
  const createdNewUserEmail = `novo-${runId}@test.com`;
  const createdEmails: string[] = [];

  const createToken = (user: {
    id: string;
    email: string;
    userType: UserType;
  }) => {
    return jwtService.sign({
      sub: user.id,
      id: user.id,
      email: user.email,
      userType: user.userType,
    });
  };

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
    jwtSecret = moduleFixture
      .get<ConfigService>(ConfigService)
      .getOrThrow<string>('JWT_SECRET');
    prisma = moduleFixture.get<PrismaService>(PrismaService);

    const adminUser = await prisma.user.create({
      data: {
        name: 'Admin Test',
        email: adminEmail,
        passwordHash: 'hashed',
        userType: UserType.ADMIN,
      },
    });
    createdEmails.push(adminEmail);

    const coordinatorUser = await prisma.user.create({
      data: {
        name: 'Coordinator Test',
        email: coordinatorEmail,
        passwordHash: 'hashed',
        userType: UserType.COORDINATOR,
      },
    });
    createdEmails.push(coordinatorEmail);

    const employeeUser = await prisma.user.create({
      data: {
        name: 'Employee Test',
        email: employeeEmail,
        passwordHash: 'hashed',
        userType: UserType.EMPLOYEE,
      },
    });
    createdEmails.push(employeeEmail);

    adminToken = createToken({
      id: adminUser.id,
      email: adminUser.email,
      userType: UserType.ADMIN,
    });
    coordinatorToken = createToken({
      id: coordinatorUser.id,
      email: coordinatorUser.email,
      userType: UserType.COORDINATOR,
    });
    employeeToken = createToken({
      id: employeeUser.id,
      email: employeeUser.email,
      userType: UserType.EMPLOYEE,
    });
  });

  afterAll(async () => {
    if (createdEmails.length > 0) {
      await prisma.user.deleteMany({
        where: { email: { in: createdEmails } },
      });
    }
    await app.close();
  });

  describe('Autenticação JWT', () => {
    it('deve retornar 401 em rota protegida sem token', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users')
        .expect(401);

      expect(res.body.message).toContain('Bearer');
    });

    it('deve retornar 401 com token inválido', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users')
        .set('Authorization', 'Bearer token-invalido')
        .expect(401);

      expect(res.body.message).toContain('inválido');
    });

    it('deve retornar 401 com token expirado', async () => {
      const expiredToken = new JwtService({ secret: jwtSecret }).sign({
        sub: 'expired',
        id: 'expired',
        email: 'expired@test.com',
        userType: UserType.ADMIN,
        exp: Math.floor(Date.now() / 1000) - 3600,
      });

      const res = await request(app.getHttpServer())
        .get('/api/users')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);

      expect(res.body.message).toContain('expirado');
    });

    it('deve permitir chegar ao login sem token', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({});

      // A rota é pública: falha na validação (400), não no guard (401).
      expect(res.status).toBe(400);
    });
  });

  describe('Autorização por Perfis', () => {
    it('ADMIN deve aceder a rota só de ADMIN (POST /users)', async () => {
      createdEmails.push(createdNewUserEmail);

      const res = await request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Novo Utilizador',
          email: createdNewUserEmail,
          password: 'senha123456',
          userType: UserType.EMPLOYEE,
        });

      expect(res.status).toBe(201);
    });

    it('COORDINATOR deve ser bloqueado em rota só de ADMIN (403)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({
          name: 'Novo Utilizador',
          email: `novo2-${runId}@test.com`,
          password: 'senha123456',
          userType: UserType.EMPLOYEE,
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('permissão');
    });

    it('EMPLOYEE deve ser bloqueado em rota só de ADMIN (403)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          name: 'Novo Utilizador',
          email: `novo3-${runId}@test.com`,
          password: 'senha123456',
          userType: UserType.EMPLOYEE,
        });

      expect(res.status).toBe(403);
    });

    it('ADMIN deve aceder a rota ADMIN+COORDINATOR (GET /users)', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('COORDINATOR deve aceder a rota ADMIN+COORDINATOR (GET /users)', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users')
        .set('Authorization', `Bearer ${coordinatorToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('EMPLOYEE deve ser bloqueado em rota ADMIN+COORDINATOR (403)', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('permissão');
    });
  });

  describe('Perfil do utilizador autenticado', () => {
    it('deve retornar perfil do utilizador autenticado', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.email).toBe(adminEmail);
      expect(res.body.userType).toBe(UserType.ADMIN);
    });

    it('deve retornar 401 sem token', async () => {
      await request(app.getHttpServer()).get('/api/auth/profile').expect(401);
    });
  });
});
