import { UserType } from '../../../generated/prisma/enums.js';

export interface AuthTokenPayload {
  sub: string;
  userType: UserType;
  exp: number;
}
