import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type SlideInteractionDocument = HydratedDocument<SlideInteraction>;

@Schema({ timestamps: true })
export class SlideInteraction {
  @ApiProperty({ type: String, example: '664f1a2b3c4d5e6f7a8b9c0d' })
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Slide',
    required: true,
    unique: true,
    index: true,
  })
  slideId: MongooseSchema.Types.ObjectId;

  /** Elements and their states; stored as flexible JSON */
  @ApiProperty({
    type: [Object],
    default: [],
    example: [{ id: 'btn_1', state: 'hidden' }],
  })
  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  elements: unknown[];

  /** Trigger definitions: [event on element] => [action on element] */
  @ApiProperty({
    type: [Object],
    default: [],
    example: [{ on: 'click', actionId: 'action_1' }],
  })
  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  triggers: unknown[];

  /** Action definitions to keep trigger rules small and reusable */
  @ApiProperty({
    type: [Object],
    default: [],
    example: [{ id: 'action_1', type: 'show', targetId: 'btn_1' }],
  })
  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  actions: unknown[];

  /** Optional state transitions for interactive elements */
  @ApiPropertyOptional({ type: [Object], default: [] })
  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  states: unknown[];

  @ApiProperty({ default: 1, example: 1 })
  @Prop({ default: 1 })
  version: number;
}

export const SlideInteractionSchema =
  SchemaFactory.createForClass(SlideInteraction);

SlideInteractionSchema.index({ slideId: 1 }, { unique: true });
