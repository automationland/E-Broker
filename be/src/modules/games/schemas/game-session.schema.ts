import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type GameSessionDocument = HydratedDocument<GameSession>;

@Schema({ timestamps: true })
export class GameSession {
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

  @Prop({ required: true, type: String, enum: ['start', 'complete'] })
  status: 'start' | 'complete';

  @Prop({ default: 1 })
  attempt: number;

  @Prop({ default: Date.now })
  startedAt: Date;

  @Prop()
  completedAt?: Date;

  /** Time to complete the game in seconds */
  @Prop({ default: 0 })
  duration: number;

  @Prop({ min: 0, max: 100 })
  score?: number;

  @Prop({ type: MongooseSchema.Types.Mixed })
  metadata?: unknown;
}

export const GameSessionSchema = SchemaFactory.createForClass(GameSession);

GameSessionSchema.index({ userId: 1, slideId: 1, attempt: 1 });
GameSessionSchema.index({ slideId: 1, status: 1 });
