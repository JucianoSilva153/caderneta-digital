import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthRequestDto } from './dto/auth-request.dto.js';
import { AuthService } from './auth.service.js';
import type { AuthTokenPayload } from '../security/jwt/guards/auth-token-payload.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { LoginThrottlerGuard } from '../security/throttler/login-throttler.guard.js';
import { Public } from '../security/jwt/decorators/public.decorator.js';

type AuthenticatedRequest = Request & { user: AuthTokenPayload };

/**
 * Login é público; perfil requer autenticação (guard global).
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Public()
  @UseGuards(LoginThrottlerGuard)
  async login(@Body() authRequest: AuthRequestDto): Promise<AuthResponseDto> {
    return this.authService.login(authRequest);
  }

  @Get('profile')
  async profile(@Req() request: AuthenticatedRequest) {
    const user = await this.authService.getUserById(request.user.sub);
    if (!user) {
      throw new UnauthorizedException('Token inválido ou expirado.');
    }
    return user;
  }
}
