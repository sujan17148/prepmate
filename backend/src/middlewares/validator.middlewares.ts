import type { NextFunction, Request, Response } from 'express';
import { type ZodType } from 'zod';
import { BadRequestError } from '../utility/apiError.js';

export interface ValidateRequestPayload<T> {
  source?: 'body' | 'params' | 'query';
  schema: ZodType<T>;
}

export const validate =
  <T>({ schema, source = 'body' }: ValidateRequestPayload<T>) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const { fieldErrors } = result.error.flatten();
      const firstError = Object.values(fieldErrors as Record<string, string[]>)[0]?.[0];
      return next(new BadRequestError(firstError));
    }
    if (source === 'body') {
      req.body = result.data;
    }
    next();
  };
