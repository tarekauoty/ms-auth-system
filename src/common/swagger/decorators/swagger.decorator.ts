import {
  applyDecorators,
  Controller,
  HttpStatus,
  Version,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiProduces,
  ApiProperty,
  ApiPropertyOptions,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { ClassConstructor, Exclude, Expose } from 'class-transformer';
import {
  IDocDefaultOptions,
  IDocOptions,
} from '../interface/swagger.interface';
import { ResponseDto } from '../dtos/swagger-response.dto';
import { ENUM_SWAGGER_TAG_TYPE } from '../constants/swagger.const';
import { SwaggerParamsDto } from '../dtos/swagger.dto';

export function SwaggerDefaultResponse<T>(
  options: IDocDefaultOptions<T>,
): MethodDecorator {
  const docs = [];
  const schema: Record<string, any> = {
    allOf: [{ $ref: getSchemaPath(ResponseDto) }],
    properties: {
      message: {
        example: options.messagePath,
      },
      statusCode: {
        type: 'number',
        example: options.statusCode,
      },
    },
  };
  if (options.dto) {
    docs.push(ApiExtraModels(options.dto as any));
    schema.properties = {
      ...schema.properties,
      data: {
        $ref: getSchemaPath(options.dto as any),
      },
    };
  }
  return applyDecorators(
    ApiExtraModels(ResponseDto),
    ApiResponse({
      description: options.httpStatus.toString(),
      status: options.httpStatus,
      schema,
    }),
    ...docs,
  );
}
export function SwaggerDefineProperty(options: {
  showInSerializer: boolean;
  swagger: ApiPropertyOptions;
  implementClass?: ClassConstructor<any> | string;
}) {
  return applyDecorators(
    options.showInSerializer ? Expose() : Exclude(),
    ApiProperty({
      required: false,
      example:
        typeof options.implementClass == 'function'
          ? new options.implementClass()
          : options.implementClass,
      ...(options.swagger as any),
    }),
  );
}
export function SwaggerAuthController(name: string) {
  return applyDecorators(
    Controller(name.split(' ').join('-').toLowerCase()),
    ApiBearerAuth(),
    ApiTags(),
  );
}

export function SwaggerApiDoc(options?: IDocOptions): MethodDecorator {
  return applyDecorators(
    ApiOperation({
      summary: options?.summary,
      deprecated: options?.deprecated,
      description: options?.description,
    }),
    Version(options.version ?? '1'),
    ApiTags(
      `${options.tagNumber}. ${options.tag} ${options.tagType ?? ENUM_SWAGGER_TAG_TYPE.PUBLIC}`,
    ),
    SwaggerDefaultResponse({
      httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
      messagePath: 'Internal server error',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
    }),
    SwaggerDefaultResponse({
      httpStatus: HttpStatus.NOT_FOUND,
      messagePath: 'Not Found',
      statusCode: HttpStatus.NOT_FOUND,
    }),
    SwaggerDefaultResponse({
      httpStatus: HttpStatus.BAD_REQUEST,
      messagePath: 'Bad Request',
      statusCode: HttpStatus.BAD_REQUEST,
    }),
  );
}
export function SwaggerApiResponseDoc(swaggerParamsDto: SwaggerParamsDto) {
  const responses = {
    object: {
      status: swaggerParamsDto.status,
      description: `${swaggerParamsDto.status} - ${swaggerParamsDto.description}`,
      schema: {
        ...(swaggerParamsDto.isArray
          ? {
              type: 'array',
              items: {
                example: swaggerParamsDto.dto,
              },
            }
          : { example: swaggerParamsDto.dto }),
      },
    },
    string: {
      type: String,
      isArray: swaggerParamsDto.isArray,
      status: swaggerParamsDto.status,
      description: `${swaggerParamsDto.status} - ${swaggerParamsDto.description}`,
      example: swaggerParamsDto.dto,
    },
  };

  const customResponse = responses[typeof swaggerParamsDto.dto] ?? {
    type: swaggerParamsDto.dto,
    isArray: swaggerParamsDto.isArray,
    status: swaggerParamsDto.status,
    description: `${swaggerParamsDto.status} - ${swaggerParamsDto.description}`,
  };

  return applyDecorators(
    ApiProduces('application/json'),
    ApiResponse(customResponse),
  );
}
