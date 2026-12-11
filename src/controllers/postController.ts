import { Request, Response } from "express";
import { sendResponse } from "../responses/responseHandler";
import { postRepository } from "../repositories/postRepository";
import { Id } from "../utils/types";
import { validateNumber } from "../utils/validators";
import { notFound } from "../errors/AppError";

export const getPosts = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const posts = await postRepository.getAll();

  return sendResponse(res, 200, "Posts retrieved successfully", posts);
};

export const getStats = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  console.log("controller")
  const stats = await postRepository.getStats();

  return sendResponse(res, 200, "Posts retrieved successfully");
}

export const create = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const { user_id, title } = req.body;
  const postId = await postRepository.create(user_id, title);

  sendResponse(res, 201, "Post created successfully", { id: postId });
  return;
};

export const patch = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const id: Id = validateNumber(req.params.id);
  const title = req.body.title;

  const isPatched = await postRepository.patch(id, title);

  if (!isPatched) {
    throw notFound("Post");
  }

  sendResponse(res, 200, "Post updated successfully");
  return;
};

export const remove = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const id: Id = validateNumber(req.params.id);

  const deleted = await postRepository.delete(id);
  if (!deleted) {
    throw notFound("Post");
  }

  sendResponse(res, 200, "Post deleted successfully");
  return;
};
