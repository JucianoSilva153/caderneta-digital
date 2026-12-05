import { SetMetadata } from '@nestjs/common';
import { UserType } from '../../../../generated/prisma/enums.js';

/**
 * Decorator que define quais perfis (UserType) podem aceder a uma rota.
 * Uso: @Profile(UserType.ADMIN, UserType.COORDINATOR)
 */
export const PROFILES_KEY = 'profiles';
export const Profile = (...profile: UserType[]) =>
  SetMetadata(PROFILES_KEY, profile);
