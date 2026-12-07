import { Module } from '@nestjs/common';
import { UserService } from './user.service.js';
import { UserController } from './user.controller.js';
import { JwtSecurityModule } from '../security/jwt/jwt.module.js';
import { PasswordModule } from '../security/password/password.module.js';

/**
 * RolesGuard e JwtAuthGuard são providos globalmente via JwtSecurityModule.
 */
@Module({
  imports: [JwtSecurityModule, PasswordModule],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
