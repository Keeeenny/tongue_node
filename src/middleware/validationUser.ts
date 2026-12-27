import { Request, Response, NextFunction } from "express";
import { validateNumber } from "../utils/validators";
import {
  checkString,
  checkNumber,
  checkAllowedFields,
} from "./validationHelpers";
import { UserFields } from "../types/enums";
import { AppError, badRequest } from "../errors/AppError";
import { REFUSED } from "node:dns";

const MIN_AGE = 16;
const MAX_AGE = 120;

const USER_ALLOWED_FIELDS = [
  UserFields.NICKNAME,
  UserFields.AGE,
  UserFields.CITY,
];

export const create = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const bodyData = req.body;
  if (
    !req.body ||
    !req.body.nickname ||
    req.body.age === undefined ||
    req.body.age === null ||
    !req.body.city
  ) {
    throw badRequest("All fields are required.");
  }
  checkAllowedFields(bodyData, USER_ALLOWED_FIELDS);
  checkValues(bodyData);
  checkAge(req.body.age);

  next();
};

export const patch = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const bodyData = req.body;
  const id = req.params.id;

  checkNumber(id, UserFields.ID);
  checkAllowedFields(bodyData, USER_ALLOWED_FIELDS);
  checkValues(bodyData);
  if (req.body.age !== undefined) {
    checkAge(req.body.age);
  }

  next();
};

export const remove = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const id = req.params.id;
  checkNumber(id, UserFields.ID);

  next();
};

function checkAge(value: number): void {
  const age = validateNumber(value);

  if (age < MIN_AGE || age > MAX_AGE) {
    throw badRequest(
      `Bad request: Age must be between ${MIN_AGE} and ${MAX_AGE}`,
    );
  }
}

function checkValues(bodyData: Record<string, unknown>): void {
  if (UserFields.AGE in bodyData) {
    checkNumber(bodyData[UserFields.AGE], UserFields.AGE);
  }
  if (UserFields.NICKNAME in bodyData) {
    checkString(bodyData[UserFields.NICKNAME], UserFields.NICKNAME);
  }
  if (UserFields.CITY in bodyData) {
    checkString(bodyData[UserFields.CITY], UserFields.CITY);
  }
}
