import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { UserType } from '../../../../generated/prisma/enums.js';
import type { AuthTokenPayload } from './auth-token-payload.js';
import { PROFILES_KEY } from '../decorators/profiles.decorator.js';

type AuthenticatedRequest = Request & { user?: AuthTokenPayload };

/**
 * Guard que verifica se o perfil do utilizador autenticado está entre os perfis permitidos.
 * Usa o decorador @Profile(...) para ler os perfis exigidos.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredProfiles = this.reflector.getAllAndOverride<UserType[]>(
      PROFILES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Se não houver restrição de perfil, permite o acesso
    if (!requiredProfiles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.user) {
      throw new UnauthorizedException();
    }

    // Verifica se o perfil do utilizador está na lista de perfis permitidos
    if (!requiredProfiles.includes(request.user.userType)) {
      throw new ForbiddenException(
        'O perfil não tem permissão para esta ação.',
      );
    }

    return true;
  }
}
