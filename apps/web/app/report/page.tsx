"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Check, CircleHelp, LoaderCircle, PackageSearch } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { createReportSchema, reportCategories, type CreateReportInput } from "@lost-found/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError, api } from "@/lib/api";
import { cn } from "@/lib/utils";

const formSchema = createReportSchema.omit({ occurredAt: true }).extend({ occurredAt: z.string().optional() });
type FormValues = z.input<typeof formSchema>;

function Field({ label, htmlFor, optional, error, children, hint }: { label: string; htmlFor: string; optional?: boolean; error?: string; children: React.ReactNode; hint?: string }) {
  return <div><div className="mb-2 flex items-baseline justify-between gap-3"><label htmlFor={htmlFor} className="text-sm font-bold text-stone-800">{label}</label>{optional && <span className="text-xs text-stone-400">Optional</span>}</div>{children}{error ? <p className="mt-1.5 text-sm text-red-700">{error}</p> : hint ? <p className="mt-1.5 text-xs leading-5 text-stone-500">{hint}</p> : null}</div>;
}

export default function ReportPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { type: "LOST", title: "", description: "", category: "Bags", color: "", location: "", occurredAt: "" },
  });
  const reportType = form.watch("type");
  const mutation = useMutation({
    mutationFn: (input: CreateReportInput) => api.createReport(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["reports"] });
      await queryClient.invalidateQueries({ queryKey: ["matches"] });
      toast.success("Report submitted", { description: "We’ll compare it with opposite report types right away." });
      router.push("/");
    },
    onError: (error: ApiClientError) => {
      if (error.fieldErrors) for (const [field, messages] of Object.entries(error.fieldErrors)) form.setError(field as keyof FormValues, { message: messages[0] });
      toast.error(error.code === "DUPLICATE_REPORT" ? "Already reported" : "Could not submit report", { description: error.message });
    },
  });

  function submit(values: FormValues) {
    const occurredAt = values.occurredAt ? new Date(values.occurredAt) : null;
    if (occurredAt && Number.isNaN(occurredAt.getTime())) {
      form.setError("occurredAt", { message: "Enter a valid date and time" });
      return;
    }
    mutation.mutate({ ...values, color: values.color || undefined, location: values.location || undefined, occurredAt: occurredAt?.toISOString() });
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-[.72fr_1.28fr] lg:gap-12">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-bold tracking-[.18em] text-teal-700 uppercase">Report an item</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight font-semibold tracking-tight text-stone-950">A few useful clues go a long way.</h1>
          <p className="mt-4 leading-7 text-stone-600">Describe what someone else would notice. The matcher compares item details, place, color and timing—without making any one optional field mandatory.</p>
          <div className="mt-8 space-y-4 text-sm text-stone-600">
            {["Use distinctive details, not private information", "Choose the closest category", "Approximate time and place are still useful"].map((tip) => <p key={tip} className="flex gap-3"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-teal-100 text-teal-800"><Check className="size-3" /></span>{tip}</p>)}
          </div>
          <div className="mt-8 flex gap-3 rounded-2xl border border-teal-200 bg-teal-50/80 p-4 text-sm leading-6 text-teal-900"><CircleHelp className="mt-0.5 size-5 shrink-0" /><p>Reports are visible to everyone in this demo. Avoid names, phone numbers or other sensitive details.</p></div>
        </aside>

        <Card><CardContent className="p-6 sm:p-8">
          <form onSubmit={form.handleSubmit(submit)} noValidate className="space-y-6">
            <fieldset><legend className="mb-2 text-sm font-bold text-stone-800">What happened?</legend><div className="grid grid-cols-2 gap-2 rounded-2xl bg-stone-100 p-1.5">
              {(["LOST", "FOUND"] as const).map((type) => <label key={type} className={cn("cursor-pointer rounded-xl px-4 py-3 text-center text-sm font-bold transition", reportType === type ? (type === "LOST" ? "bg-orange-500 text-white shadow-sm" : "bg-teal-700 text-white shadow-sm") : "text-stone-500 hover:bg-white")}><input type="radio" value={type} className="sr-only" {...form.register("type")} />{type === "LOST" ? "I lost something" : "I found something"}</label>)}
            </div></fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Item name" htmlFor="title" error={form.formState.errors.title?.message}><Input id="title" autoFocus placeholder="e.g. Black backpack" aria-invalid={Boolean(form.formState.errors.title)} {...form.register("title")} /></Field>
              <Field label="Category" htmlFor="category" error={form.formState.errors.category?.message}><select id="category" className="h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-[15px] outline-none focus:border-teal-600 focus:ring-3 focus:ring-teal-600/10" {...form.register("category")}>{reportCategories.map((category) => <option key={category}>{category}</option>)}</select></Field>
            </div>

            <Field label="Description" htmlFor="description" error={form.formState.errors.description?.message} hint="A distinctive mark, brand, contents or condition can improve matching."><Textarea id="description" placeholder="What would help distinguish this item from similar ones?" aria-invalid={Boolean(form.formState.errors.description)} {...form.register("description")} /></Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Color" htmlFor="color" optional error={form.formState.errors.color?.message}><Input id="color" placeholder="e.g. Navy blue" {...form.register("color")} /></Field>
              <Field label="Location" htmlFor="location" optional error={form.formState.errors.location?.message}><Input id="location" placeholder="e.g. Main library entrance" {...form.register("location")} /></Field>
            </div>

            <Field label={reportType === "LOST" ? "When was it last seen?" : "When was it found?"} htmlFor="occurredAt" optional error={form.formState.errors.occurredAt?.message}><Input id="occurredAt" type="datetime-local" max="2099-12-31T23:59" {...form.register("occurredAt")} /></Field>

            {mutation.isError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{mutation.error.message}</div>}

            <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>{mutation.isPending ? <><LoaderCircle className="animate-spin" />Submitting report…</> : <><PackageSearch />Submit {reportType.toLowerCase()} item report</>}</Button>
          </form>
        </CardContent></Card>
      </div>
    </main>
  );
}
