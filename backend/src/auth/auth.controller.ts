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
import { JwtAuthGuard } from '../security/jwt/guards/jwt-auth.guard.js';
import type { AuthTokenPayload } from '../security/jwt/guards/auth-token-payload.js';

type AuthenticatedRequest = Request & { user: AuthTokenPayload };

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() authRequest: AuthRequestDto) {
    return this.authService.login(authRequest);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async profile(@Req() request: AuthenticatedRequest) {
    const user = await this.authService.getUserById(request.user.sub);
    if (!user) {
      throw new UnauthorizedException('Token inválido ou expirado.');
    }
    return user;
  }
}
