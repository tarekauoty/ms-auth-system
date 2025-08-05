import { applyDecorators } from '@nestjs/common';
import { ENUM_SWAGGER_TAG_TYPE } from 'src/common/swagger/constants/swagger.const';
import {
  SwaggerApiDoc,
  SwaggerApiResponseDoc,
} from 'src/common/swagger/decorators/swagger.decorator';
import { SwaggerTagName, SwaggerTagNumber } from 'src/consts/swagger.consts';

export function SwaggerSignUpDoc() {
  return applyDecorators(
    SwaggerApiDoc({
      summary: 'Sign up a user',
      tag: SwaggerTagName.Auth,
      tagType: ENUM_SWAGGER_TAG_TYPE.PUBLIC,
      tagNumber: SwaggerTagNumber.AuthPublic,
    }),
    SwaggerApiResponseDoc({
      status: 200,
      description: 'User signed up successfully',
      dto: {
        message: 'User signed up successfully',
      },
      isArray: false,
    }),
  );
}
