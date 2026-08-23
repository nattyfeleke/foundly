import { Router } from "express";
import { z } from "zod";
import { createReportSchema, matchesQuerySchema, reportListQuerySchema } from "@lost-found/shared";
import { validate } from "../../middleware/validate.js";
import * as controller from "./report.controller.js";

export const reportRouter = Router();
const idSchema = z.object({ id: z.string().cuid() });

reportRouter.post("/", validate(createReportSchema, "body"), controller.create);
reportRouter.get("/", validate(reportListQuerySchema, "query"), controller.list);
reportRouter.get("/:id/matches", validate(idSchema, "params"), validate(matchesQuerySchema, "query"), controller.matches);
reportRouter.get("/:id", validate(idSchema, "params"), controller.getOne);
