import { UserType } from '../../../generated/prisma/enums.js';

export interface UserDto {
  id: string;
  name: string;
  email: string;
  userType: UserType;
  active: boolean;
}
