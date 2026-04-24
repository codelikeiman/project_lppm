import { Response, NextFunction } from "express";
import { RoleName } from "@prisma/client";
import { verifyAccessToken } from "../utils/jwt";
import { sendError } from "../utils/response";
import { AuthRequest } from "../types";

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return sendError(res, "Unauthorized", 401);
  }

  const token = authHeader.split(" ")[1];
  try {
    req.user = verifyAccessToken(token);
    return next();
  } catch {
    return sendError(res, "Token invalid or expired", 401);
  }
};

export const authorize = (...roles: RoleName[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return sendError(res, "Unauthorized", 401);

    const hasRole = req.user.roles.some((r) => roles.includes(r));
    if (!hasRole)
      return sendError(res, "Forbidden: insufficient permissions", 403);

    return next();
  };
};
