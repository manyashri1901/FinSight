"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import FieldError from "@/components/shared/field-error";

type PasswordFieldProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "className" | "id" | "onChange"
> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

export default function PasswordField({ label, onChange, error, ...props }: PasswordFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="relative">
        <input
          {...props}
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(e) => onChange(e.target.value)}
          className="field pr-11"
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-1 top-1.5 flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
