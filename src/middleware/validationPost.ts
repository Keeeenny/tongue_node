import { Request, Response, NextFunction } from "express";
import { checkString, checkNumber } from "./validationHelpers";
import { PostFields } from "../utils/types";
import { UserFields } from "../utils/types";
import { InteractionFields } from "../utils/types";
import { badRequest } from "../errors/AppError";

const POST_ALLOWED_FIELDS_CREATE = [PostFields.USER_ID, PostFields.TITLE];
const POST_ALLOWED_FIELDS_PATCH = [PostFields.TITLE];
const STATS_ALLOWED_FIELDS = [PostFields.CREATED_AT, UserFields.CITY, InteractionFields.CREATED_AT]

export const getStats = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  //
  //
  //
  const data = req.body
  console.log("validation")
  console.log(data)
  next()
};

export const create = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (
    !req.body ||
    req.body.user_id === undefined ||
    req.body.user_id === null ||
    !req.body.title
  ) {
    throw badRequest("All fields are required.");
  }

  validatePostFields(req.body, POST_ALLOWED_FIELDS_CREATE);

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
  validatePostFields(bodyData, POST_ALLOWED_FIELDS_PATCH);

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

function validatePostFields(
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

  // function

  const keys = Object.keys(bodyData);

  for (const property of keys) {
    if (!allowedFields.includes(property)) {
      throw badRequest(`Bad request: Invalid field '${property}'`);
    }

    if (property === PostFields.USER_ID) {
      checkNumber(bodyData[property], PostFields.USER_ID);
    }
    if (property === PostFields.TITLE) {
      checkString(bodyData[property], PostFields.TITLE);
    }
  }
}
