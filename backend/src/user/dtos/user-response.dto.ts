// import { UserDto } from './user.dto.js';
import { UserType } from '../../../generated/prisma/enums.js';

export interface UserResponseDto {
  id: string;
  name: string;
  email: string;
  userType: UserType;
}
