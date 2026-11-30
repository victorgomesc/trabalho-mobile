import { createHash, randomUUID } from "node:crypto";
import type { CookieOptions, Request } from "express";
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";

import { prisma } from "../../config/database";
import { env } from "../../config/env";
import { AppError } from "../../shared/errors/AppError";

const secure = env.NODE_ENV === "production";
export const sessionCookie = secure ? "__Host-investflow_session" : "investflow_session";
export const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure,
  sameSite: "lax",
  path: "/",
};

const webOrigins = new Set(
  (env.WEB_ORIGINS ?? (secure ? "" : "http://localhost:8081"))
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

export function isWebOriginAllowed(origin: string | undefined): boolean {
  return origin !== undefined && webOrigins.has(origin);
}

export function requireWebOrigin(request: Request): void {
  if (!isWebOriginAllowed(request.get("Origin"))) {
    throw new AppError("Origem web não autorizada.", 403);
  }
}

export function findSessionCookie(request: Request): string | undefined {
  const prefix = `${sessionCookie}=`;
  return request.get("Cookie")?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(prefix))?.slice(prefix.length);
}

export function readSessionToken(request: Request): string | undefined {
  const authorization = request.get("Authorization");
  if (authorization !== undefined) return /^Bearer (\S+)$/i.exec(authorization)?.[1];

  const cookie = findSessionCookie(request);
  if (cookie && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    requireWebOrigin(request);
  }
  return cookie;
}

export function issueSession(userId: string) {
  const token = jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    jwtid: randomUUID(),
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
  const { exp } = jwt.decode(token) as JwtPayload & { exp: number };
  return { token, expiresAt: new Date(exp * 1000) };
}

export function verifySession(token: string | undefined) {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
    if (typeof payload !== "string" && payload.sub && typeof payload.exp === "number") {
      return {
        userId: payload.sub,
        expiresAt: new Date(payload.exp * 1000),
        tokenHash: createHash("sha256").update(token).digest("hex"),
      };
    }
  } catch {
    // JWT inválido ou expirado.
  }
  return null;
}

export async function isSessionRevoked(tokenHash: string): Promise<boolean> {
  return Boolean(await prisma.revokedSession.findUnique({
    where: { tokenHash },
    select: { tokenHash: true },
  }));
}

export async function revokeSession({ tokenHash, expiresAt }: NonNullable<ReturnType<typeof verifySession>>) {
  await prisma.$transaction([
    prisma.revokedSession.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
    prisma.revokedSession.createMany({
      data: { tokenHash, expiresAt },
      skipDuplicates: true,
    }),
  ]);
}
