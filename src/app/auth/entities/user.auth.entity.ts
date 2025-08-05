import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Exclude, Transform } from 'class-transformer';
import { Document, HydratedDocument, Model, Types } from 'mongoose';
import { SwaggerDefineProperty } from 'src/common/swagger/decorators/swagger.decorator';

export type UserAuthDocument = HydratedDocument<UserAuth>;
export type UserParametersType = Document<unknown, object, UserAuth> &
  UserAuth &
  Required<{ _id: string }>;
export type UserAuthModel = Model<UserAuthDocument>;

@Schema({ timestamps: true, autoIndex: true, versionKey: false })
export class UserAuth {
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
      description: 'user id',
      example: '1321315123u13=9tru312tgj',
    },
  })
  @Prop({ type: Types.ObjectId, required: true })
  userId: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'user password',
      example: 'password',
    },
  })
  @Prop({ type: String, required: true })
  password: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      description: 'token',
      example: 'TOKEN_LONG_HASHED_STRING',
    },
  })
  token: string;

  @Exclude()
  refreshToken: string;

  strategy: string;

  passwordCheck: (password: string) => Promise<boolean>;
}

export const UserAuthSchema = SchemaFactory.createForClass(UserAuth);

UserAuthSchema.pre('save', async function (this: UserAuthDocument, next: any) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserAuthSchema.methods.passwordCheck = async function (password: string) {
  const isPassword = await bcrypt.compare(password, this.password);
  return isPassword;
};
