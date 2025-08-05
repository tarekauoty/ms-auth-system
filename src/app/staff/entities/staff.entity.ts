import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Transform } from 'class-transformer';
import { Document, HydratedDocument, Model } from 'mongoose';
import { SwaggerDefineProperty } from 'src/common/swagger/decorators/swagger.decorator';

export type StaffDocument = HydratedDocument<Staff>;
export type StaffParametersType = Document<unknown, object, Staff> &
  Staff &
  Required<{ _id: string }>;
export type StaffModel = Model<StaffDocument>;
@Schema({ timestamps: true, autoIndex: true, versionKey: false })
export class Staff {
  @Transform((value) => {
    if (value.obj?._id) return value.obj._id.toString();
  })
  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'Mongo id of the resource',
      example: '5f5f5f5f5f5f5f5f5f5f5f5f',
    },
  })
  _id: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'staff first name',
      example: 'tarek',
    },
  })
  @Prop({ type: String, required: true })
  firstName: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'staff last name',
      example: 'tarek',
    },
  })
  @Prop({ type: String, required: true })
  lastName: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'staff email',
      example: 'tarek@gmail.com',
    },
  })
  @Prop({ type: String, required: true })
  email: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User phone number',
      example: '+201234567890',
    },
  })
  @Prop({ type: String, required: true })
  phoneNumber: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User avatar',
      example: 'https://example.com/avatar.jpg',
    },
  })
  @Prop({ type: String, required: true })
  avatar: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User username',
      example: 'username',
    },
  })
  @Prop({ type: String, required: true })
  username: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'Staff role',
      example: 'admin',
    },
  })
  @Prop({
    type: String,
    enum: ['superAdmin', 'admin'],
    required: true,
    default: 'admin',
  })
  role: string;

  strategy: string;
}

export const StaffSchema = SchemaFactory.createForClass(Staff);
