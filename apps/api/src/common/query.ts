import { type ArgumentMetadata, Injectable, type PipeTransform } from '@nestjs/common';
import { validationError } from './zod.js';

/** Far beyond any real list, and small enough for the database to skip to. */
const MAX_PAGE = 100_000;

function invalid(name: string | undefined, message: string): never {
  throw validationError([{ path: name ?? '', message }]);
}

/** An optional text parameter. Refuses `?q=a&q=b`, which Express reads as a list. */
@Injectable()
export class QueryText implements PipeTransform<unknown, string | undefined> {
  transform(value: unknown, { data }: ArgumentMetadata): string | undefined {
    if (value === undefined || value === '') return undefined;
    if (typeof value !== 'string') invalid(data, 'Send this parameter once');
    if (value.length > 200) invalid(data, 'Too long: 200 characters at most');
    // PostgreSQL cannot store or compare a NUL character.
    if (value.includes('\0')) invalid(data, 'Contains an invalid character');
    return value;
  }
}

/** An optional page number, starting at 1. */
@Injectable()
export class QueryPage implements PipeTransform<unknown, number | undefined> {
  transform(value: unknown, { data }: ArgumentMetadata): number | undefined {
    if (value === undefined || value === '') return undefined;
    const page = typeof value === 'string' && /^\d{1,6}$/.test(value) ? Number(value) : 0;
    if (page < 1 || page > MAX_PAGE) invalid(data, `Expected a page number from 1 to ${MAX_PAGE}`);
    return page;
  }
}

/** An optional parameter that takes one of a few values. */
export class QueryEnum<T extends string> implements PipeTransform<unknown, T | undefined> {
  constructor(private readonly values: readonly T[]) {}

  transform(value: unknown, { data }: ArgumentMetadata): T | undefined {
    if (value === undefined || value === '') return undefined;
    const match = this.values.find((v) => v === value);
    return match ?? invalid(data, `Expected one of: ${this.values.join(', ')}`);
  }
}
