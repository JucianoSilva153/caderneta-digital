import type { ContactMethod } from '../../../generated/prisma/enums.js';

export interface ContactResponseDto {
  id: string;
  date: Date;
  method: ContactMethod;
  result: string;
  studentId: string;
  parentId: string;
  parent: {
    id: string;
    name: string;
  };
  registeredByUser: {
    id: string;
    name: string;
  };
}
