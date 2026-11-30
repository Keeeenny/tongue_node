import { Request, Response, NextFunction } from "express";
import { sendResponse } from "../responses/responseHandler";
import { AppError, conflict, badRequest } from "../errors/AppError";

// export const errorHandler = (
//   err: any,
//   req: Request,
//   res: Response,
//   next: NextFunction,
// ): void => {
//   let statusCode = err.statusCode || 500;
//   let message = "Internal server Error";

//   //Name duplicate error
//   if (err.code === "ER_DUP_ENTRY") {
//     statusCode = 409;
//     message = "Bad request: This resource already exists (e.g. nickname taken)";
//   }

//   if (err.code === "ER_NO_REFERENCED_ROW_2") {
//     statusCode = 422;
//     message = "Bad request: This resource does not exist (e.g. user not found)";
//   }

//   if (statusCode === 500) {
//     //log da cancellare
//     console.log("Unexpected error:", err);
//     sendResponse(res, statusCode, message);
//     return;
//   }

//   console.log(message);
//   sendResponse(res, statusCode, message);
// };

// src/middleware/errorHandler.ts



const mapDbError = (err: any): AppError | null => {
  switch (err?.code) {
    case "ER_DUP_ENTRY":
      return conflict("Resource already exists")
    case "ER_NO_REFERENCED_ROW_2":
      return new AppError(422, "Referenced resource does not exist");
    case "ER_DATA_TOO_LONG":
      return new AppError(400, "A field exceeds its maximum length");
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

  // Errori di body-parser (JSON malformato, payload troppo grande)
  const status = (err as any)?.status;
  if (status === 400 || status === 413) {
    console.error(status, "Invalid request body");
    sendResponse(res, status, "Invalid request body");
    return;
  }

  console.error("Unexpected error:", err);
  sendResponse(res, 500, "Internal server error"); // mai err.message qui
};
