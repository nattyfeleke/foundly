"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowLeft, CalendarClock, MapPin, Palette, RefreshCw, ScanSearch } from "lucide-react";
import { MatchCard } from "@/components/match-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

export default function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const reportQuery = useQuery({ queryKey: ["report", id], queryFn: () => api.getReport(id), enabled: Boolean(id) });
  const matchesQuery = useQuery({ queryKey: ["report-matches", id], queryFn: () => api.getReportMatches(id), enabled: Boolean(id) });
  const report = reportQuery.data;

  if (reportQuery.isLoading) {
    return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14"><Skeleton className="h-10 w-40" /><Skeleton className="mt-8 h-72" /><Skeleton className="mt-8 h-96" /></main>;
  }

  if (reportQuery.isError || !report) {
    return <main className="mx-auto grid min-h-[65vh] max-w-xl place-items-center px-6 text-center"><div><ScanSearch className="mx-auto size-10 text-stone-400" /><h1 className="mt-4 text-2xl font-bold">Report not found</h1><p className="mt-2 text-stone-500">{reportQuery.error?.message ?? "This report may no longer be available."}</p><Button asChild className="mt-6"><Link href="/"><ArrowLeft />Back to reports</Link></Button></div></main>;
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <Button asChild variant="ghost" className="-ml-3"><Link href="/"><ArrowLeft />Back to reports</Link></Button>

      <Card className="mt-5 overflow-hidden">
        <div className={report.type === "LOST" ? "h-1.5 bg-orange-500" : "h-1.5 bg-teal-600"} />
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2"><Badge tone={report.type === "LOST" ? "lost" : "found"}>{report.type}</Badge><Badge>{report.category}</Badge></div>
              <h1 className="mt-5 font-serif text-4xl font-semibold tracking-tight text-stone-950">{report.title}</h1>
              <p className="mt-4 text-base leading-7 text-stone-600">{report.description}</p>
            </div>
            {matchesQuery.data && <div className="shrink-0 rounded-2xl border border-stone-200 bg-stone-50 px-5 py-3 text-center"><p className="font-serif text-3xl font-semibold text-stone-950">{matchesQuery.data.length}</p><p className="text-xs font-bold tracking-wide text-stone-500 uppercase">Candidates</p></div>}
          </div>
          <dl className="mt-8 grid gap-4 border-t border-stone-100 pt-6 text-sm sm:grid-cols-3">
            <div><dt className="flex items-center gap-2 font-bold text-stone-800"><Palette className="size-4 text-teal-700" />Color</dt><dd className="mt-1.5 text-stone-500">{report.color || "Not provided"}</dd></div>
            <div><dt className="flex items-center gap-2 font-bold text-stone-800"><MapPin className="size-4 text-teal-700" />Location</dt><dd className="mt-1.5 text-stone-500">{report.location || "Not provided"}</dd></div>
            <div><dt className="flex items-center gap-2 font-bold text-stone-800"><CalendarClock className="size-4 text-teal-700" />{report.type === "LOST" ? "Last seen" : "Found"}</dt><dd className="mt-1.5 text-stone-500">{report.occurredAt ? format(new Date(report.occurredAt), "MMMM d, yyyy · h:mm a") : "Not provided"}</dd></div>
          </dl>
        </CardContent>
      </Card>

      <section className="mt-10" aria-labelledby="possible-matches-heading">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold tracking-[.16em] text-teal-700 uppercase">Score-ranked review</p><h2 id="possible-matches-heading" className="mt-2 text-2xl font-bold tracking-tight text-stone-950">All possible matches</h2></div>
          <p className="text-sm text-stone-500">Strongest candidates appear first.</p>
        </div>

        {matchesQuery.isLoading && <div className="space-y-5"><Skeleton className="h-96" /><Skeleton className="h-96" /></div>}
        {matchesQuery.isError && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center"><p className="font-bold text-red-900">Matches could not be loaded</p><p className="mt-2 text-sm text-red-700">{matchesQuery.error.message}</p><Button variant="outline" className="mt-5" onClick={() => matchesQuery.refetch()}><RefreshCw />Try again</Button></div>}
        {matchesQuery.data?.length === 0 && <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 px-6 py-14 text-center"><ScanSearch className="mx-auto size-9 text-stone-400" /><h3 className="mt-4 text-lg font-bold">No opposite-type reports yet</h3><p className="mt-2 text-sm text-stone-500">A candidate will appear here when someone submits a {report.type === "LOST" ? "found" : "lost"} report.</p></div>}
        {matchesQuery.data && matchesQuery.data.length > 0 && <div className="space-y-5">{matchesQuery.data.map((match, index) => <MatchCard key={`${match.lostReport.id}-${match.foundReport.id}`} match={match} rank={index + 1} />)}</div>}
      </section>
    </main>
  );
}
