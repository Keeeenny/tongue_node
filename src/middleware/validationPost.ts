import { Request, Response, NextFunction } from "express";
import { checkString, checkNumber } from "./validationHelpers";
import { PostFields } from "../utils/types";
import { badRequest } from "../errors/AppError";


const POST_ALLOWED_FIELDS_CREATE = [
  PostFields.USER_ID,
  PostFields.TITLE,
];

const POST_ALLOWED_FIELDS_PATCH = [
  PostFields.TITLE,
];



export const validateCreatePost = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (!req.body || !req.body.user_id || !req.body.title) {
    throw badRequest("All fields are required.")
  }

  validatePostFields(req.body, POST_ALLOWED_FIELDS_CREATE);

  next();
};

export const validatePatchPost = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const bodyData = req.body;
  const id = req.params.id;

  checkNumber(id, PostFields.ID);
  validatePostFields(bodyData, POST_ALLOWED_FIELDS_PATCH);

  next();
};

export const validateDeletePost = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const id = req.params.id;
  checkNumber(id, PostFields.ID);

  next();
};

function validatePostFields(
  bodyData: Record<string, unknown>,
  allowedFields: string[],
): void {
  if (
    !bodyData ||
    typeof bodyData !== "object" ||
    Object.keys(bodyData).length === 0
  ) {
    throw badRequest("Bad request: Request body is missing or empty")
  }

  const keys = Object.keys(bodyData);

  for (const property of keys) {
    if (!allowedFields.includes(property)) {
      throw badRequest(`Bad request: Invalid field '${property}'`)
    }

    if (property === PostFields.USER_ID) {
      checkNumber(bodyData[property], PostFields.USER_ID);
    }
    if (property === PostFields.ID) {
      checkNumber(bodyData[property], PostFields.ID);
    }
    if (property === PostFields.TITLE) {
      checkString(bodyData[property], PostFields.TITLE);
    }
  }
}
