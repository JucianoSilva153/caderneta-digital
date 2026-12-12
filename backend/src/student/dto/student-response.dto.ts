export interface StudentParentResponseDto {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

export interface StudentResponseDto {
  id: string;
  name: string;
  processNumber: string;
  birthDate: string;
  classId: string;
  parents?: StudentParentResponseDto[];
}

export interface PaginatedStudentsResponseDto {
  data: StudentResponseDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
