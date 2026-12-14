import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Login e encarregado (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = modulo.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();
    prisma = modulo.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('aceita um encarregado sem e-mail', async () => {
    const phone = `9${Date.now()}`.slice(0, 12);
    const encarregado = await prisma.parent.create({
      data: { name: 'Encarregado sem e-mail', phone },
    });

    expect(encarregado.email).toBeNull();
    await prisma.parent.delete({ where: { id: encarregado.id } });
  });

  it('trava a 11.ª tentativa de login no mesmo minuto', async () => {
    const tentar = () =>
      request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'ninguem@caderneta.test', password: 'palavra-errada' });

    for (let i = 0; i < 10; i++) expect((await tentar()).status).toBe(401);

    const travada = await tentar();
    expect(travada.status).toBe(429);
    expect(travada.body.message).toContain('Aguarde um minuto');
  });
});
