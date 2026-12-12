import { Controller, Get } from '@nestjs/common';
import { Public } from './security/jwt/decorators/public.decorator.js';

@Controller()
export class AppController {
  @Get('health')
  @Public()
  health() {
    return {
      status: 'ok',
      servico: 'caderneta-digital-api',
      versao: '0.1.0',
      sprint: 1,
    };
  }
}
