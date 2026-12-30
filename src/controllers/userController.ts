import { Request, Response } from "express";
import { userRepository } from "../repositories/userRepository";
import { Id } from "../types/types";
import { sendResponse } from "../responses/responseHandler";
import { validateNumber } from "../utils/validators";
import { notFound } from "../errors/AppError";
import { UserFields } from "../types/enums";
import { patchUserParams } from "../types/types";

export const getUsers = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const users = await userRepository.getAll();

  return sendResponse(res, 200, "Users retrieved successfully", users);
};

export const create = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const { nickname, age, city } = req.body;

  const userId = await userRepository.create(nickname, age, city);

  sendResponse(res, 201, "User created successfully", { id: userId });
  return;
};

export const patch = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const data: patchUserParams = req.body;
  const id: Id = validateNumber(req.params.id);
  for (const key in data) {
    if (key === UserFields.NICKNAME || key === UserFields.CITY) {
      const value = data[key] as string;
      data[key] = value.trim();
    }
  }

  const updated = await userRepository.patch(id, data);

  if (!updated) {
    throw notFound("User");
  }

  sendResponse(res, 200, "User updated successfully");
  return;
};

export const remove = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const id: Id = validateNumber(req.params.id);

  const deleted = await userRepository.delete(id);

  if (!deleted) {
    throw notFound("User");
  }

  sendResponse(res, 200, "User deleted successfully");
  return;
};
