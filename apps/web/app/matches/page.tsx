"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, RefreshCw, ScanSearch } from "lucide-react";
import { MatchCard } from "@/components/match-card";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

export default function MatchesPage() {
  const query = useQuery({ queryKey: ["matches"], queryFn: api.listMatches });
  const strongCount = query.data?.filter((match) => match.confidence === "HIGH").length ?? 0;
  return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
    <PageHeading eyebrow="Explainable matching" title="Promising connections, ranked clearly." description="Every score comes from visible signals—not a black box. Review the details before deciding whether two reports describe the same item." action={query.data && <div className="rounded-2xl border border-stone-200 bg-white px-5 py-3 text-center shadow-sm"><p className="font-serif text-2xl font-semibold text-stone-950">{strongCount}</p><p className="text-xs font-bold tracking-wide text-stone-500 uppercase">Strong</p></div>} />

    <div className="mt-8 space-y-5">
      {query.isLoading && Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="h-96" />)}
      {query.isError && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center"><p className="font-bold text-red-900">Matches could not be calculated</p><p className="mt-2 text-sm text-red-700">{query.error.message}</p><Button variant="outline" className="mt-5" onClick={() => query.refetch()}><RefreshCw />Try again</Button></div>}
      {query.data?.length === 0 && <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 px-6 py-16 text-center"><ScanSearch className="mx-auto size-9 text-stone-400" /><h2 className="mt-4 text-xl font-bold">No credible matches yet</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-500">We only show pairs scoring 40 or above. Add reports with item details, place or timing to give the matcher better clues.</p><Button asChild className="mt-6"><Link href="/report">Report an item <ArrowRight /></Link></Button></div>}
      {query.data?.map((match, index) => <MatchCard key={`${match.lostReport.id}-${match.foundReport.id}`} match={match} rank={index + 1} />)}
    </div>
  </main>;
}
