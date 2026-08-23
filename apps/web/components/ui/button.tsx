import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all outline-none focus-visible:ring-3 focus-visible:ring-teal-500/25 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
  {
    variants: {
      variant: {
        default: "bg-teal-950 text-white shadow-[0_8px_24px_-10px_rgba(4,47,46,.8)] hover:-translate-y-0.5 hover:bg-teal-900",
        outline: "border border-stone-300 bg-white text-stone-700 hover:border-stone-400 hover:bg-stone-50",
        ghost: "text-stone-600 hover:bg-stone-100 hover:text-stone-950",
        warm: "bg-orange-500 text-white shadow-[0_8px_24px_-10px_rgba(249,115,22,.8)] hover:-translate-y-0.5 hover:bg-orange-600",
      },
      size: { default: "h-11 px-5", sm: "h-9 rounded-lg px-3", lg: "h-12 px-6", icon: "size-10 p-0" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({ className, variant, size, asChild = false, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
