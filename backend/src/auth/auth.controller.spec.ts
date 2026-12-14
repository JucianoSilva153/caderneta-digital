import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from '../security/jwt/guards/jwt-auth.guard.js';
import { LoginThrottlerGuard } from '../security/throttler/login-throttler.guard.js';

const authServiceMock = {
  login: vi.fn(),
  getUserById: vi.fn(),
};

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    vi.clearAllMocks();
    const testingModule = Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authServiceMock }],
    })
      .overrideGuard(LoginThrottlerGuard)
      .useValue({ canActivate: vi.fn(() => true) })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: vi.fn(() => true) });
    const module: TestingModule = await testingModule.compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('encaminha as credenciais ao serviço de autenticação', async () => {
    const credentials = { email: 'user@example.com', password: 'password123' };
    authServiceMock.login.mockResolvedValue({ accessToken: 'jwt' });

    await expect(controller.login(credentials)).resolves.toEqual({
      accessToken: 'jwt',
    });
    expect(authServiceMock.login).toHaveBeenCalledWith(credentials);
  });

  it('usa a identidade do token para carregar o perfil', async () => {
    const user = {
      id: 'user-id',
      name: 'User',
      email: 'user@example.com',
      userType: 'ADMIN',
      active: true,
    };
    authServiceMock.getUserById.mockResolvedValue(user);

    await expect(
      controller.profile({ user: { sub: 'user-id' } } as never),
    ).resolves.toEqual(user);
    expect(authServiceMock.getUserById).toHaveBeenCalledWith('user-id');
  });
});
