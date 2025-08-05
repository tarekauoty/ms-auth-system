import { IsEmail, IsOptional, IsString, IsUrl } from 'class-validator';
import { SwaggerDefineProperty } from 'src/common/swagger/decorators/swagger.decorator';

export class SignUpDto {
  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User email',
      example: 'tarek@gmail.com',
    },
  })
  @IsEmail()
  email: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User first name',
      example: 'Tarek',
    },
  })
  @IsString()
  firstName: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User last name',
      example: 'hamed',
    },
  })
  @IsString()
  lastName: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User username',
      example: 'tarek123',
    },
  })
  @IsString()
  username: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User password',
      example: 'password123',
    },
  })
  @IsString()
  password: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User avatar',
      example: 'https://example.com/avatar.jpg',
    },
  })
  @IsString()
  @IsOptional()
  avatar?: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: false,
      description: 'User phone number',
      example: '+1234567890',
    },
  })
  @IsString()
  phone: string;
}

export class LoginDto {
  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User email',
      example: 'tarek@gmail.com',
    },
  })
  @IsEmail()
  email: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'User password',
      example: 'password123',
    },
  })
  @IsString()
  password: string;
}

export class ChangePasswordDto {
  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'Current password',
      example: 'currentPassword123',
    },
  })
  @IsString()
  currentPassword: string;

  @SwaggerDefineProperty({
    showInSerializer: true,
    swagger: {
      type: String,
      required: true,
      description: 'New password',
      example: 'newPassword123',
    },
  })
  @IsString()
  newPassword: string;
}
