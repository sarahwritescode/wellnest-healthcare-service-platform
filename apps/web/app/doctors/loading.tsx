// Grey placeholder cards shown while the doctors are loading.
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto grid max-w-7xl gap-5 px-5 py-12 md:grid-cols-2 md:px-8 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-60 animate-pulse rounded-2xl bg-muted" />
      ))}
    </div>
  );
}
