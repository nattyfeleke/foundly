import type { NextFunction, Request, Response } from "express";
import type { CreateReportInput, ReportListQuery } from "@lost-found/shared";
import { createReport, getReport, listReports } from "./report.service.js";
import { listMatchesForReport } from "../matching/match.service.js";

export async function create(request: Request, response: Response, next: NextFunction) {
  try {
    const report = await createReport(request.body as CreateReportInput);
    response.status(201).json({ success: true, data: report, message: "Report submitted successfully" });
  } catch (error) { next(error); }
}

export async function list(request: Request, response: Response, next: NextFunction) {
  try {
    const reports = await listReports(request.query as unknown as ReportListQuery);
    response.json({ success: true, data: reports });
  } catch (error) { next(error); }
}

export async function getOne(request: Request, response: Response, next: NextFunction) {
  try {
    const report = await getReport(request.params.id!);
    response.json({ success: true, data: report });
  } catch (error) { next(error); }
}

export async function matches(request: Request, response: Response, next: NextFunction) {
  try {
    const results = await listMatchesForReport(request.params.id!, Number(request.query.minScore ?? 40));
    response.json({ success: true, data: results });
  } catch (error) { next(error); }
}
