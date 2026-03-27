import { BadRequestError } from '../utility/apiError.js';

export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const { fieldErrors } = result.error.flatten();
      console.log(fieldErrors);
      const firstError = Object.values(fieldErrors)[0]?.[0];
      return next(new BadRequestError(firstError));
    }
    if (source === 'body') {
      req.body = result.data;
    }
    next();
  };
