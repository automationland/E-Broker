import { ApiProperty } from '@nestjs/swagger';

export class SubmitGameResponseDto {
  @ApiProperty({ example: 85 })
  score: number;

  @ApiProperty({ enum: ['pass', 'fail'], example: 'pass' })
  status: 'pass' | 'fail';

  @ApiProperty({ example: 2 })
  attempt: number;

  @ApiProperty({ example: 120 })
  duration: number;

  @ApiProperty({
    type: Object,
    example: { correctCount: 4, total: 5 },
    required: false,
  })
  metadata?: Record<string, any>;
}
