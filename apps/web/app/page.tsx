"use client";

import { useDeferredValue, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ClipboardList, Plus, Search, X } from "lucide-react";
import { reportCategories, type ReportCategory, type ReportListQuery, type ReportType } from "@lost-found/shared";
import { PageHeading } from "@/components/page-heading";
import { ReportCard } from "@/components/report-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const filters: { label: string; value?: ReportType }[] = [{ label: "All reports" }, { label: "Lost", value: "LOST" }, { label: "Found", value: "FOUND" }];

export default function ReportsPage() {
  const [type, setType] = useState<ReportType | undefined>();
  const [category, setCategory] = useState<ReportCategory | undefined>();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ReportListQuery["sort"]>("latest");
  const deferredSearch = useDeferredValue(search.trim());
  const queryOptions = { type, category, search: deferredSearch || undefined, sort };
  const hasFilters = Boolean(type || category || search || sort !== "latest");
  const query = useQuery({ queryKey: ["reports", queryOptions], queryFn: () => api.listReports(queryOptions) });

  function clearFilters() {
    setType(undefined);
    setCategory(undefined);
    setSearch("");
    setSort("latest");
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <PageHeading eyebrow="Community inventory" title="What went missing might be right here." description="Browse recent campus reports, or add the few details that can turn a found object into a reunion." action={<Button asChild variant="warm"><Link href="/report"><Plus />Report an item</Link></Button>} />

      <section className="mt-8" aria-labelledby="reports-heading">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="reports-heading" className="text-lg font-bold text-stone-950">Recent reports</h2>
            <p className="mt-1 text-sm text-stone-500">{query.data ? `${query.data.length} ${query.data.length === 1 ? "report" : "reports"}` : "Loading the latest reports"}</p>
          </div>
          <div className="inline-flex w-fit rounded-xl border border-stone-200 bg-white p-1 shadow-sm" aria-label="Filter reports">
            {filters.map((filter) => <button key={filter.label} type="button" onClick={() => setType(filter.value)} aria-pressed={type === filter.value} className={cn("rounded-lg px-3.5 py-2 text-sm font-semibold text-stone-500 transition", type === filter.value && "bg-teal-950 text-white shadow-sm")}>{filter.label}</button>)}
          </div>
        </div>

        <div className="mb-6 grid gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
          <label className="relative block">
            <span className="sr-only">Search reports</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search item, description, color or place" className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 pr-3 pl-10 text-sm outline-none transition placeholder:text-stone-400 focus:border-teal-600 focus:bg-white focus:ring-3 focus:ring-teal-600/10" />
          </label>
          <label>
            <span className="sr-only">Filter by category</span>
            <select value={category ?? ""} onChange={(event) => setCategory((event.target.value || undefined) as ReportCategory | undefined)} className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-medium text-stone-700 outline-none focus:border-teal-600 focus:bg-white focus:ring-3 focus:ring-teal-600/10 sm:w-44">
              <option value="">All categories</option>
              {reportCategories.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Sort reports</span>
            <select value={sort} onChange={(event) => setSort(event.target.value as ReportListQuery["sort"])} className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-medium text-stone-700 outline-none focus:border-teal-600 focus:bg-white focus:ring-3 focus:ring-teal-600/10 sm:w-36">
              <option value="latest">Latest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          {hasFilters && <Button type="button" variant="ghost" onClick={clearFilters} className="px-3"><X />Clear</Button>}
        </div>

        {query.isLoading && <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-72" />)}</div>}

        {query.isError && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center"><p className="font-bold text-red-900">Reports could not be loaded</p><p className="mt-2 text-sm text-red-700">{query.error.message}</p><Button variant="outline" className="mt-5" onClick={() => query.refetch()}>Try again</Button></div>}

        {query.data?.length === 0 && <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 px-6 py-16 text-center"><ClipboardList className="mx-auto size-8 text-stone-400" /><h3 className="mt-4 text-lg font-bold">No reports match these filters</h3><p className="mt-2 text-sm text-stone-500">Try a broader search or clear the filters to see every report.</p>{hasFilters ? <Button variant="outline" className="mt-6" onClick={clearFilters}><X />Clear filters</Button> : <Button asChild className="mt-6"><Link href="/report">Create a report <ArrowRight /></Link></Button>}</div>}

        {query.data && query.data.length > 0 && <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{query.data.map((report) => <ReportCard key={report.id} report={report} />)}</div>}
      </section>
    </main>
  );
}
