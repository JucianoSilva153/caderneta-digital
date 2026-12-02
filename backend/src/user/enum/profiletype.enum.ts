import { UserType } from '../../../generated/prisma/enums.js';

export const ProfileType = UserType;
export type ProfileType = (typeof ProfileType)[keyof typeof ProfileType];
