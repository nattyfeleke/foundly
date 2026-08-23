import type { ItemReport, MatchResult } from "@lost-found/shared";
import { format } from "date-fns";
import { ArrowRight, CalendarClock, Check, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

function ReportSide({ report }: { report: ItemReport }) {
  return <div className="min-w-0 flex-1"><Badge tone={report.type === "LOST" ? "lost" : "found"}>{report.type}</Badge><h3 className="mt-3 text-lg font-bold text-stone-950">{report.title}</h3><p className="mt-1.5 line-clamp-2 text-sm leading-6 text-stone-600">{report.description}</p><div className="mt-4 space-y-1.5 text-xs text-stone-500"><p className="flex items-center gap-1.5"><MapPin className="size-3.5" />{report.location || "Location not provided"}</p><p className="flex items-center gap-1.5"><CalendarClock className="size-3.5" />{report.occurredAt ? format(new Date(report.occurredAt), "MMM d · h:mm a") : "Time not provided"}</p></div></div>;
}

export function MatchCard({ match, rank }: { match: MatchResult; rank: number }) {
  const label = match.confidence === "HIGH" ? "Strong match" : match.confidence === "MEDIUM" ? "Possible match" : "Weak match";
  return <Card className="overflow-hidden"><div className="h-1.5 bg-stone-100"><div className={match.confidence === "HIGH" ? "h-full bg-emerald-500" : match.confidence === "MEDIUM" ? "h-full bg-amber-500" : "h-full bg-stone-400"} style={{ width: `${match.score}%` }} /></div><CardContent className="p-0">
    <div className="flex flex-col gap-4 border-b border-stone-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div className="flex items-center gap-3"><span className="text-xs font-bold tracking-widest text-stone-400">MATCH {String(rank).padStart(2, "0")}</span><Badge tone={match.confidence.toLowerCase() as "high" | "medium" | "low"}>{label}</Badge></div><div className="flex items-baseline gap-1"><span className="font-serif text-3xl font-semibold text-stone-950">{match.score}</span><span className="text-sm font-bold text-stone-400">/100</span></div></div>
    <div className="grid gap-5 p-5 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:p-6"><ReportSide report={match.lostReport} /><div className="grid size-9 place-items-center rounded-full border border-stone-200 bg-stone-50 text-stone-500 max-sm:rotate-90"><ArrowRight className="size-4" /></div><ReportSide report={match.foundReport} /></div>
    <div className="border-t border-stone-100 bg-stone-50/70 p-5 sm:px-6"><p className="text-xs font-bold tracking-[.12em] text-stone-500 uppercase">Why they match</p><ul className="mt-3 grid gap-2 sm:grid-cols-2">{match.reasons.map((reason) => <li key={reason} className="flex gap-2 text-sm text-stone-700"><span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-teal-100 text-teal-800"><Check className="size-2.5" /></span>{reason}</li>)}</ul></div>
  </CardContent></Card>;
}
