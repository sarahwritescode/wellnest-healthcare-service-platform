import { Reveal } from "@/components/home/reveal";
import { cn } from "@/lib/utils";

// The title area at the top of a page, drawn on the Wellnest signature background (see .page-banner in globals.css).
export function PageHeader({
  eyebrow,
  title,
  description,
  center = false,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  center?: boolean; // centre the text (used by the About page)
  children?: React.ReactNode; // optional extra content under the text, such as the dashboard tabs
  className?: string;
}) {
  return (
    <section className={cn("page-banner", className)}>
      <Reveal className={cn("relative mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16", center && "text-center")}>
        {eyebrow && <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>}
        <h1 className={cn("font-serif text-4xl text-forest md:text-5xl", center && "md:text-6xl")}>{title}</h1>
        {description && <p className={cn("mt-3 max-w-2xl text-lg text-muted-foreground", center && "mx-auto")}>{description}</p>}
        {children}
      </Reveal>
    </section>
  );
}
