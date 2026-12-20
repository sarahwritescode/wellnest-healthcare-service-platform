// The two-column frame shared by login and register: brand message on the left, form on the right.
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-5 py-12 md:px-8 lg:grid-cols-2 lg:py-20">
      <aside className="relative hidden overflow-hidden rounded-2xl bg-forest p-10 text-white lg:flex lg:flex-col lg:justify-end">
        <div aria-hidden className="absolute -top-16 -right-16 size-64 rounded-full bg-primary/60" />
        <div aria-hidden className="absolute top-32 -left-20 size-48 rounded-full bg-secondary/15" />
        <p className="relative font-serif text-4xl leading-tight">Healthcare, with a more human touch.</p>
        <p className="relative mt-4 text-white/80">Find trusted specialists and book your next appointment with confidence.</p>
      </aside>
      <section className="rounded-2xl border bg-card p-6 shadow-sm md:p-8">
        <h1 className="font-serif text-3xl text-forest">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">{subtitle}</p>
        {children}
      </section>
    </div>
  );
}
