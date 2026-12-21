import { CountUp } from "@/components/home/count-up";
import { Reveal } from "@/components/home/reveal";

export function Stats({ doctors, departments }: { doctors: number; departments: number }) {
  const items = [
    { value: doctors, suffix: "", label: "Verified doctors" },
    { value: departments, suffix: "", label: "Departments" },
    { value: 24, suffix: "/7", label: "Online booking" },
    { value: 100, suffix: "%", label: "Licenses checked" },
  ].filter((item) => item.value > 0);

  return (
    <section className="bg-forest py-16 text-white">
      <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-10 px-5 text-center md:grid-cols-4 md:px-8">
        {items.map((item, i) => (
          <Reveal key={item.label} delay={i * 100}>
            <dd className="font-serif text-5xl md:text-6xl">
              <CountUp value={item.value} suffix={item.suffix} />
            </dd>
            <dt className="mt-2 text-sm text-white/75">{item.label}</dt>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
