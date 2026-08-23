import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn("min-h-32 w-full resize-y rounded-xl border border-stone-300 bg-white px-3.5 py-3 text-[15px] text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-teal-600 focus:ring-3 focus:ring-teal-600/10", className)} {...props} />;
}
