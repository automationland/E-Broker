import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type AiSlideRequestDocument = HydratedDocument<AiSlideRequest>;

@Schema({ timestamps: true })
export class AiSlideRequest {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Course',
    index: true,
  })
  courseId?: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  topic: string;

  @Prop({
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending',
  })
  status: 'pending' | 'completed' | 'failed';

  @Prop()
  imagePrompt?: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  resultJson?: unknown;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Slide' })
  slideId?: MongooseSchema.Types.ObjectId;
}

export const AiSlideRequestSchema =
  SchemaFactory.createForClass(AiSlideRequest);

AiSlideRequestSchema.index({ userId: 1, status: 1 });
AiSlideRequestSchema.index({ courseId: 1, createdAt: -1 });
