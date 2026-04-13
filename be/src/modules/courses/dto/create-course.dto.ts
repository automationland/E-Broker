import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsMongoId,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class CourseConfigDto {
  @IsString()
  @IsOptional()
  themeColor?: string;

  @IsString()
  @IsOptional()
  logo?: string;

  @IsOptional()
  passScore?: number;

  @IsOptional()
  maxAttempts?: number;

  @IsOptional()
  gameTimeLimitSeconds?: number;

  @IsOptional()
  isPublished?: boolean;
}

export class CreateCourseDto {
  @IsString()
  @IsNotEmpty()
  tenantId: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  thumbnail?: string;

  @IsMongoId()
  @IsOptional()
  categoryId?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsMongoId()
  @IsNotEmpty()
  instructorId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CourseConfigDto)
  config?: CourseConfigDto;
}
