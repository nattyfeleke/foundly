import type { ItemReport } from "@lost-found/shared";
import { format } from "date-fns";
import Link from "next/link";
import { ArrowRight, CalendarClock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function ReportCard({ report }: { report: ItemReport }) {
  const date = report.occurredAt ? format(new Date(report.occurredAt), "MMM d · h:mm a") : "Time not provided";
  const card = (
    <Card className="group h-full transition duration-300 hover:-translate-y-1 hover:border-stone-300 hover:shadow-[0_20px_50px_-30px_rgba(28,25,23,.35)]">
      <CardContent className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
          <Badge tone={report.type === "LOST" ? "lost" : "found"}><span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{report.type}</Badge>
          <span className="text-xs font-semibold text-stone-400">{report.category}</span>
        </div>
        <h2 className="mt-5 text-xl font-bold tracking-tight text-stone-950">{report.title}</h2>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-stone-600">{report.description}</p>
        <div className="mt-6 space-y-2.5 border-t border-stone-100 pt-4 text-sm text-stone-500">
          <p className="flex items-center gap-2"><MapPin className="size-4 text-teal-700" />{report.location || "Location not provided"}</p>
          <p className="flex items-center gap-2"><CalendarClock className="size-4 text-teal-700" />{date}</p>
        </div>
        {report.type === "LOST" && <p className="mt-4 flex items-center gap-1.5 text-sm font-bold text-teal-800">View possible matches <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></p>}
      </CardContent>
    </Card>
  );

  if (report.type === "LOST") {
    return <Link href={`/reports/${report.id}`} aria-label={`View possible matches for ${report.title}`} className="block h-full rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-teal-500/30">{card}</Link>;
  }

  return card;
}
