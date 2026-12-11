export interface CourseResponseDto {
  id: string;
  name: string;
}

export interface PaginatedCourseResponseDto {
  data: CourseResponseDto[];
  total: number;
  page: number;
  limit: number;
}
