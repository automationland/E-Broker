import { Prop, Schema } from '@nestjs/mongoose';
import { Schema as MongooseSchema } from 'mongoose';
import { ApiPropertyOptional } from '@nestjs/swagger';

@Schema({ _id: false })
export class GameConfig {
  @ApiPropertyOptional({
    enum: ['quiz', 'match', 'swipe', 'memory_flip', 'fill_blank', 'drag_drop'],
    example: 'quiz',
  })
  @Prop({
    type: String,
    enum: ['quiz', 'match', 'swipe', 'memory_flip', 'fill_blank', 'drag_drop'],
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
}
