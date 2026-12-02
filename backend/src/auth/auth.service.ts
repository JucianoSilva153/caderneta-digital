import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { PasswordService } from '../security/password/password.service.js';
import { UserDto } from '../user/dtos/user.dto.js';
import { AuthRequestDto } from './dto/auth-request.dto.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly jwt: JwtService,
  ) {}

  async login(authRequest: AuthRequestDto): Promise<AuthResponseDto> {
    const email = authRequest.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        userType: true,
        active: true,
      },
    });

    const passwordMatches = user
      ? await this.passwordService.verify(
          authRequest.password,
          user.passwordHash,
        )
      : false;

    if (!user || !passwordMatches || !user.active) {
      throw new UnauthorizedException(
        'Credenciais inválidas. Por favor, verifique o email e a palavra-passe.',
      );
    }

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      id: user.id,
      email: user.email,
      userType: user.userType,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        active: user.active,
      },
    };
  }

  async getUserById(id: string): Promise<UserDto | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        userType: true,
        active: true,
      },
    });

    if (!user || !user.active) return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      userType: user.userType,
      active: user.active,
    };
  }
}
