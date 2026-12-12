import { CircleAlert } from "lucide-react";
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" data-slot="field-error" className="field-error">
      <CircleAlert size={14} aria-hidden="true" />
      {message}
    </p>
  );
}
