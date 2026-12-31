import { Request, Response, NextFunction } from "express";
import {
  checkString,
  checkNumber,
  checkAllowedFields,
} from "./validationHelpers";
import { InteractionFields, InteractionType } from "../types/enums";
import { badRequest } from "../errors/AppError";

const INTERACTION_ALLOWED_FIELDS_CREATE = [
  InteractionFields.USER_ID,
  InteractionFields.POST_ID,
  InteractionFields.TYPE,
  InteractionFields.CONTENT,
];

export const create = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const bodyData = req.body;
  if (!req.body || !req.body.user_id || !req.body.post_id || !req.body.type) {
    throw badRequest("All fields are required.");
  }
  if (req.body.type == InteractionType.LIKE && req.body?.content?.trim()) {
    throw badRequest("Like can't have content.");
  }

  checkAllowedFields(bodyData, INTERACTION_ALLOWED_FIELDS_CREATE);
  checkValues(bodyData);
  checkTypeAndContent(bodyData);

  next();
};

export const patch = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const bodyData = req.body;
  const id = req.params.id;

  checkNumber(id, InteractionFields.ID);

  checkAllowedFields(bodyData, INTERACTION_ALLOWED_FIELDS_CREATE);
  checkString(bodyData[InteractionFields.CONTENT], InteractionFields.CONTENT);

  next();
};

export const remove = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const id = req.params.id;
  checkNumber(id, InteractionFields.ID);

  next();
};

function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === "";
}

function checkValues(bodyData: Record<string, unknown>): void {
  if (InteractionFields.USER_ID in bodyData) {
    checkNumber(bodyData[InteractionFields.USER_ID], InteractionFields.USER_ID);
  }
  if (InteractionFields.POST_ID in bodyData) {
    checkNumber(bodyData[InteractionFields.POST_ID], InteractionFields.POST_ID);
  }
}

function checkTypeAndContent(bodyData: Record<string, unknown>): void {
  const type = bodyData[InteractionFields.TYPE];
  const content = bodyData[InteractionFields.CONTENT];

  if (type !== InteractionType.LIKE && type !== InteractionType.COMMENT) {
    throw badRequest("Bad request: Type not valid");
  }
  if (type === InteractionType.LIKE && !isEmpty(content)) {
    throw badRequest("Bad request: A like cannot have content");
  }
  if (type === InteractionType.COMMENT) {
    checkString(content, InteractionFields.CONTENT);
  }
}
