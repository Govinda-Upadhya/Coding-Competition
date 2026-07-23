import "express";

declare global {
  namespace Express {
    interface Request {
      Id?: string;
    }
  }
}
