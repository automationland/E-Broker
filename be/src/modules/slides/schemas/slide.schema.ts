import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type SlideDocument = HydratedDocument<Slide>;

// ─── gameConfig sub-document ─────────────────────────────────────────────────
// Intentionally kept as Mixed/flexible — AI dumps any JSON structure here.

class GameConfig {
  @Prop({
    type: String,
    enum: ['quiz', 'match', 'swipe', 'memory_flip', 'fill_blank', 'drag_drop'],
  })
  gameType?: string;

  /** AI pours arbitrary game data here — structure varies by gameType */
  @Prop({ type: MongooseSchema.Types.Mixed })
  data?: unknown;

  /** Can be string, number, array, etc. — depends on game type */
  @Prop({ type: MongooseSchema.Types.Mixed })
  correctAnswer?: unknown;
}

// ─── Main Slide Schema ───────────────────────────────────────────────────────

@Schema({ timestamps: true })
export class Slide {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true,
  })
  courseId: MongooseSchema.Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Lesson',
    index: true,
  })
  lessonId?: MongooseSchema.Types.ObjectId;

  @Prop()
  title?: string;

  @Prop({ required: true, default: 0 })
  order: number;

  @Prop({ required: true, type: String, enum: ['content', 'game', 'video'] })
  type: 'content' | 'game' | 'video';

  @Prop()
  audioUrl?: string;

  @Prop({ default: true })
  audioAutoPlay: boolean;

  /** Element IDs that must be interacted with before Next is enabled */
  @Prop({ type: [String], default: [] })
  requiredElementIds: string[];

  /** Raw content blob from Builder/AI.
   *  elements  — Layer list: Text, Image, Button, Hotspot, etc.
   *  animations — Timeline: what appears at which second.
   *  triggers   — Interaction logic: [Click A] → [Show B].
   *  AI / Builder dump JSON here; NestJS just stores it.
   */
  @Prop({
    type: {
      elements: { type: [MongooseSchema.Types.Mixed], default: [] },
      animations: { type: [MongooseSchema.Types.Mixed], default: [] },
      triggers: { type: [MongooseSchema.Types.Mixed], default: [] },
    },
    _id: false,
    default: { elements: [], animations: [], triggers: [] },
  })
  content: {
    elements: unknown[];
    animations: unknown[];
    triggers: unknown[];
  };

  /** Only populated when type === "game" */
  @Prop({ type: GameConfig, _id: false })
  gameConfig?: GameConfig;
}

export const SlideSchema = SchemaFactory.createForClass(Slide);

SlideSchema.index({ courseId: 1, order: 1 });
SlideSchema.index({ courseId: 1, type: 1 });
SlideSchema.index({ lessonId: 1, order: 1 });
