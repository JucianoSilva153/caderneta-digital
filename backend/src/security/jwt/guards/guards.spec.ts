import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { UserType } from '../../../../generated/prisma/enums.js';
import { AuthTokenPayload } from './auth-token-payload.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { PROFILES_KEY } from '../decorators/profiles.decorator.js';

const makeContext = (
  request: object,
  handlerMeta: Record<string, unknown> = {},
  classMeta: Record<string, unknown> = {},
): ExecutionContext => {
  const handler = {
    ...handlerMeta,
  };
  const clazz = {
    ...classMeta,
  };
  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
    getHandler: () => handler,
    getClass: () => clazz,
  } as unknown as ExecutionContext;
};

describe('security authorization guards', () => {
  let jwtService: { verifyAsync: ReturnType<typeof vi.fn> };
  let reflector: { getAllAndOverride: ReturnType<typeof vi.fn> };

  let prisma: { user: { findUnique: ReturnType<typeof vi.fn> } };

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          email: 'user@example.com',
          userType: UserType.ADMIN,
          active: true,
        }),
      },
    };
    jwtService = { verifyAsync: vi.fn() };
    reflector = { getAllAndOverride: vi.fn() };
  });

  describe('JwtAuthGuard', () => {
    it('rejects requests without a bearer token', async () => {
      const guard = new JwtAuthGuard(
        jwtService as unknown as JwtService,
        reflector as unknown as Reflector,
        prisma as unknown as PrismaService,
      );

      await expect(
        guard.canActivate(makeContext({ headers: {} })),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('allows public routes without token', async () => {
      reflector.getAllAndOverride.mockReturnValue(true);
      const guard = new JwtAuthGuard(
        jwtService as unknown as JwtService,
        reflector as unknown as Reflector,
        prisma as unknown as PrismaService,
      );

      const result = await guard.canActivate(
        makeContext({ headers: {} }, { [IS_PUBLIC_KEY]: true }),
      );

      expect(result).toBe(true);
      expect(jwtService.verifyAsync).not.toHaveBeenCalled();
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
      jwtService.verifyAsync.mockResolvedValue(payload);
      const guard = new JwtAuthGuard(
        jwtService as unknown as JwtService,
        reflector as unknown as Reflector,
        prisma as unknown as PrismaService,
      );

      await expect(guard.canActivate(makeContext(request))).resolves.toBe(true);
      expect(request).toHaveProperty('user', payload);
    });

    describe('estado atual da conta (RN-07)', () => {
      const request = () => ({
        headers: { authorization: 'Bearer valid-token' },
      });

      beforeEach(() => {
        jwtService.verifyAsync.mockResolvedValue({
          sub: 'user-id',
          id: 'user-id',
          email: 'user@example.com',
          userType: UserType.ADMIN,
          exp: Math.floor(Date.now() / 1000) + 60,
        });
      });

      it.each([
        ['desativada', { email: 'a@b.ao', userType: 'ADMIN', active: false }],
        ['inexistente', null],
      ])('rejects a valid token of an account %s', async (_, account) => {
        prisma.user.findUnique.mockResolvedValue(account);
        const guard = new JwtAuthGuard(
          jwtService as unknown as JwtService,
          reflector as unknown as Reflector,
          prisma as unknown as PrismaService,
        );
        const req = request();

        await expect(
          guard.canActivate(makeContext(req)),
        ).rejects.toBeInstanceOf(UnauthorizedException);
        expect(req).not.toHaveProperty('user');
      });

      it('uses the current profile instead of the one in the token', async () => {
        prisma.user.findUnique.mockResolvedValue({
          email: 'user@example.com',
          userType: UserType.EMPLOYEE,
          active: true,
        });
        const guard = new JwtAuthGuard(
          jwtService as unknown as JwtService,
          reflector as unknown as Reflector,
          prisma as unknown as PrismaService,
        );
        const req = request();

        await guard.canActivate(makeContext(req));

        expect(req).toHaveProperty('user.userType', UserType.EMPLOYEE);
      });
    });

    it('rejects expired token', async () => {
      const request = { headers: { authorization: 'Bearer expired-token' } };
      const payload: AuthTokenPayload = {
        sub: 'user-id',
        id: 'user-id',
        email: 'user@example.com',
        userType: UserType.ADMIN,
        exp: Math.floor(Date.now() / 1000) - 60,
      };
      jwtService.verifyAsync.mockResolvedValue(payload);
      const guard = new JwtAuthGuard(
        jwtService as unknown as JwtService,
        reflector as unknown as Reflector,
        prisma as unknown as PrismaService,
      );

      await expect(
        guard.canActivate(makeContext(request)),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('rejects invalid token', async () => {
      const request = { headers: { authorization: 'Bearer invalid-token' } };
      jwtService.verifyAsync.mockRejectedValue(new Error('Invalid token'));
      const guard = new JwtAuthGuard(
        jwtService as unknown as JwtService,
        reflector as unknown as Reflector,
        prisma as unknown as PrismaService,
      );

      await expect(
        guard.canActivate(makeContext(request)),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('RolesGuard', () => {
    it('allows access when no perfis are required', () => {
      reflector.getAllAndOverride.mockReturnValue(undefined);
      const guard = new RolesGuard(reflector as unknown as Reflector);

      const result = guard.canActivate(
        makeContext({ user: { userType: UserType.EMPLOYEE } }),
      );

      expect(result).toBe(true);
    });

    it('rejects a user without a required perfil', () => {
      reflector.getAllAndOverride.mockReturnValue([UserType.ADMIN]);
      const guard = new RolesGuard(reflector as unknown as Reflector);

      expect(() =>
        guard.canActivate(
          makeContext(
            {
              user: {
                sub: 'user-id',
                id: 'user-id',
                email: 'user@example.com',
                userType: UserType.EMPLOYEE,
                exp: Math.floor(Date.now() / 1000) + 60,
              },
            },
            { [PROFILES_KEY]: [UserType.ADMIN] },
          ),
        ),
      ).toThrow(ForbiddenException);
    });

    it('allows ADMIN on ADMIN-only route', () => {
      reflector.getAllAndOverride.mockReturnValue([UserType.ADMIN]);
      const guard = new RolesGuard(reflector as unknown as Reflector);

      const result = guard.canActivate(
        makeContext(
          {
            user: {
              sub: 'user-id',
              id: 'user-id',
              email: 'admin@example.com',
              userType: UserType.ADMIN,
              exp: Math.floor(Date.now() / 1000) + 60,
            },
          },
          { [PROFILES_KEY]: [UserType.ADMIN] },
        ),
      );

      expect(result).toBe(true);
    });

    it('allows ADMIN on ADMIN+COORDINATOR route', () => {
      reflector.getAllAndOverride.mockReturnValue([
        UserType.ADMIN,
        UserType.COORDINATOR,
      ]);
      const guard = new RolesGuard(reflector as unknown as Reflector);

      const result = guard.canActivate(
        makeContext(
          {
            user: {
              sub: 'user-id',
              id: 'user-id',
              email: 'admin@example.com',
              userType: UserType.ADMIN,
              exp: Math.floor(Date.now() / 1000) + 60,
            },
          },
          { [PROFILES_KEY]: [UserType.ADMIN, UserType.COORDINATOR] },
        ),
      );

      expect(result).toBe(true);
    });

    it('allows COORDINATOR on ADMIN+COORDINATOR route', () => {
      reflector.getAllAndOverride.mockReturnValue([
        UserType.ADMIN,
        UserType.COORDINATOR,
      ]);
      const guard = new RolesGuard(reflector as unknown as Reflector);

      const result = guard.canActivate(
        makeContext(
          {
            user: {
              sub: 'user-id',
              id: 'user-id',
              email: 'coord@example.com',
              userType: UserType.COORDINATOR,
              exp: Math.floor(Date.now() / 1000) + 60,
            },
          },
          { [PROFILES_KEY]: [UserType.ADMIN, UserType.COORDINATOR] },
        ),
      );

      expect(result).toBe(true);
    });

    it('rejects EMPLOYEE on ADMIN+COORDINATOR route', () => {
      reflector.getAllAndOverride.mockReturnValue([
        UserType.ADMIN,
        UserType.COORDINATOR,
      ]);
      const guard = new RolesGuard(reflector as unknown as Reflector);

      expect(() =>
        guard.canActivate(
          makeContext(
            {
              user: {
                sub: 'user-id',
                id: 'user-id',
                email: 'employee@example.com',
                userType: UserType.EMPLOYEE,
                exp: Math.floor(Date.now() / 1000) + 60,
              },
            },
            { [PROFILES_KEY]: [UserType.ADMIN, UserType.COORDINATOR] },
          ),
        ),
      ).toThrow(ForbiddenException);
    });

    it('throws UnauthorizedException when no user in request', () => {
      reflector.getAllAndOverride.mockReturnValue([UserType.ADMIN]);
      const guard = new RolesGuard(reflector as unknown as Reflector);

      expect(() =>
        guard.canActivate(
          makeContext({}, { [PROFILES_KEY]: [UserType.ADMIN] }),
        ),
      ).toThrow(UnauthorizedException);
    });
  });
});
