import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type SlideInteractionDocument = HydratedDocument<SlideInteraction>;

@Schema({ timestamps: true })
export class SlideInteraction {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Slide',
    required: true,
    unique: true,
    index: true,
  })
  slideId: MongooseSchema.Types.ObjectId;

  /** Elements and their states; stored as flexible JSON */
  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  elements: unknown[];

  /** Trigger definitions: [event on element] => [action on element] */
  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  triggers: unknown[];

  /** Action definitions to keep trigger rules small and reusable */
  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  actions: unknown[];

  /** Optional state transitions for interactive elements */
  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  states: unknown[];

  @Prop({ default: 1 })
  version: number;
}

export const SlideInteractionSchema =
  SchemaFactory.createForClass(SlideInteraction);

SlideInteractionSchema.index({ slideId: 1 }, { unique: true });
