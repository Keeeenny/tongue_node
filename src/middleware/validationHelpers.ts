import { badRequest } from "../errors/AppError";
import { validateString, validateNumber } from "../utils/validators";


export function checkString(value: unknown, field: string): void {
  const isStringValid: boolean = validateString(value);
  if (!isStringValid) {
    throw badRequest(`Bad request: ${field} is not a string or is empty`)
  }
}

export function checkNumber(value: unknown, field: string): void {
  const isNumberValid: boolean = !isNaN(validateNumber(value));

  if (!isNumberValid) {
    throw badRequest(`Bad request: ${field} is not a valid positive integer`)
  }
}