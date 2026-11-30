import { Request, Response, NextFunction } from "express";
import { checkString, checkNumber } from "./validationHelpers";
import { InteractionFields } from "../utils/types";
import { InteractionType } from "../utils/types";
import { badRequest } from "../errors/AppError";

const INTERACTION_ALLOWED_FIELDS_CREATE = [
  InteractionFields.USER_ID,
  InteractionFields.POST_ID,
  InteractionFields.TYPE,
  InteractionFields.CONTENT,
];

const INTERACTION_ALLOWED_FIELDS_PATCH = [InteractionFields.CONTENT];

export const validateCreateInteraction = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (!req.body || !req.body.user_id || !req.body.post_id || !req.body.type) {
    throw badRequest("All fields are required.");
  }
  validateInteractionFields(req.body, INTERACTION_ALLOWED_FIELDS_CREATE);
  next();
};

export const validatePatchInteraction = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const bodyData = req.body;
  const id = req.params.id;

  checkNumber(id, InteractionFields.ID);
  if (req.body.type === InteractionType.LIKE) {
    throw badRequest("Can't patch like's content.");
  }
  validateInteractionFields(bodyData, INTERACTION_ALLOWED_FIELDS_PATCH);

  next();
};

export const validateDeleteInteraction = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const id = req.params.id;
  checkNumber(id, InteractionFields.ID);

  next();
};

function isEmpty (value: unknown): boolean {
  return value === undefined || value === null || value === "";
}

function validateInteractionFields(
  bodyData: Record<string, unknown>,
  allowedFields: string[],
): void {
  if (
    !bodyData ||
    typeof bodyData !== "object" ||
    Object.keys(bodyData).length === 0
  ) {
    throw badRequest("Bad request: Request body is missing or empty");
  }

  for (const property of Object.keys(bodyData)) {
    if (!allowedFields.includes(property)) {
      throw badRequest(`Bad request: Invalid field '${property}'`);
    }

    if (property === InteractionFields.USER_ID) {
      checkNumber(bodyData[property], InteractionFields.USER_ID);
    }
    if (property === InteractionFields.POST_ID) {
      checkNumber(bodyData[property], InteractionFields.POST_ID);
    }
  }

  const type = bodyData[InteractionFields.TYPE];
  const content = bodyData[InteractionFields.CONTENT];

  if (type === undefined) return;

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
