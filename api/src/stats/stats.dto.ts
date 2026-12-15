import { IsISO8601, IsOptional, Matches } from 'class-validator';

export class OverviewQueryDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsISO8601({ strict: true })
  today?: string;
}
