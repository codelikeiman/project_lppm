import { Response } from "express";
import { ApiResponse } from "../types";

export const sendSuccess = <T>(
  res: Response,
  message: string,
  data?: T,
  statusCode = 200,
  meta?: ApiResponse["meta"],
) => {
  return res.status(statusCode).json({ success: true, message, data, meta });
};

export const sendError = (
  res: Response,
  message: string,
  statusCode = 400,
  errors?: unknown,
) => {
  return res.status(statusCode).json({ success: false, message, errors });
};
