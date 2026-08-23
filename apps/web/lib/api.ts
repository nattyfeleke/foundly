import type { ApiError, ApiSuccess, CreateReportInput, ItemReport, MatchResult, ReportListQuery } from "@lost-found/shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export class ApiClientError extends Error {
  constructor(message: string, readonly code: string, readonly fieldErrors?: Record<string, string[]>) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiClientError("The service is unavailable. Please check that the API is running.", "NETWORK_ERROR");
  }

  const payload = (await response.json().catch(() => null)) as ApiSuccess<T> | ApiError | null;
  if (!response.ok || !payload || payload.success === false) {
    const error = payload && payload.success === false ? payload.error : null;
    throw new ApiClientError(error?.message ?? "The request could not be completed", error?.code ?? "REQUEST_ERROR", error?.details);
  }
  return payload.data;
}

export const api = {
  listReports: (options: Partial<ReportListQuery> = {}) => {
    const query = new URLSearchParams();
    if (options.type) query.set("type", options.type);
    if (options.category) query.set("category", options.category);
    if (options.search) query.set("search", options.search);
    if (options.sort) query.set("sort", options.sort);
    const suffix = query.size ? `?${query.toString()}` : "";
    return request<ItemReport[]>(`/reports${suffix}`);
  },
  getReport: (id: string) => request<ItemReport>(`/reports/${id}`),
  getReportMatches: (id: string) => request<MatchResult[]>(`/reports/${id}/matches?minScore=0`),
  createReport: (input: CreateReportInput) =>
    request<ItemReport>("/reports", { method: "POST", body: JSON.stringify(input) }),
  listMatches: () => request<MatchResult[]>("/matches"),
};
