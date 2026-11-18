import { Request, Response } from "express";
import { sendResponse } from "../responses/responseHandler";
import { postRepository } from "../repositories/postRepository";
import { Id } from "../utils/types";
import { validateNumber } from "../utils/validators";

export const getPosts = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const posts = await postRepository.getAll();

  return sendResponse(res, 200, "Posts retrieved successfully", posts);
};

export const createPost = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const { user_id, title } = req.body;
  const postId = await postRepository.create(user_id, title);

  if (!postId) {
    const err: any = new Error("Failed to create the post");
    err.statusCode = 500;
    throw err;
  }

  sendResponse(res, 201, "Post created successfully", { id: postId });
  return;
};

export const patchPost = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const id: Id = validateNumber(req.params.id);
  const title = req.body.title;

  const isPatched = await postRepository.patch(id, title);

  if (!isPatched) {
    const err: any = new Error("Failed to update the post");
    err.statusCode = 500;
    throw err;
  }

  sendResponse(res, 200, "Post updated successfully");
  return;
};

export const deletePost = async (
  req: Request,
  res: Response,
): Promise<Response | void> => {
  const id: Id = validateNumber(req.params.id);

  await doPostExists(id);

  await postRepository.delete(id);

  sendResponse(res, 200, "Post deleted successfully");
  return;
};

async function doPostExists(id: number): Promise<void> {
  const post = await postRepository.findById(id);
  if (!post) {
    const err: any = new Error(`Post does not exist.`);
    err.statusCode = 404;
    throw err;
  }
}
