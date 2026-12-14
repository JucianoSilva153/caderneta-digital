import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { JwtSecurityModule } from '../security/jwt/jwt.module.js';
import { PasswordModule } from '../security/password/password.module.js';

@Module({
  imports: [
    JwtSecurityModule,
    PasswordModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
