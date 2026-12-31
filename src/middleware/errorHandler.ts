import { Request, Response, NextFunction } from "express";
import { sendResponse } from "../responses/responseHandler";
import { AppError, conflict, badRequest } from "../errors/AppError";

const mapDbError = (err: any): AppError | null => {
  switch (err?.code) {
    case "ER_DUP_ENTRY":
      return conflict("Resource already exists")
    case "ER_NO_REFERENCED_ROW_2":
      return new AppError(422, "Referenced resource does not exist");
    case "ER_DATA_TOO_LONG":
      return badRequest("A field exceeds its maximum length");
    default:
      return null;
  }
};

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const appErr =
    err instanceof AppError ? err : mapDbError(err) ?? null;

  if (appErr) {
    console.error("Status code: ", appErr.statusCode, "messagge: ", appErr.message);
    sendResponse(res, appErr.statusCode,appErr.message);
    return;
  }

  const status = (err as any)?.status;
  if (status === 400 || status === 413) {
    console.error(status, "Invalid request body");
    sendResponse(res, status, "Invalid request body");
    return;
  }

  console.error("Unexpected error:", err);
  sendResponse(res, 500, "Internal server error");
};
