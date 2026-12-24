import { cn } from "@/lib/utils";

// A row of overlapping doctor illustrations. They are our own drawings in /public/avatars.
export function AvatarStack({ ids = [1, 2, 5, 7, 4], size = "size-11", ring = "ring-card", className }: { ids?: number[]; size?: string; ring?: string; className?: string }) {
  return (
    <span className={cn("flex shrink-0 -space-x-3", className)} aria-hidden>
      {ids.map((n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={n} src={`/avatars/doctor-${n}.svg`} alt="" loading="lazy" className={cn(size, "shrink-0 rounded-full object-cover ring-2", ring)} />
      ))}
    </span>
  );
}
