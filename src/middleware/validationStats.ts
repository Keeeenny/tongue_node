import { Request, Response, NextFunction } from "express";
import { checkString } from "./validationHelpers";
import { badRequest } from "../errors/AppError";

import { StatsFields, DATE_FILTERS } from "../types/enums";
import { queryParams } from "../types/types";

const ALLOWED_DATE_FILTERS = new Set<string>(Object.values(DATE_FILTERS));

const SINGLE_DATE_FILTERS = new Set<DATE_FILTERS>([
  DATE_FILTERS.BEFORE,
  DATE_FILTERS.AFTER,
  DATE_FILTERS.ON,
]);

export const getStats = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const params: queryParams = req.query;
  for (const [field, value] of Object.entries(params)) {
    // validate value If CHECKER == field
    // if not ignore it
    CHECKERS.get(field as StatsFields)?.(value);
  }

  validateDateRange(
    "interaction",
    params.intDateFilter as DATE_FILTERS | undefined,
    params.intDate as DATE_FILTERS | undefined,
    params.intDateTo as DATE_FILTERS | undefined,
  );
  validateDateRange(
    "post",
    params.postDateFilter as DATE_FILTERS | undefined,
    params.postDate  as DATE_FILTERS | undefined,
    params.postDateTo  as DATE_FILTERS | undefined,
  );
  console.log("repository")

  next();
};

const CHECKERS = new Map<StatsFields, (value: unknown) => void>([
  [StatsFields.POST_DATE, isDateValid],
  [StatsFields.POST_DATE_TO, isDateValid],
  [StatsFields.POST_DATE_FILTER, checkFilters],
  [StatsFields.INTERACTION_DATE, isDateValid],
  [StatsFields.INTERACTION_DATE_TO, isDateValid],
  [StatsFields.INTERACTION_DATE_FILTER, checkFilters],
  [
    StatsFields.INTERACTION_CITY,
    (value) => checkString(value, StatsFields.INTERACTION_CITY),
  ],
]);

function checkFilters(params: unknown): void {
  if (
    typeof params !== "string" ||
    !ALLOWED_DATE_FILTERS.has(params)
  ) {
    throw badRequest(`Invalid date filter '${params}'`);
  }
}

function isDateValid(value: unknown): void {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw badRequest("Invalid date format. Expected format: YYYY-MM-DD");
  }
}

function validateDateRange(
  label: string,
  filter: string | undefined,
  date: string | undefined,
  dateTo: string | undefined,
): void {
  if (!filter) return;

  if (filter === DATE_FILTERS.BETWEEN) {
    if (!date || !dateTo) {
      throw badRequest(
        `When ${label} filter is 'between', both date query parameters are required.`,
      );
    }
    return;
  }

  if (SINGLE_DATE_FILTERS.has(filter as DATE_FILTERS)) {
    if (!date) {
      throw badRequest(
        `When ${label} filter is '${filter}', the date parameter is required.`,
      );
    }
    if (dateTo) {
      throw badRequest(
        `When ${label} filter is '${filter}', only a single date parameter is allowed.`,
      );
    }
  }
}
