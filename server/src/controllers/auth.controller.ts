import type { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { prisma } from "../config/database.js";
import { generateToken, type UserPayload } from "../utils/jwt.js";
import { createSuccessResponse } from "../utils/apiResponse.js";
import { loginSchema } from "../dtos/auth.validate.js";
import { validateInput } from "../utils/validation.js";
import { AppError } from "../utils/AppError.js";
import { mapUserRoles, verifyPassword } from "../utils/auth.utils.js";
import type { LoginResult, UserProfileResult } from "../interfaces/auth.js";

export const loginController = asyncHandler(
  async (req: Request, res: Response) => {
    const { email, password } = validateInput(loginSchema, req.body);

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        userRoles: { include: { role: true } },
      },
    });

    if (!user || !(await verifyPassword(password, user.password))) {
      throw new AppError("Email atau password salah", 401);
    }

    const roles = mapUserRoles(user.userRoles);

    const token = generateToken(
      { userId: user.id, email: user.email, roles },
      process.env.JWT_SECRET!
    );

    const result: LoginResult = {
      token,
      user: { email: user.email, roles },
    };

    res.json(createSuccessResponse("Login berhasil", result));
  }
);

export const meController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        userRoles: { include: { role: true } },
      },
    });

    if (!user) {
      throw new AppError("User tidak ditemukan", 404);
    }

    const result: UserProfileResult = {
      email: user.email,
      roles: mapUserRoles(user.userRoles),
      profile: user.profile
        ? {
            fullName: user.profile.fullName,
            department: user.profile.department,
            ...(user.profile.phoneNumber && {
              phoneNumber: user.profile.phoneNumber,
            }),
            ...(user.profile.address && { address: user.profile.address }),
            ...(user.profile.position && { position: user.profile.position }),
          }
        : null,
    };

    res.json(createSuccessResponse("Info user berhasil diambil", result));
  }
);
