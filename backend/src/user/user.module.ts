import { Module } from '@nestjs/common';
import { UserService } from './user.service.js';
import { UserController } from './user.controller.js';
import { JwtSecurityModule } from '../security/jwt/jwt.module.js';
import { PasswordModule } from '../security/password/password.module.js';
import { RolesGuard } from '../security/jwt/guards/roles.guard.js';

@Module({
  imports: [JwtSecurityModule, PasswordModule],
  controllers: [UserController],
  providers: [UserService, RolesGuard],
})
export class UserModule {}
