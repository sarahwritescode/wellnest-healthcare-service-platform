import { Field } from "@/components/auth/field";

// A text box that suggests choices while you type (type "car" and Cardiology appears).
// It is the browser's built-in <datalist>, so it works with keyboard, phone and screen readers.
// The doctor can still type something that is not in the list, unless the form checks for it.
export function ComboField({
  label,
  name,
  options,
  defaultValue,
  error,
  placeholder,
}: {
  label: string;
  name: string;
  options: readonly string[];
  defaultValue?: string;
  error?: string;
  placeholder?: string;
}) {
  const listId = `${name}-options`;
  return (
    <div>
      <Field label={label} name={name} list={listId} defaultValue={defaultValue} error={error} placeholder={placeholder} autoComplete="off" />
      <datalist id={listId}>
        {options.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </div>
  );
}
