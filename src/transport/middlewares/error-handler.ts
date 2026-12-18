import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../../shared/errors.js";

// middleware, який перехоплює помилки з роутів та інших middleware
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  // помилкв валідації вхідних даних 
  if (error instanceof ZodError) {
    res.status(400).json({
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      issues: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  // перевырка помилки на наявність у AppError
  if (error instanceof AppError) {
    res
      .status(error.statusCode)
      .json({ code: error.code, message: error.message });
    return;
  }

  // перевіряємо помилки зі сторони клієнта та повертаємо користувачу помилку
  const status = (error as { status?: number }).status;
  if (status && status >= 400 && status < 500) {
    res.status(status).json({ code: "BAD_REQUEST", message: "Bad request" });
    return;
  }

  // якщо помилки немає в AppError, виводимо INTERNAL_ERROR
  console.error(error);
  res
    .status(500)
    .json({ code: "INTERNAL_ERROR", message: "Internal server error" });
};