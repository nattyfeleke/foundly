import type { MatchResult } from "@lost-found/shared";
import { AppError } from "../../lib/app-error.js";
import { prisma } from "../../lib/prisma.js";
import { toItemReport } from "../reports/report.mapper.js";
import { matchReports } from "./matcher.js";

function visibleMatches(reports: ReturnType<typeof toItemReport>[], minScore: number) {
  const lost = reports.filter((report) => report.type === "LOST");
  const found = reports.filter((report) => report.type === "FOUND");
  const matches: MatchResult[] = [];
  for (const lostReport of lost) {
    for (const foundReport of found) {
      const result = matchReports(lostReport, foundReport);
      if (result && result.score >= minScore) matches.push(result);
    }
  }
  return matches.sort((left, right) => right.score - left.score);
}

export async function listMatches(minScore: number) {
  const reports = (await prisma.report.findMany()).map(toItemReport);
  return visibleMatches(reports, minScore);
}

export async function listMatchesForReport(id: string, minScore: number) {
  const source = await prisma.report.findUnique({ where: { id } });
  if (!source) throw new AppError("Report not found", 404, "REPORT_NOT_FOUND");
  const sourceReport = toItemReport(source);
  const candidates = await prisma.report.findMany({ where: { type: source.type === "LOST" ? "FOUND" : "LOST" } });
  return candidates
    .map(toItemReport)
    .map((candidate) => matchReports(sourceReport, candidate))
    .filter((match): match is MatchResult => Boolean(match && match.score >= minScore))
    .sort((left, right) => right.score - left.score);
}
