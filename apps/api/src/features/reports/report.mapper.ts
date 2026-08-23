import type { Report } from "@prisma/client";
import type { ItemReport, ReportCategory, ReportType } from "@lost-found/shared";

export function toItemReport(report: Report): ItemReport {
  return {
    id: report.id,
    type: report.type as ReportType,
    title: report.title,
    description: report.description,
    category: report.category as ReportCategory,
    color: report.color,
    location: report.location,
    occurredAt: report.occurredAt?.toISOString() ?? null,
    createdAt: report.createdAt.toISOString(),
  };
}
