export class AppError extends Error {
  public readonly statusCode: number;
  //decide if we want to keep data
  constructor(statusCode: number, message: string = "Something went wrong") {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

export const notFound = (what: string) => new AppError(404, `${what} not found`);
export const conflict = (msg: string) => new AppError(409, msg);
export const badRequest = (msg: string) => new AppError(400, msg);
