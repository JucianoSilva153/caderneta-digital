import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );

  // Só na imagem Docker: a API serve o site compilado e está atrás de um proxy,
  // que indica o endereço de quem faz o pedido.
  if (process.env.STATIC_DIR) {
    app.set('trust proxy', 1);
    app.useStaticAssets(process.env.STATIC_DIR);
  }

  const porta = Number(process.env.PORT ?? 3000);
  await app.listen(porta);
  console.log(`API da Caderneta Digital: http://localhost:${porta}/api`);
}

await bootstrap();
