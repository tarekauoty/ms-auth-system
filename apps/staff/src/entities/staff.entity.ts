import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Exclude, Expose, Transform } from 'class-transformer';
import * as bcrypt from 'bcrypt';
import { Document, HydratedDocument, Model } from 'mongoose';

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
  @Expose()
  _id: string;

  @Prop({ type: String })
  @Expose()
  firstName: string;

  @Prop({ type: String })
  @Expose()
  lastName: string;

  @Prop({ type: String, required: true })
  @Expose()
  email: string;

  @Prop({ type: String })
  @Expose()
  phoneNumber: string;

  @Prop({ type: String })
  @Expose()
  avatar: string;

  @Prop({ type: String })
  @Expose()
  username: string;

  @Prop({
    type: String,
    enum: ['superAdmin', 'admin'],
    required: true,
    default: 'admin',
  })
  @Expose()
  role: string;

  @Prop({ type: String, required: true })
  @Exclude()
  password: string;

  @Expose()
  token: string;

  refreshToken: string;

  strategy: string;
}

export const StaffSchema = SchemaFactory.createForClass(Staff);

StaffSchema.pre('save', async function (this: StaffDocument, next: any) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

StaffSchema.methods.passwordCheck = async function (password: string) {
  const isCorrect = await bcrypt.compare(password, this.password);
  return isCorrect;
};
