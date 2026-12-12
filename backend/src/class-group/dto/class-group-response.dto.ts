export interface ClassResponseDto {
  id: string;
  name: string;
  academicYear: string;
  grade: {
    id: string;
    name: string;
  };
  shift: {
    id: string;
    name: string;
  };
  studentCount: number;
}

export interface PaginatedClassResponse {
  data: ClassResponseDto[];
  total: number;
  page: number;
  limit: number;
}
