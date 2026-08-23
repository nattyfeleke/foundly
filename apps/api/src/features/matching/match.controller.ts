import type { NextFunction, Request, Response } from "express";
import { listMatches } from "./match.service.js";

export async function list(request: Request, response: Response, next: NextFunction) {
  try {
    const matches = await listMatches(Number(request.query.minScore ?? 40));
    response.json({ success: true, data: matches });
  } catch (error) { next(error); }
}
