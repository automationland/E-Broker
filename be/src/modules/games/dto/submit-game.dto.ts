import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class SubmitGameDto {
  @ApiProperty({ type: String, example: '664f1a2b3c4d5e6f7a8b9c0d' })
  @IsMongoId()
  userId: string;

  @ApiProperty({ type: String, example: '664f1a2b3c4d5e6f7a8b9c1d' })
  @IsMongoId()
  slideId: string;

  @ApiProperty({
    description: 'Câu trả lời của user (format tùy loại game)',
    example: ['A', 'B', 'C'],
  })
  @IsNotEmpty()
  answers: unknown;

  @ApiProperty({
    description: 'Thời gian hoàn thành (giây)',
    example: 120,
  })
  @IsNumber()
  @Min(0)
  duration: number;
}
