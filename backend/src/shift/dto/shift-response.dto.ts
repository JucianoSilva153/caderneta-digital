export interface ShiftResponseDto {
  id: string;
  name: string;
}

export interface PaginatedShiftResponseDto {
  data: ShiftResponseDto[];
  page: number;
  limit: number;
  total: number;
}
