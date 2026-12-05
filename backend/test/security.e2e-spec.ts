import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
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
  let prisma: PrismaService;
  let adminToken: string;
  let coordinatorToken: string;
  let employeeToken: string;

  const createToken = (user: {
    id: string;
    email: string;
    userType: UserType;
  }) => {
    const payload = {
      sub: user.id,
      id: user.id,
      email: user.email,
      userType: user.userType,
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
    return jwtService.sign(payload);
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableCors();
    app.setGlobalPrefix('api');
    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);
    prisma = moduleFixture.get<PrismaService>(PrismaService);

    // Criar utilizadores de teste ou usar existentes
    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@test.com' },
      update: {},
      create: {
        name: 'Admin Test',
        email: 'admin@test.com',
        passwordHash: 'hashed',
        userType: UserType.ADMIN,
      },
    });

    const coordinatorUser = await prisma.user.upsert({
      where: { email: 'coordinator@test.com' },
      update: {},
      create: {
        name: 'Coordinator Test',
        email: 'coordinator@test.com',
        passwordHash: 'hashed',
        userType: UserType.COORDINATOR,
      },
    });

    const employeeUser = await prisma.user.upsert({
      where: { email: 'employee@test.com' },
      update: {},
      create: {
        name: 'Employee Test',
        email: 'employee@test.com',
        passwordHash: 'hashed',
        userType: UserType.EMPLOYEE,
      },
    });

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
    await app.close();
  });

  beforeEach(() => {
    // Limpar mocks se necessário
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
      const expiredToken = jwtService.sign({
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

    it('deve permitir rota pública (login) sem token', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'naoexiste@test.com', password: 'senha123' });

      // Login falha por credenciais, mas não por falta de token
      expect(res.status).not.toBe(401);
    });
  });

  describe('Autorização por Perfis', () => {
    it('ADMIN deve aceder a rota só de ADMIN (POST /users)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Novo Utilizador',
          email: 'novo@test.com',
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
          email: 'novo2@test.com',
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
          email: 'novo3@test.com',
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
      expect(res.body.email).toBe('admin@test.com');
      expect(res.body.userType).toBe(UserType.ADMIN);
    });

    it('deve retornar 401 sem token', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/auth/profile')
        .expect(401);
    });
  });
});
