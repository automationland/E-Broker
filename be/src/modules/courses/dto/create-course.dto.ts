import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsMongoId,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CourseConfigDto {
  @ApiPropertyOptional({ example: '#1a73e8' })
  @IsString()
  @IsOptional()
  themeColor?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/logo.png' })
  @IsString()
  @IsOptional()
  logo?: string;

  @ApiPropertyOptional({ default: 70 })
  @IsOptional()
  passScore?: number;

  @ApiPropertyOptional({ default: 3 })
  @IsOptional()
  maxAttempts?: number;

  @ApiPropertyOptional()
  @IsOptional()
  gameTimeLimitSeconds?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  isPublished?: boolean;
}

export class CreateCourseDto {
  @ApiProperty({
    description: 'Tenant (Organization) ID',
    example: 'tenant_abc',
  })
  @IsString()
  @IsNotEmpty()
  tenantId: string;

  @ApiProperty({ example: 'Khóa học Node.js căn bản' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/thumb.jpg' })
  @IsString()
  @IsOptional()
  thumbnail?: string;

  @ApiPropertyOptional()
  @IsMongoId()
  @IsOptional()
  categoryId?: string;

  @ApiPropertyOptional({ type: [String], example: ['backend', 'nodejs'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @ApiProperty({ example: '664f1a2b3c4d5e6f7a8b9c0d' })
  @IsMongoId()
  @IsNotEmpty()
  instructorId: string;

  @ApiPropertyOptional({ type: () => CourseConfigDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => CourseConfigDto)
  config?: CourseConfigDto;
}
