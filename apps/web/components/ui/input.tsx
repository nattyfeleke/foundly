import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn("h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-[15px] text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-teal-600 focus:ring-3 focus:ring-teal-600/10 disabled:bg-stone-100", className)} {...props} />;
}
