import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type GameResultDocument = HydratedDocument<GameResult>;

@Schema({ timestamps: true })
export class GameResult {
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

  @ApiProperty({ default: 0, example: 85 })
  @Prop({ required: true, min: 0, max: 100, default: 0 })
  score: number;

  /** Time to complete the game in seconds */
  @ApiProperty({ default: 0, example: 120 })
  @Prop({ default: 0 })
  duration: number;

  @ApiProperty({ enum: ['pass', 'fail'], example: 'pass' })
  @Prop({ required: true, type: String, enum: ['pass', 'fail'] })
  status: 'pass' | 'fail';

  /** Which attempt number this is (1st, 2nd, …) */
  @ApiProperty({ default: 1, example: 1 })
  @Prop({ default: 1 })
  attempt: number;
}

export const GameResultSchema = SchemaFactory.createForClass(GameResult);

GameResultSchema.index({ userId: 1, slideId: 1 });
GameResultSchema.index({ slideId: 1, status: 1 });
