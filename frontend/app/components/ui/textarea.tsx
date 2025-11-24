import React from "react";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = "", ...props }, ref) => {
  const base =
    "w-full rounded-2xl bg-transparent text-gray-100 placeholder-gray-400 resize-none outline-none max-h-40 border border-gray-700 px-4 py-2 focus:ring-2 focus:ring-blue-500";
  return <textarea ref={ref} className={[base, className].filter(Boolean).join(" ")} {...props} />;
});

Textarea.displayName = "Textarea";