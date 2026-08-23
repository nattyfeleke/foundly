import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return <main className="mx-auto grid min-h-[70vh] max-w-xl place-items-center px-6 text-center"><div><p className="font-serif text-7xl font-semibold text-stone-300">404</p><h1 className="mt-4 text-2xl font-bold">This page went missing.</h1><p className="mt-2 text-stone-500">Unlike an item report, there are no clues to follow here.</p><Button asChild className="mt-6"><Link href="/"><ArrowLeft />Back to reports</Link></Button></div></main>;
}
