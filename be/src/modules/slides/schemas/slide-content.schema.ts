import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Schema({ _id: false })
export class Element {
  @ApiProperty({ example: 'text_1' })
  @Prop({ required: true })
  id: string;

  @ApiProperty({ example: 'text' })
  @Prop({ required: true })
  type: string; // 'text', 'image', 'button', 'hotspot', etc.

  @ApiPropertyOptional({
    type: Object,
    example: { text: 'Hello', color: '#000' },
  })
  @Prop({ type: MongooseSchema.Types.Mixed })
  config: any; // specific config/styles/data for that element

  @ApiPropertyOptional({ example: 100 })
  @Prop()
  x?: number;

  @ApiPropertyOptional({ example: 150 })
  @Prop()
  y?: number;

  @ApiPropertyOptional({ example: 300 })
  @Prop()
  width?: number;

  @ApiPropertyOptional({ example: 200 })
  @Prop()
  height?: number;
}
export const ElementSchema = SchemaFactory.createForClass(Element);

@Schema({ _id: false })
export class Animation {
  @ApiProperty({ example: 'text_1' })
  @Prop({ required: true })
  targetId: string;

  @ApiProperty({ example: 'fade-in' })
  @Prop({ required: true })
  effect: string; // 'fade-in', 'zoom', etc.

  @ApiPropertyOptional({ example: 0 })
  @Prop()
  at?: number;

  @ApiPropertyOptional({ example: 1.5 })
  @Prop()
  duration?: number;
}
export const AnimationSchema = SchemaFactory.createForClass(Animation);

@Schema({ _id: false })
export class Action {
  @ApiProperty({ example: 'playAudio' })
  @Prop({ required: true })
  type: string; // 'show', 'hide', 'playAudio', 'navigate', etc.

  @ApiPropertyOptional({ example: 'audio_1' })
  @Prop()
  targetId?: string;

  @ApiPropertyOptional({ example: 'success.mp3' })
  @Prop()
  value?: string;
}
export const ActionSchema = SchemaFactory.createForClass(Action);

@Schema({ _id: false })
export class Trigger {
  @ApiProperty({ example: 'click' })
  @Prop({ required: true })
  on: string; // 'click', 'hover', 'finish', etc.

  @ApiPropertyOptional({ example: 'btn_1' })
  @Prop()
  targetId?: string;

  @ApiProperty({ type: [Action], default: [] })
  @Prop({ type: [ActionSchema], default: [] })
  actions: Action[];
}
export const TriggerSchema = SchemaFactory.createForClass(Trigger);

@Schema({ _id: false })
export class SlideContent {
  @ApiProperty({ type: [Element], default: [] })
  @Prop({ type: [ElementSchema], default: [] })
  elements: Element[];

  @ApiProperty({ type: [Animation], default: [] })
  @Prop({ type: [AnimationSchema], default: [] })
  animations: Animation[];

  @ApiProperty({ type: [Trigger], default: [] })
  @Prop({ type: [TriggerSchema], default: [] })
  triggers: Trigger[];
}
export const SlideContentSchema = SchemaFactory.createForClass(SlideContent);
