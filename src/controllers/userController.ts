import { Request, Response } from "express";
import { userRepository } from "../repositories/userRepository";
import { UserFields, Id } from "../utils/types";
import { sendResponse } from "../responses/responseHandler";
import { validateNumber } from "../utils/validators";
import { notFound } from "../errors/AppError";

export const getUsers = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const users = await userRepository.getAll();

  return sendResponse(res, 200, "Users retrieved successfully", users);
};

export const createUser = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const { nickname, age, city } = req.body;

  const userId = await userRepository.create(nickname, age, city);

  sendResponse(res, 201, "User created successfully", { id: userId });
  return;
};

export const patchUser = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const bodyData = req.body;
  const id: Id = validateNumber(req.params.id);
  const updates = [];
  const values = [];

  for (const key in bodyData) {
    updates.push(`${key} = ?`);
    let value = bodyData[key];

    if (key == "nickname" || key == "city") {
      value = value.trim();
    }
    values.push(value);
  }

  const updated = await userRepository.patch(id, updates, values);

  if (!updated) {
    throw notFound("User")
  }

  sendResponse(res, 200, "User updated successfully");
  return;
};

export const deleteUser = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const id: Id = validateNumber(req.params.id);

  const deleted = await userRepository.delete(id);

  if (!deleted) {
    throw notFound("User")
  }

  sendResponse(res, 200, "User deleted successfully");
  return;
};

