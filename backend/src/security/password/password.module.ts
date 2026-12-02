import { Module } from '@nestjs/common';
import { PasswordService } from './password.service.js';

@Module({
  imports: [],
  providers: [PasswordService],
  exports: [PasswordService],
})
export class PasswordModule {}
