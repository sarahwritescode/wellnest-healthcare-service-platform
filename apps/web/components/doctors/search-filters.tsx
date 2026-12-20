import Link from "next/link";
import { DEPARTMENTS } from "@wellnest/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const selectClass = "h-12 w-full rounded-lg border bg-card px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

// A plain HTML form. Submitting it puts the choices in the address (/doctors?city=Dhaka),
// so a search can be refreshed, bookmarked and shared.
export function SearchFilters({ values }: { values: Record<string, string> }) {
  return (
    <form action="/doctors" className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.2fr_1.2fr_auto]">
      <label className="text-sm font-medium">
        Department
        <select name="department" defaultValue={values.department ?? ""} className={`${selectClass} mt-1`}>
          <option value="">All departments</option>
          {DEPARTMENTS.map((department) => (
            <option key={department}>{department}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium">
        City
        <Input name="city" defaultValue={values.city} placeholder="e.g. Dhaka" className="mt-1" />
      </label>
      <label className="text-sm font-medium">
        Sort by
        <select name="sort" defaultValue={values.sort ?? "newest"} className={`${selectClass} mt-1`}>
          <option value="newest">Newest</option>
          <option value="fee_asc">Lowest fee</option>
          <option value="fee_desc">Highest fee</option>
          <option value="experience">Most experienced</option>
        </select>
      </label>
      <div className="flex items-end gap-2">
        <Button type="submit" size="lg" className="flex-1">
          Search
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/doctors">Clear</Link>
        </Button>
      </div>
    </form>
  );
}
