import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

export function validate(schema: ZodType, source: "body" | "query" | "params") {
  return (request: Request, _response: Response, next: NextFunction) => {
    const parsed = schema.parse(request[source]);
    Object.defineProperty(request, source, { value: parsed, writable: true });
    next();
  };
}
