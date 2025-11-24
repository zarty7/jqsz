import React from "react";

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

export function Label({ className = "", ...props }: LabelProps) {
  const base = "text-sm font-medium text-gray-200";
  return <label className={[base, className].filter(Boolean).join(" ")} {...props} />;
}