import { Request } from "express";
import { RoleName } from "@prisma/client";

export interface JwtPayload {
  userId: number;
  email: string;
  roles: RoleName[];
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}
