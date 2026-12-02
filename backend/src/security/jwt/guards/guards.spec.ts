import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import { UserType } from '../../../../generated/prisma/enums.js';
import { AuthTokenPayload } from './auth-token-payload.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';

const makeContext = (request: object): ExecutionContext =>
  ({
    switchToHttp: () => ({
      getRequest: () => request,
    }),
    getHandler: () => undefined,
    getClass: () => undefined,
  }) as unknown as ExecutionContext;

describe('security authorization guards', () => {
  it('rejects requests without a bearer token', async () => {
    const guard = new JwtAuthGuard({
      verifyAsync: vi.fn(),
    } as unknown as JwtService);

    await expect(
      guard.canActivate(makeContext({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('attaches a verified token identity to the request', async () => {
    const request = { headers: { authorization: 'Bearer valid-token' } };
    const payload: AuthTokenPayload = {
      sub: 'user-id',
      id: 'user-id',
      email: 'user@example.com',
      userType: UserType.ADMIN,
      exp: Math.floor(Date.now() / 1000) + 60,
    };
    const jwtService = { verifyAsync: vi.fn().mockResolvedValue(payload) };
    const guard = new JwtAuthGuard(jwtService as unknown as JwtService);

    await expect(guard.canActivate(makeContext(request))).resolves.toBe(true);
    expect(request).toHaveProperty('user', payload);
  });

  it('rejects a user without a required role', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([UserType.ADMIN]),
    };
    const guard = new RolesGuard(reflector as unknown as Reflector);

    expect(() =>
      guard.canActivate(
        makeContext({
          user: {
            sub: 'user-id',
            id: 'user-id',
            email: 'user@example.com',
            userType: UserType.EMPLOYEE,
            exp: Math.floor(Date.now() / 1000) + 60,
          },
        }),
      ),
    ).toThrow(ForbiddenException);
  });
});
