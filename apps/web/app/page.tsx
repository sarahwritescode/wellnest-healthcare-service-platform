import type { Metadata } from "next";
import { DEPARTMENTS } from "@wellnest/shared";
import { Cta } from "@/components/home/cta";
import { Departments } from "@/components/home/departments";
import { FeaturedDoctors } from "@/components/home/featured-doctors";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Stats } from "@/components/home/stats";
import { Testimonials } from "@/components/home/testimonials";
import { serverApi } from "@/lib/server-api";
import type { Doctor, Pagination } from "@/lib/types";

export const metadata: Metadata = {
  title: "Wellnest | Find and book trusted doctors",
  description: "Search verified doctors by department and city, pick a free time and pay securely online.",
};

// The home page still works if the API is asleep or down: the doctor section is simply left out.
async function loadDoctors(): Promise<{ doctors: Doctor[]; total: number }> {
  try {
    const { status, data } = await serverApi("/doctors?sort=experience&limit=4");
    if (status !== 200) return { doctors: [], total: 0 };
    return { doctors: data.doctors, total: (data.pagination as Pagination).total };
  } catch {
    return { doctors: [], total: 0 };
  }
}

export default async function HomePage() {
  const { doctors, total } = await loadDoctors();
  return (
    <>
      <Hero />
      <Departments />
      <HowItWorks />
      <FeaturedDoctors doctors={doctors} />
      <Stats doctors={total} departments={DEPARTMENTS.length} />
      <Testimonials />
      <Cta />
    </>
  );
}
