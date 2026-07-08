"use client";

interface DropdownProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}

export default function Dropdown({
  options,
  value,
  onChange,
}: DropdownProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border px-4 py-2"
    >
      {options.map((option) => (
        <option key={option}>
          {option}
        </option>
      ))}
    </select>
  );
}