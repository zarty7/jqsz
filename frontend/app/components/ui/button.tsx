import React from "react";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost";
};

export function Button({ variant = "default", className = "", ...props }: ButtonProps) {
  const base = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const styles =
    variant === "outline"
      ? "border border-gray-700 bg-transparent text-gray-100 hover:bg-gray-800"
      : variant === "ghost"
      ? "bg-transparent text-gray-100 hover:bg-gray-800"
      : "bg-blue-600 text-white hover:bg-blue-700";
  return <button className={[base, styles, className].filter(Boolean).join(" ")} {...props} />;
}