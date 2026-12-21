// A simple bar chart made of plain boxes, so no chart library is needed.
const monthLabel = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });

export function BarChart({
  title,
  data,
  format = String,
}: {
  title: string;
  data: { month: string; value: number }[];
  format?: (value: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <section className="rounded-2xl border bg-card p-5">
      <h2 className="mb-4 font-serif text-xl text-forest">{title}</h2>
      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No data yet.</p>
      ) : (
        <ul className="flex h-44 items-end gap-3">
          {data.map((d) => (
            <li key={d.month} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
              <span className="mb-1 text-xs font-semibold">{format(d.value)}</span>
              <div className="mx-auto w-full max-w-16 rounded-t-md bg-primary" style={{ height: `${Math.max((d.value / max) * 100, 4)}%` }} />
              <span className="mt-2 text-xs text-muted-foreground">{monthLabel(d.month)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
