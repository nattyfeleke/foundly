import { z } from "zod";

export const reportTypes = ["LOST", "FOUND"] as const;
export const reportCategories = [
  "Electronics",
  "Bags",
  "Clothing",
  "Keys",
  "Documents",
  "Accessories",
  "Other",
] as const;

export const reportTypeSchema = z.enum(reportTypes);
export const reportCategorySchema = z.enum(reportCategories);

const optionalShortText = z
  .string()
  .trim()
  .max(120)
  .optional()
  .transform((value) => value || undefined);

export const createReportSchema = z
  .object({
    type: reportTypeSchema,
    title: z.string().trim().min(2, "Item name must be at least 2 characters").max(100),
    category: reportCategorySchema,
    description: z
      .string()
      .trim()
      .min(5, "Description must be at least 5 characters")
      .max(1000),
    color: optionalShortText,
    location: optionalShortText,
    occurredAt: z
      .string()
      .datetime({ offset: true, message: "Date and time must include a valid timezone" })
      .optional()
      .transform((value) => value || undefined),
  })
  .strict();

export const reportSortValues = ["latest", "oldest"] as const;

export const reportListQuerySchema = z
  .object({
    type: reportTypeSchema.optional(),
    category: reportCategorySchema.optional(),
    search: z
      .string()
      .trim()
      .max(100, "Search must be 100 characters or fewer")
      .optional()
      .transform((value) => value || undefined),
    sort: z.enum(reportSortValues).default("latest"),
  })
  .strict();

export const matchesQuerySchema = z.object({
  minScore: z.coerce.number().min(0).max(100).default(40),
});

export type ReportType = z.infer<typeof reportTypeSchema>;
export type ReportCategory = z.infer<typeof reportCategorySchema>;
export type CreateReportInput = z.infer<typeof createReportSchema>;
export type ReportListQuery = z.infer<typeof reportListQuerySchema>;

export interface ItemReport {
  id: string;
  type: ReportType;
  title: string;
  description: string;
  category: ReportCategory;
  color: string | null;
  location: string | null;
  occurredAt: string | null;
  createdAt: string;
}

export type MatchConfidence = "HIGH" | "MEDIUM" | "LOW";

export interface MatchSignal {
  name: "Category" | "Item details" | "Color" | "Location" | "Time";
  score: number;
  weight: number;
  available: boolean;
}

export interface MatchResult {
  lostReport: ItemReport;
  foundReport: ItemReport;
  score: number;
  confidence: MatchConfidence;
  reasons: string[];
  signals: MatchSignal[];
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}
