import { Id } from "../types/types";


export const validateString = (value: unknown): value is string => {
  return typeof value === "string" && value.trim().length > 0;
};


export const validateNumber = (value: unknown): number => {
  const parseNumber = Number(value)

  if (!Number.isInteger(parseNumber) || parseNumber <= 0){
    return NaN;
  }

  return parseNumber
};

