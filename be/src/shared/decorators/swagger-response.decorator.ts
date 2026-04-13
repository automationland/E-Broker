import { applyDecorators } from '@nestjs/common';
import { ApiNotFoundResponse, ApiBadRequestResponse } from '@nestjs/swagger';

export function SwaggerNotFoundResponse(
  description: string,
  errorCode: string = 'NOT_FOUND',
) {
  return applyDecorators(
    ApiNotFoundResponse({
      description,
      schema: {
        example: {
          message: errorCode,
          statusCode: 404,
        },
      },
    }),
  );
}

export function SwaggerBadRequestResponse(
  description: string,
  exampleMessages: string[] = ['Validation Error'],
) {
  return applyDecorators(
    ApiBadRequestResponse({
      description,
      schema: {
        example: {
          message: exampleMessages,
          error: 'Bad Request',
          statusCode: 400,
        },
      },
    }),
  );
}
