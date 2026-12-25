import { BadRequestException, type PipeTransform, applyDecorators } from '@nestjs/common';
import { ApiBody } from '@nestjs/swagger';
import { type ZodType, toJSONSchema } from 'zod';

/** The answer to every invalid request: the fields to correct, in the same shape as other errors. */
export function validationError(issues: { path: string; message: string }[]) {
  return new BadRequestException({
    statusCode: 400,
    error: 'Bad Request',
    message: 'Validation failed',
    issues,
  });
}

/** Validates a request body against a shared zod schema. */
export class ZodPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(value: unknown): T {
    // PostgreSQL cannot store a NUL character in text.
    if (/(?<!\\)(?:\\\\)*\\u0000/.test(JSON.stringify(value) ?? '')) {
      throw validationError([{ path: '', message: 'Contains an invalid character' }]);
    }
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw validationError(
        result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      );
    }
    return result.data;
  }
}

/** Documents a zod schema as the request body in the OpenAPI spec. */
export function ApiZodBody(schema: ZodType) {
  return applyDecorators(
    ApiBody({
      schema: toJSONSchema(schema, { io: 'input', unrepresentable: 'any' }) as Record<
        string,
        unknown
      >,
    }),
  );
}
