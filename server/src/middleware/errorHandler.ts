import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/errors";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        code: "VALIDATION_FAILED",
        message: "Invalid input",
        details: err.issues.map((i) => ({ field: i.path.map(String).join("."), message: i.message })),
      },
    });
    return;
  }
  if (err instanceof AppError) {
    res.status(err.status).json({ 
            error: { code: err.code, message: err.message } 
        });
    return;
  }
  console.error(err);
  res.status(500).json({ 
      error: { code: "INTERNAL", message: "Something went wrong" } 
  });
};