import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { UserType } from '../../../generated/prisma/enums.js';
import { AuthTokenPayload } from './auth-token-payload.js';
import { ROLES_KEY } from '../decorators/roles.decorator.js';

type AuthenticatedRequest = Request & { user?: AuthTokenPayload };

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserType[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.user) {
      throw new UnauthorizedException();
    }

    if (!requiredRoles.includes(request.user.userType)) {
      throw new ForbiddenException(
        'O perfil não tem permissão para esta ação.',
      );
    }

    return true;
  }
}
