import { IsDateString } from 'class-validator';

export class ClassReportQueryDto {
  @IsDateString({ strict: true })
  fromDate: string;

  @IsDateString({ strict: true })
  toDate: string;
}
