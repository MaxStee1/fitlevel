import { PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import type { Muscle } from '../generated/prisma/enums.js';
import { ACTIVE_MUSCLES } from './muscles';

const MUSCLES = ACTIVE_MUSCLES;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateEntryDto {
  @IsUUID()
  exerciseId!: string;

  @Matches(DATE)
  @IsISO8601({ strict: true })
  date!: string;

  @IsInt()
  @Min(1)
  @Max(50)
  sets!: number;

  @IsInt()
  @Min(1)
  @Max(3600)
  reps!: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(1000)
  weightKg?: number;

  @IsOptional()
  @IsBoolean()
  perSide?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  note?: string;
}

export class UpdateEntryDto extends PartialType(CreateEntryDto) {}

export class ListEntriesDto {
  @IsOptional()
  @Matches(DATE)
  @IsISO8601({ strict: true })
  from?: string;

  @IsOptional()
  @Matches(DATE)
  @IsISO8601({ strict: true })
  to?: string;

  @IsOptional()
  @IsUUID()
  exerciseId?: string;
}

export class CreateExerciseDto {
  @Transform(trim)
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name!: string;

  @IsOptional()
  @IsBoolean()
  perSideDefault?: boolean;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsIn(MUSCLES, { each: true })
  primary!: Muscle[];

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsIn(MUSCLES, { each: true })
  secondary?: Muscle[];
}
