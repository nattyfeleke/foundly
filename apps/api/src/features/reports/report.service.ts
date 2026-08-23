import { Prisma } from "@prisma/client";
import type { CreateReportInput, ReportListQuery } from "@lost-found/shared";
import { AppError } from "../../lib/app-error.js";
import { prisma } from "../../lib/prisma.js";
import { reportFingerprint } from "./report-fingerprint.js";
import { toItemReport } from "./report.mapper.js";

export async function createReport(input: CreateReportInput) {
  try {
    const report = await prisma.report.create({
      data: {
        ...input,
        color: input.color ?? null,
        location: input.location ?? null,
        occurredAt: input.occurredAt ? new Date(input.occurredAt) : null,
        fingerprint: reportFingerprint(input),
      },
    });
    return toItemReport(report);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError(
        "This looks like a report that was already submitted",
        409,
        "DUPLICATE_REPORT",
      );
    }
    throw error;
  }
}

export async function listReports(options: ReportListQuery) {
  const where: Prisma.ReportWhereInput = {
    ...(options.type ? { type: options.type } : {}),
    ...(options.category ? { category: options.category } : {}),
    ...(options.search
      ? {
          OR: [
            { title: { contains: options.search } },
            { description: { contains: options.search } },
            { color: { contains: options.search } },
            { location: { contains: options.search } },
          ],
        }
      : {}),
  };
  const reports = await prisma.report.findMany({
    where,
    orderBy: { createdAt: options.sort === "oldest" ? "asc" : "desc" },
  });
  return reports.map(toItemReport);
}

export async function getReport(id: string) {
  const report = await prisma.report.findUnique({ where: { id } });
  if (!report) throw new AppError("Report not found", 404, "REPORT_NOT_FOUND");
  return toItemReport(report);
}
