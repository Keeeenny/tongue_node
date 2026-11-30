import { Request, Response } from "express";
import { interactionRepository } from "../repositories/interactionRepository";
import { Id, InteractionParam } from "../utils/types";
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

export const createInteraction = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const { user_id, post_id, type, content } = req.body;
  const entries: Array<[string, InteractionParam]> = [];

  Object.entries({ user_id, post_id, type, content }).forEach(
    ([key, value]) => {
      if (value !== undefined) {
        entries.push([key, value]);
      }
    },
  );

  const columns = entries.map(([key]) => key);
  const values = entries.map(([, value]) => value);

  const id = await interactionRepository.create(columns, values);

  sendResponse(res, 201, "Interaction created successfully", { id: id });
  return;
};

export const patchInteraction = async (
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

export const deleteInteraction = async (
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
