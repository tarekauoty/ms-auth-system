import { applyDecorators } from '@nestjs/common';
import { ENUM_SWAGGER_TAG_TYPE } from 'src/common/swagger/constants/swagger.const';
import {
  SwaggerApiDoc,
  SwaggerApiResponseDoc,
} from 'src/common/swagger/decorators/swagger.decorator';
import { SwaggerTagName, SwaggerTagNumber } from 'src/consts/swagger.consts';

export function SwaggerUserExistsDoc() {
  return applyDecorators(
    SwaggerApiDoc({
      summary: 'Check if user exists',
      tag: SwaggerTagName.User,
      tagType: ENUM_SWAGGER_TAG_TYPE.PUBLIC,
      tagNumber: SwaggerTagNumber.UserPublic,
    }),
    SwaggerApiResponseDoc({
      status: 200,
      description: 'User exists',
      dto: {
        userExists: true,
      },
      isArray: false,
    }),
  );
}
