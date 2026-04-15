import { IsArray, IsMongoId, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReorderSlidesDto {
  @ApiProperty({ example: '664f1a2b3c4d5e6f7a8b9c0d' })
  @IsMongoId()
  @IsNotEmpty()
  courseId: string;

  @ApiPropertyOptional({ example: '664f1b2b3c4d5e6f7a8b9c1d' })
  @IsMongoId()
  @IsOptional()
  lessonId?: string;

  @ApiProperty({
    type: [String],
    example: ['664f1b2b3c4d5e6f7a8b9c1d', '664f1a2b3c4d5e6f7a8b9c0e'],
    description: 'Mảng các Slide ID đã được sắp xếp lại theo thứ tự mới',
  })
  @IsArray()
  @IsMongoId({ each: true })
  @IsNotEmpty()
  slideIds: string[];
}
