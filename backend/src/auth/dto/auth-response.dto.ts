import { UserDto } from '../../user/dtos/user.dto.js';

export interface AuthResponseDto {
  accessToken: string;
  user: UserDto;
}
