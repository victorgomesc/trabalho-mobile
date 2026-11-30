import { prisma } from "../../config/database";
import { AppError } from "../../shared/errors/AppError";

export class UsersService {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        balance: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError("Sessão inválida", 401);
    }

    return user;
  }
}
