import React from "react";

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "secondary" | "success" | "warning";
};

export function Badge({ variant = "default", className = "", ...props }: BadgeProps) {
  const base = "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium";
  const styles =
    variant === "secondary"
      ? "bg-gray-700 text-gray-100"
      : variant === "success"
      ? "bg-green-700 text-green-100"
      : variant === "warning"
      ? "bg-yellow-700 text-yellow-100"
      : "bg-blue-700 text-blue-100";
  return <span className={[base, styles, className].filter(Boolean).join(" ")} {...props} />;
}

