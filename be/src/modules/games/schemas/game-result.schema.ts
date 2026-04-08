import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type GameResultDocument = HydratedDocument<GameResult>;

@Schema({ timestamps: true })
export class GameResult {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Slide',
    required: true,
    index: true,
  })
  slideId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  gameType: string;

  @Prop({ required: true, min: 0, max: 100, default: 0 })
  score: number;

  /** Time to complete the game in seconds */
  @Prop({ default: 0 })
  duration: number;

  @Prop({ required: true, type: String, enum: ['pass', 'fail'] })
  status: 'pass' | 'fail';

  /** Which attempt number this is (1st, 2nd, …) */
  @Prop({ default: 1 })
  attempt: number;
}

export const GameResultSchema = SchemaFactory.createForClass(GameResult);

GameResultSchema.index({ userId: 1, slideId: 1 });
GameResultSchema.index({ slideId: 1, status: 1 });
