import type { RequestHandler } from "express";

import {
  isSessionRevoked,
  readSessionToken,
  sessionCookie,
  sessionCookieOptions,
  verifySession,
} from "../modules/auth/session";
import { AppError } from "../shared/errors/AppError";

export const auth: RequestHandler<any, any, any, any> = async (request, response, next) => {
  response.set("Cache-Control", "no-store");
  const token = readSessionToken(request);
  const session = verifySession(token);

  if (!session || await isSessionRevoked(session.tokenHash)) {
    if (token && request.get("Authorization") === undefined) {
      response.clearCookie(sessionCookie, sessionCookieOptions);
    }
    throw new AppError("Sessão inválida ou expirada", 401);
  }

  request.user = { id: session.userId };
  next();
};
