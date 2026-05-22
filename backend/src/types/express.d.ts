import type { TokenPayload } from '../utility/generateTokens.js';

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
      file?: Express.Multer.File;
    }
  }
}

export type TypedRequest<TBody = unknown, TParams = unknown, TQuery = unknown> = Express.Request & {
  body: TBody;
  params: TParams & Record<string, string>;
  query: TQuery & Record<string, string>;
};
