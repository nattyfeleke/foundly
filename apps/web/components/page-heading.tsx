export function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 border-b border-stone-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="mb-3 text-xs font-bold tracking-[.18em] text-teal-700 uppercase">{eyebrow}</p>
        <h1 className="font-serif text-4xl leading-[1.05] font-semibold tracking-tight text-stone-950 sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-stone-600">{description}</p>
      </div>
      {action}
    </div>
  );
}
