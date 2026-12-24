import type { Metadata } from "next";
import Link from "next/link";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { SearchFilters } from "@/components/doctors/search-filters";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { serverApi } from "@/lib/server-api";
import type { Doctor, Pagination } from "@/lib/types";

export const metadata: Metadata = { title: "Find Specialists | Wellnest" };

const FILTERS = ["department", "city", "gender", "minFee", "maxFee", "sort", "page"];

export default async function DoctorsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  // Take only the values we know from the address.
  const params = await searchParams;
  const values: Record<string, string> = {};
  for (const key of FILTERS) {
    const value = params[key];
    if (typeof value === "string" && value) values[key] = value;
  }

  const { status, data, errors } = await serverApi(`/doctors?${new URLSearchParams(values)}`);
  if (status >= 500 || status === 429) throw new Error("Could not load doctors"); // shows error.tsx
  const doctors: Doctor[] = data?.doctors ?? [];
  const pagination: Pagination | undefined = data?.pagination;
  const pageLink = (page: number) => `/doctors?${new URLSearchParams({ ...values, page: String(page) })}`;

  return (
    <>
      <PageHeader title="Find a specialist" description="Search verified doctors and choose an area that suits you." />
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        {/* key: reset the boxes when the address changes, for example after "Clear" */}
        <SearchFilters key={JSON.stringify(values)} values={values} />

        {errors ? (
          <p role="alert" className="mt-8 text-destructive">
            {errors[0]?.message}
          </p>
        ) : doctors.length === 0 ? (
          <div className="mt-8 rounded-2xl border bg-card p-10 text-center">
            <h2 className="font-serif text-2xl text-forest">No doctors found</h2>
            <p className="mt-2 text-sm text-muted-foreground">Try a different department or city.</p>
          </div>
        ) : (
          <>
            <p className="mt-8 mb-4 text-sm text-muted-foreground">
              {pagination!.total} {pagination!.total === 1 ? "doctor" : "doctors"} found
            </p>
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor) => (
                <li key={doctor.id}>
                  <DoctorCard doctor={doctor} />
                </li>
              ))}
            </ul>
          </>
        )}

        {pagination && pagination.totalPages > 1 && (
          <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4">
            {pagination.page > 1 && (
              <Button asChild variant="outline">
                <Link href={pageLink(pagination.page - 1)}>Previous</Link>
              </Button>
            )}
            <span className="text-sm">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            {pagination.page < pagination.totalPages && (
              <Button asChild variant="outline">
                <Link href={pageLink(pagination.page + 1)}>Next</Link>
              </Button>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
