import { Prop, Schema } from '@nestjs/mongoose';
import { Schema as MongooseSchema } from 'mongoose';
import { ApiPropertyOptional } from '@nestjs/swagger';

const GAME_TYPES = [
  'quiz',
  'fill_blank',
  'match',
  'sequence',
  'hotspot',
  'label_image',
  'memory_flip',
  'word_scramble',
  'crossword',
  'swipe',
  'branching',
  'timed_sprint',
] as const;

@Schema({ _id: false })
export class GameConfig {
  @ApiPropertyOptional({
    enum: GAME_TYPES,
    example: 'quiz',
  })
  @Prop({
    type: String,
    enum: GAME_TYPES,
  })
  gameType?: string;

  @ApiPropertyOptional({
    type: Object,
    example: { question: 'What is 1+1?', options: ['1', '2', '3'] },
  })
  @Prop({ type: MongooseSchema.Types.Mixed })
  data?: unknown;

  @ApiPropertyOptional({ type: Object, example: '2' })
  @Prop({ type: MongooseSchema.Types.Mixed })
  correctAnswer?: unknown;

  /** default 70 */
  @ApiPropertyOptional({ example: 70, default: 70 })
  @Prop({ default: 70, min: 0, max: 100 })
  passingScore?: number;

  /** default 3 */
  @ApiPropertyOptional({ example: 3, default: 3 })
  @Prop({ default: 3, min: 1 })
  maxAttempts?: number;

  /** default null */
  @ApiPropertyOptional({
    example: 300,
    description: 'Thời gian tính bằng giây',
  })
  @Prop()
  timeLimit?: number;
}
