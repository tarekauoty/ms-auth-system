import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Exclude, Expose, Transform } from 'class-transformer';
import { Document, HydratedDocument, Model } from 'mongoose';

import * as bcrypt from 'bcrypt';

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
  @Expose()
  _id: string;

  @Expose()
  @Prop({ type: String })
  firstName: string;

  @Expose()
  @Prop({ type: String })
  lastName: string;

  @Expose()
  @Prop({ type: String, required: true })
  email: string;

  @Expose()
  @Prop({ type: String })
  phoneNumber: string;

  @Expose()
  @Prop({ type: String, required: false })
  avatar: string;

  @Expose()
  @Prop({ type: String, required: false })
  username: string;

  @Exclude()
  @Prop({ type: String, required: true })
  password: string;

  @Prop({
    type: String,
    required: true,
    default: 'user',
  })
  @Expose()
  role: string;

  strategy: string;

  @Expose()
  token: string;

  refreshToken: string;

  passwordCheck: (password: string) => Promise<boolean>;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.pre('save', async function (this: UserDocument, next: any) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.passwordCheck = async function (password: string) {
  const isCorrect = await bcrypt.compare(password, this.password);
  return isCorrect;
};
