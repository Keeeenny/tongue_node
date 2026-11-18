import { Request, Response, NextFunction } from "express";
import { checkString, checkNumber } from "./validationHelpers";
import { PostFields } from "../utils/types";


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
    const err: any = new Error("All fields are required.");
    err.statusCode = 400;
    throw err;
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
    const err: any = new Error("Bad request: Request body is missing or empty");
    err.statusCode = 400;
    throw err;
  }

  const keys = Object.keys(bodyData);

  for (const property of keys) {
    if (!allowedFields.includes(property)) {
      const err: any = new Error(`Bad request: Invalid field '${property}'`);
      err.statusCode = 400;
      throw err;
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
