import React from "react";

export type AlertProps = React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "destructive" | "success";
};

export function Alert({ variant = "default", className = "", ...props }: AlertProps) {
  const base = "rounded-lg border p-4";
  const styles =
    variant === "destructive"
      ? "bg-red-900/30 border-red-700/50 text-red-200"
      : variant === "success"
      ? "bg-green-900/30 border-green-700/50 text-green-200"
      : "bg-gray-800 border-gray-700 text-gray-200";
  return <div className={[base, styles, className].filter(Boolean).join(" ")} {...props} />;
}

export function AlertDescription({ className = "", ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  const base = "text-sm";
  return <p className={[base, className].filter(Boolean).join(" ")} {...props} />;
}