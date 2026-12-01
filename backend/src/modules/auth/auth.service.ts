import bcrypt from "bcryptjs";

import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";
import { issueSession } from "./session";

import {
  LoginInput,
  RegisterInput,
} from "./auth.schema";

export class AuthService {
  async register(data: RegisterInput) {
    const existingUser = await prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (existingUser) {
      throw new AppError("E-mail já cadastrado", 409);
    }

    const passwordHash = await bcrypt.hash(
      data.password,
      12,
    );

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        balance: true,
        createdAt: true,
      },
    });

    return user;
  }

  async login(data: LoginInput) {
    const user = await prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (!user) {
      throw new AppError("E-mail ou senha inválidos", 401);
    }

    const passwordMatches = await bcrypt.compare(
      data.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new AppError("E-mail ou senha inválidos", 401);
    }

    return {
      ...issueSession(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        balance: user.balance,
        createdAt: user.createdAt,
      },
    };
  }
}
