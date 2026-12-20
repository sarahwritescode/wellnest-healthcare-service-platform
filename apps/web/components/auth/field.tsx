import { Input } from "@/components/ui/input";

// A label, an input and its error message, connected so screen readers read them together.
export function Field({
  label,
  name,
  error,
  children,
  ...props
}: React.ComponentProps<typeof Input> & { label: string; name: string; error?: string; children?: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <Input id={name} name={name} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} {...props} />
        {children}
      </div>
      {error && (
        <p id={`${name}-error`} className="mt-1 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
