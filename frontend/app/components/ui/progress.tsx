import React from "react";

export function Progress({ value = 0, className = "" }: { value?: number; className?: string }) {
  return (
    <div className={["h-2 w-full rounded-full bg-gray-700 overflow-hidden", className].filter(Boolean).join(" ")}>
      <div
        className="h-full bg-blue-600 transition-all"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}