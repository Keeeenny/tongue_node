import { Request, Response, NextFunction } from "express";
import { notFound } from "../errors/AppError";

export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  next(notFound("Route"));
};