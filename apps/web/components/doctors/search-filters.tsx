import Link from "next/link";
import { CITY_SUGGESTIONS, DEPARTMENTS, GENDER_LABELS, GENDERS } from "@wellnest/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const selectClass = "h-12 w-full rounded-lg border bg-card px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

// A plain HTML form. Submitting it puts the choices in the address (/doctors?city=Dhaka),
// so a search can be refreshed, bookmarked and shared.
export function SearchFilters({ values }: { values: Record<string, string> }) {
  return (
    <form action="/doctors" className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.1fr_1fr_1fr_1fr_1fr]">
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
        <Input name="city" list="city-options" autoComplete="off" defaultValue={values.city} placeholder="e.g. Dhaka" className="mt-1" />
        <datalist id="city-options">
          {CITY_SUGGESTIONS.map((city) => (
            <option key={city} value={city} />
          ))}
        </datalist>
      </label>
      <label className="text-sm font-medium">
        Doctor gender
        <select name="gender" defaultValue={values.gender ?? ""} className={`${selectClass} mt-1`}>
          <option value="">Any</option>
          {GENDERS.map((g) => (
            <option key={g} value={g}>
              {GENDER_LABELS[g]}
            </option>
          ))}
        </select>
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
      <label className="text-sm font-medium">
        Min fee ($)
        <Input name="minFee" type="number" min={0} inputMode="numeric" defaultValue={values.minFee} placeholder="0" className="mt-1" />
      </label>
      <label className="text-sm font-medium">
        Max fee ($)
        <Input name="maxFee" type="number" min={0} inputMode="numeric" defaultValue={values.maxFee} placeholder="e.g. 50" className="mt-1" />
      </label>
      <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-6 lg:justify-end">
        <Button type="submit" size="lg" className="flex-1 lg:flex-none lg:px-12">
          Search
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/doctors">Clear</Link>
        </Button>
      </div>
    </form>
  );
}
