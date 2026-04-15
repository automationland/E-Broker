import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type GameSessionDocument = HydratedDocument<GameSession>;

@Schema({ timestamps: true })
export class GameSession {
  @ApiProperty({ type: String, example: 'user-id-123' })
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  userId: MongooseSchema.Types.ObjectId;

  @ApiProperty({ type: String, example: 'slide-id-456' })
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Slide',
    required: true,
    index: true,
  })
  slideId: MongooseSchema.Types.ObjectId;

  @ApiProperty({ example: 'quiz' })
  @Prop({ required: true })
  gameType: string;

  @ApiProperty({ enum: ['start', 'complete'], example: 'start' })
  @Prop({ required: true, type: String, enum: ['start', 'complete'] })
  status: 'start' | 'complete';

  @ApiProperty({ default: 1, example: 1 })
  @Prop({ default: 1 })
  attempt: number;

  @ApiProperty({ default: Date.now })
  @Prop({ default: Date.now })
  startedAt: Date;

  @ApiPropertyOptional({ default: Date.now })
  @Prop()
  completedAt?: Date;

  /** Time to complete the game in seconds */
  @ApiPropertyOptional({ default: 0, example: 45 })
  @Prop({ default: 0 })
  duration: number;

  @ApiPropertyOptional({ example: 100 })
  @Prop({ min: 0, max: 100 })
  score?: number;

  @ApiPropertyOptional({ type: Object, example: { correctAnswers: 4 } })
  @Prop({ type: MongooseSchema.Types.Mixed })
  metadata?: unknown;
}

export const GameSessionSchema = SchemaFactory.createForClass(GameSession);

GameSessionSchema.index({ userId: 1, slideId: 1, attempt: 1 });
GameSessionSchema.index({ slideId: 1, status: 1 });
