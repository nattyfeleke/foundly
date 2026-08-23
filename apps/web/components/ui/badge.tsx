import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const variants = cva("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-[.08em] uppercase", {
  variants: {
    tone: {
      lost: "border-orange-200 bg-orange-50 text-orange-800",
      found: "border-teal-200 bg-teal-50 text-teal-800",
      high: "border-emerald-200 bg-emerald-50 text-emerald-800",
      medium: "border-amber-200 bg-amber-50 text-amber-800",
      low: "border-stone-200 bg-stone-100 text-stone-700",
      neutral: "border-stone-200 bg-white text-stone-600",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export function Badge({ className, tone, ...props }: React.ComponentProps<"span"> & VariantProps<typeof variants>) {
  return <span className={cn(variants({ tone }), className)} {...props} />;
}
