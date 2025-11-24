import React, { createContext, useContext } from "react";
import { FormProvider, useController, type Control, type FieldValues, type Path } from "react-hook-form";

export function Form({ children, ...form }: any) {
  return <FormProvider {...form}>{children}</FormProvider>;
}

const FieldCtx = createContext<{ error?: string } | null>(null);

export function FormItem({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={["space-y-2", className].filter(Boolean).join(" ")}>{children}</div>;
}

export function FormLabel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <label className={["text-sm font-medium text-gray-200", className].filter(Boolean).join(" ")}>{children}</label>;
}

export function FormControl({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function FormMessage({ className = "text-red-400 text-sm" }: { className?: string }) {
  const ctx = useContext(FieldCtx);
  return ctx?.error ? <p className={className}>{ctx.error}</p> : null;
}

export function FormField<T extends FieldValues>({ control, name, render }: { control: Control<T>; name: Path<T>; render: (props: { field: any }) => React.ReactNode }) {
  const { field, fieldState } = useController({ control, name });
  return <FieldCtx.Provider value={{ error: fieldState.error?.message }}>{render({ field })}</FieldCtx.Provider>;
}