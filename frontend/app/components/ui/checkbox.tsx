import React from "react";

export type CheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> & {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function Checkbox({ checked = false, onCheckedChange, className = "", ...props }: CheckboxProps) {
  const base = "h-4 w-4 rounded-sm border border-gray-600 bg-gray-800 text-blue-600 focus:ring-2 focus:ring-blue-600";
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onCheckedChange?.(e.target.checked)}
      className={[base, className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}