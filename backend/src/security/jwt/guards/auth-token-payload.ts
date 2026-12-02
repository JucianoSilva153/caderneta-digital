import { UserType } from '../../../../generated/prisma/enums.js';

export interface AuthTokenPayload {
  sub: string;
  id: string;
  email: string;
  userType: UserType;
  iat?: number; // issued at timestamp (emitido em) (optional)
  exp: number;
}
