import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { UserType } from '../../../../generated/prisma/enums.js';
import type { AuthTokenPayload } from './auth-token-payload.js';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';

type AuthenticatedRequest = Request & { user?: AuthTokenPayload };

/**
 * Guard que valida o JWT em todas as rotas protegidas.
 * A conta é relida em cada pedido: desativá-la termina a sessão (RN-07) e uma
 * mudança de perfil tem efeito imediato, sem esperar que o token expire.
 * Rotas marcadas com @Public() são ignoradas.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Verifica se a rota é pública
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const match =
      typeof authorization === 'string'
        ? /^Bearer\s+(\S+)$/i.exec(authorization)
        : null;

    if (!match) {
      throw new UnauthorizedException('É necessário fornecer um token Bearer.');
    }

    let payload: AuthTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<AuthTokenPayload>(match[1]);
    } catch {
      throw new UnauthorizedException('Token inválido ou expirado.');
    }

    if (
      typeof payload.sub !== 'string' ||
      payload.sub.length === 0 ||
      payload.id !== payload.sub ||
      typeof payload.email !== 'string' ||
      payload.email.length === 0 ||
      typeof payload.exp !== 'number' ||
      payload.exp <= Math.floor(Date.now() / 1000) ||
      !Object.values(UserType).includes(payload.userType)
    ) {
      throw new UnauthorizedException(
        'O token não contém uma identidade válida.',
      );
    }

    const account = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { email: true, userType: true, active: true },
    });

    if (!account?.active) {
      throw new UnauthorizedException('A conta não existe ou está desativada.');
    }

    request.user = {
      ...payload,
      email: account.email,
      userType: account.userType,
    };
    return true;
  }
}
