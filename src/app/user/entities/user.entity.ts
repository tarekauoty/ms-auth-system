import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Transform } from 'class-transformer';
import { Document, HydratedDocument, Model } from 'mongoose';
import { SwaggerDefineProperty } from 'src/common/swagger/decorators/swagger.decorator';

export type UserDocument = HydratedDocument<User>;
export type UserParametersType = Document<unknown, object, User> &
  User &
  Required<{ _id: string }>;
export type UserModel = Model<UserDocument>;
@Schema({ timestamps: true, autoIndex: true, versionKey: false })
export class User {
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
      description: 'User first name',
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
      description: 'User last name',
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
      description: 'User email',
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
      description: 'user role',
      example: 'user',
    },
  })
  @Prop({
    type: String,
    required: true,
    default: 'user',
  })
  role: string;

  strategy: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
