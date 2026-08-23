import { Router } from "express";
import { matchesQuerySchema } from "@lost-found/shared";
import { validate } from "../../middleware/validate.js";
import * as controller from "./match.controller.js";

export const matchRouter = Router();
matchRouter.get("/", validate(matchesQuerySchema, "query"), controller.list);
