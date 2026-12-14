import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConflictException, BadRequestException } from '@nestjs/common';
import { UserController } from './user.controller';
import { CreateUserDto } from './dtos/create-user.dto';
import { UserResponseDto } from './dtos/user-response.dto';
import { UserType } from '../../generated/prisma/enums';

// Mock do UserService
const mockUserService = {
  createUser: vi.fn(),
  getAllUsers: vi.fn(),
  updateUser: vi.fn(),
};

vi.mock('./user.service', () => ({
  UserService: vi.fn().mockImplementation(() => mockUserService),
}));

describe('UserController', () => {
  let controller: UserController;

  const mockUserResponse: UserResponseDto = {
    id: 'uuid-123',
    name: 'João Silva',
    email: 'joao@email.com',
    userType: UserType.ADMIN,
    active: true,
  };

  const mockUsersList: UserResponseDto[] = [
    {
      id: 'uuid-1',
      name: 'João Silva',
      email: 'joao@email.com',
      userType: UserType.ADMIN,
      active: true,
    },
    {
      id: 'uuid-2',
      name: 'Maria Santos',
      email: 'maria@email.com',
      userType: UserType.COORDINATOR,
      active: true,
    },
    {
      id: 'uuid-3',
      name: 'Pedro Costa',
      email: 'pedro@email.com',
      userType: UserType.EMPLOYEE,
      active: true,
    },
  ];

  const validCreateUserDto: CreateUserDto = {
    name: 'João Silva',
    email: 'joao@email.com',
    password: 'senha123456',
    userType: UserType.ADMIN,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new UserController(mockUserService as any);
  });

  describe('createUser', () => {
    it('deve chamar service.createUser e retornar UserResponseDto', async () => {
      mockUserService.createUser.mockResolvedValue(mockUserResponse);

      const result = await controller.createUser(validCreateUserDto);

      expect(mockUserService.createUser).toHaveBeenCalledWith(
        validCreateUserDto,
      );
      expect(result).toEqual(mockUserResponse);
    });

    it('deve propagar ConflictException do service (e-mail duplicado)', async () => {
      const conflictError = new ConflictException(
        'Email já está registrado. Utilize um email diferente ou faça login.',
      );
      mockUserService.createUser.mockRejectedValue(conflictError);

      await expect(controller.createUser(validCreateUserDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(controller.createUser(validCreateUserDto)).rejects.toThrow(
        'Email já está registrado. Utilize um email diferente ou faça login.',
      );
    });

    it('deve propagar BadRequestException do service', async () => {
      const badRequestError = new BadRequestException('Dados inválidos');
      mockUserService.createUser.mockRejectedValue(badRequestError);

      await expect(controller.createUser(validCreateUserDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('listAllUsers', () => {
    it('deve chamar service.getAllUsers e retornar lista de utilizadores', async () => {
      mockUserService.getAllUsers.mockResolvedValue(mockUsersList);

      const result = await controller.listAllUsers();

      expect(mockUserService.getAllUsers).toHaveBeenCalled();
      expect(result).toEqual(mockUsersList);
      expect(result).toHaveLength(3);
    });

    it('deve retornar array vazio quando não há utilizadores', async () => {
      mockUserService.getAllUsers.mockResolvedValue([]);

      const result = await controller.listAllUsers();

      expect(result).toEqual([]);
    });
  });

  describe('updateUser', () => {
    it('passa ao service o utilizador autenticado como autor', async () => {
      mockUserService.updateUser.mockResolvedValue(mockUserResponse);

      const result = await controller.updateUser(
        'uuid-123',
        { active: false },
        { user: { sub: 'admin-id' } } as any,
      );

      expect(mockUserService.updateUser).toHaveBeenCalledWith(
        'uuid-123',
        { active: false },
        'admin-id',
      );
      expect(result).toEqual(mockUserResponse);
    });
  });
});
