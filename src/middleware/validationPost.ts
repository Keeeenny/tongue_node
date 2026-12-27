import { Request, Response, NextFunction } from "express";
import { 
  checkString, 
  checkNumber, 
  checkAllowedFields } from "./validationHelpers";
import { PostFields } from "../types/enums";
import { badRequest } from "../errors/AppError";

const POST_ALLOWED_FIELDS_CREATE = [PostFields.USER_ID, PostFields.TITLE];
const POST_ALLOWED_FIELDS_PATCH = [PostFields.TITLE];


export const create = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const bodyData = req.body;
  if (
    !bodyData ||
    bodyData.user_id === undefined ||
    bodyData.user_id === null ||
    !bodyData.title
  ) {
    throw badRequest("All fields are required.");
  }

  checkAllowedFields(bodyData, POST_ALLOWED_FIELDS_CREATE);
  checkValues(bodyData);

  next();
};

export const patch = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const bodyData = req.body;
  const id = req.params.id;

  checkNumber(id, PostFields.ID);
  checkAllowedFields(bodyData, POST_ALLOWED_FIELDS_PATCH);
  checkValues(bodyData);

  next();
};

export const remove = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const id = req.params.id;
  checkNumber(id, PostFields.ID);

  next();
};


function checkValues(bodyData: Record<string, unknown>): void {
  if (PostFields.USER_ID in bodyData) {
    checkNumber(bodyData[PostFields.USER_ID], PostFields.USER_ID);
  }
  if (PostFields.TITLE in bodyData) {
    checkString(bodyData[PostFields.TITLE], PostFields.TITLE);
  }
}

