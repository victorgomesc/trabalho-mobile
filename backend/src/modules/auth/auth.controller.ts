import { Request, Response } from "express";

import {
  LoginInput,
  RegisterInput,
} from "./auth.schema";

import { AuthService } from "./auth.service";
import {
  findSessionCookie,
  readSessionToken,
  requireWebOrigin,
  revokeSession,
  sessionCookie,
  sessionCookieOptions,
  verifySession,
} from "./session";

const authService = new AuthService();

export class AuthController {
  async register(
    request: Request<
      Record<string, string>,
      unknown,
      RegisterInput
    >,
    response: Response,
  ): Promise<void> {
    const user = await authService.register(
      request.body,
    );

    response.status(201).json({
      message: "Usuário cadastrado com sucesso",
      user,
    });
  }

  async login(
    request: Request<
      Record<string, string>,
      unknown,
      LoginInput
    >,
    response: Response,
  ): Promise<void> {
    response.set("Cache-Control", "no-store");
    const useCookie = request.get("X-Session-Mode") === "cookie";
    if (useCookie) requireWebOrigin(request);
    const { token, user, expiresAt } = await authService.login(request.body);

    if (useCookie) {
      response.cookie(sessionCookie, token, { ...sessionCookieOptions, expires: expiresAt });
    }

    response.status(200).json({
      message: "Login realizado com sucesso",
      user,
      ...(useCookie ? {} : { token }),
    });
  }

  async logout(request: Request, response: Response): Promise<void> {
    response.set("Cache-Control", "no-store");
    const session = verifySession(readSessionToken(request));
    if (session) await revokeSession(session);

    if (request.get("Authorization") === undefined && findSessionCookie(request)) {
      response.clearCookie(sessionCookie, sessionCookieOptions);
    }
    response.sendStatus(204);
  }
}
