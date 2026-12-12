export interface GradeResponseDto {
  id: string;
  name: string;
  course: {
    id: string;
    name: string;
  };
}

export interface PaginatedGradeResponseDto {
  data: GradeResponseDto[];
  total: number;
  page: number;
  limit: number;
}
