import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type TenantDocument = HydratedDocument<Tenant>;

class BrandingConfig {
  @Prop()
  logoUrl?: string;

  @Prop()
  themeColor?: string;

  @Prop()
  secondaryColor?: string;
}

class NotificationDefaults {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'NotificationTemplate' })
  coursePublishedTemplateId?: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'NotificationTemplate' })
  lessonCompletedTemplateId?: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'NotificationTemplate' })
  reminderTemplateId?: MongooseSchema.Types.ObjectId;
}

class SsoProviderConfig {
  @Prop({ required: true, type: String, enum: ['google', 'azure_ad'] })
  provider: 'google' | 'azure_ad';

  @Prop()
  clientId?: string;

  @Prop({ select: false })
  clientSecret?: string;

  @Prop()
  tenant?: string;

  @Prop()
  domainHint?: string;
}

class SsoConfig {
  @Prop({ default: false })
  enabled: boolean;

  @Prop({ type: [SsoProviderConfig], _id: false, default: [] })
  providers: SsoProviderConfig[];
}

class TenantSettings {
  @Prop()
  timezone?: string;

  @Prop()
  defaultLanguage?: string;
}

@Schema({ timestamps: true })
export class Tenant {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ type: String, enum: ['active', 'inactive'], default: 'active' })
  status: 'active' | 'inactive';

  @Prop({ type: BrandingConfig, _id: false, default: {} })
  branding: BrandingConfig;

  @Prop({ type: NotificationDefaults, _id: false, default: {} })
  notifications: NotificationDefaults;

  @Prop({ type: SsoConfig, _id: false, default: {} })
  sso: SsoConfig;

  @Prop({ type: TenantSettings, _id: false, default: {} })
  settings: TenantSettings;
}

export const TenantSchema = SchemaFactory.createForClass(Tenant);

TenantSchema.index({ slug: 1 }, { unique: true });
TenantSchema.index({ status: 1 });
