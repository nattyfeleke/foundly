import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6"><Skeleton className="h-14 max-w-xl" /><Skeleton className="mt-5 h-6 max-w-2xl" /><div className="mt-12 grid gap-4 md:grid-cols-3"><Skeleton className="h-72" /><Skeleton className="h-72" /><Skeleton className="h-72" /></div></main>;
}
