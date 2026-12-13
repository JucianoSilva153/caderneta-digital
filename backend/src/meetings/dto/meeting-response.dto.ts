import type { MeetingStatus } from '../../../generated/prisma/enums.js';

export interface MeetingResponseDto {
  id: string;
  date: Date;
  status: MeetingStatus;
  summary: string | null;
  parent: {
    id: string;
    name: string;
  };
  registeredByUser: {
    id: string;
    name: string;
  };
}
