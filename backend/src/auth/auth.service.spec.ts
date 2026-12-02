import { UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { UserType } from '../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PasswordService } from '../security/password/password.service.js';
import { AuthService } from './auth.service.js';
import { AuthRequestDto } from './dto/auth-request.dto.js';

const activeUser = {
  id: 'user-id',
  name: 'João Silva',
  email: 'joao@example.com',
  passwordHash: 'argon-hash',
  userType: UserType.ADMIN,
  active: true,
};

const invalidCredentialsMessage =
  'Credenciais inválidas. Por favor, verifique o email e a palavra-passe.';

describe('AuthService', () => {
  const prisma = {
    user: {
      findUnique: vi.fn(),
    },
  };
  const passwordService = {
    verify: vi.fn(),
  };
  const jwtService = {
    signAsync: vi.fn(),
  };

  let service: AuthService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AuthService(
      prisma as unknown as PrismaService,
      passwordService as unknown as PasswordService,
      jwtService as never,
    );
  });

  it('emite JWT e dados públicos para credenciais válidas', async () => {
    prisma.user.findUnique.mockResolvedValue(activeUser);
    passwordService.verify.mockResolvedValue(true);
    jwtService.signAsync.mockResolvedValue('signed-jwt');

    const result = await service.login({
      email: 'JOAO@example.com',
      password: 'valid-password',
    } as AuthRequestDto);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'joao@example.com' },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        userType: true,
        active: true,
      },
    });
    expect(passwordService.verify).toHaveBeenCalledWith(
      'valid-password',
      'argon-hash',
    );
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: 'user-id',
      id: 'user-id',
      email: 'joao@example.com',
      userType: UserType.ADMIN,
    });
    expect(result).toEqual({
      accessToken: 'signed-jwt',
      user: {
        id: 'user-id',
        name: 'João Silva',
        email: 'joao@example.com',
        userType: UserType.ADMIN,
        active: true,
      },
    });
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('rejeita palavra-passe incorreta com resposta genérica 401', async () => {
    prisma.user.findUnique.mockResolvedValue(activeUser);
    passwordService.verify.mockResolvedValue(false);

    const error = await service
      .login({ email: activeUser.email, password: 'wrong-password' })
      .catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect((error as UnauthorizedException).getStatus()).toBe(401);
    expect((error as UnauthorizedException).getResponse()).toMatchObject({
      message: invalidCredentialsMessage,
    });
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('rejeita e-mail inexistente com a mesma resposta genérica 401', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    const error = await service
      .login({ email: 'unknown@example.com', password: 'valid-password' })
      .catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect((error as UnauthorizedException).getStatus()).toBe(401);
    expect((error as UnauthorizedException).getResponse()).toMatchObject({
      message: invalidCredentialsMessage,
    });
    expect(passwordService.verify).not.toHaveBeenCalled();
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('rejeita conta desativada mesmo com palavra-passe válida', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...activeUser, active: false });
    passwordService.verify.mockResolvedValue(true);

    const error = await service
      .login({ email: activeUser.email, password: 'valid-password' })
      .catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect((error as UnauthorizedException).getStatus()).toBe(401);
    expect((error as UnauthorizedException).getResponse()).toMatchObject({
      message: invalidCredentialsMessage,
    });
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('não devolve perfil para conta desativada após emissão do token', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...activeUser, active: false });

    await expect(service.getUserById(activeUser.id)).resolves.toBeNull();
  });
});
