export function PageHeader({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="mb-5 flex flex-col gap-4 lg:mb-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-fairway-600">{eyebrow}</p>
        <h1 className="text-3xl font-black tracking-tight text-ink sm:text-4xl lg:text-5xl">{title}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-ink/65 sm:text-base">{description}</p>
      </div>
      {action}
    </section>
  );
}
