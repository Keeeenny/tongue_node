import { Request, Response } from "express";
import { interactionRepository } from "../repositories/interactionRepository";
import { Id, intCreateParams } from "../types/types";
import { sendResponse } from "../responses/responseHandler";
import { validateNumber } from "../utils/validators";
import { notFound } from "../errors/AppError";

export const getInteractions = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const interactions = await interactionRepository.getAll();

  return sendResponse(
    res,
    200,
    "Interactions retrieved successfully",
    interactions,
  );
};

export const create = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const data: intCreateParams = req.body;

  const id = await interactionRepository.create(data);

  sendResponse(res, 201, "Interaction created successfully", { id: id });
  return;
};

export const patch = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const id: Id = validateNumber(req.params.id);
  const content = req.body.content;
  
  const isPatched = await interactionRepository.patch(id, content);

  if (!isPatched) {
    throw notFound("Interaction");
  }

  sendResponse(res, 200, "Interaction updated successfully");
  return;
};

export const remove = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const id: Id = validateNumber(req.params.id);

  const deleted = await interactionRepository.delete(id);
  if (!deleted) {
    throw notFound("Interaction");
  }

  sendResponse(res, 200, "Interaction deleted successfully");
  return;
};
