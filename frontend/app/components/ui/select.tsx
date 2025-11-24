import React, { createContext, useContext, useState } from "react";

type SelectCtxType = {
  value: string;
  setValue: (v: string) => void;
  onValueChange?: (v: string) => void;
};

const SelectCtx = createContext<SelectCtxType | null>(null);

export function Select({ onValueChange, defaultValue = "", children }: { onValueChange?: (v: string) => void; defaultValue?: string; children: React.ReactNode }) {
  const [value, setValue] = useState(defaultValue);
  return <SelectCtx.Provider value={{ value, setValue, onValueChange }}>{children}</SelectCtx.Provider>;
}

export function SelectTrigger({ children }: { children: React.ReactNode }) {
  // 简化版本：触发器仅作为样式容器，不处理弹出逻辑
  return <div className="rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100">{children}</div>;
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
  const ctx = useContext<SelectCtxType | null>(SelectCtx);
  return <span className="text-gray-300">{ctx?.value || placeholder || ""}</span>;
}

export function SelectContent({ children }: { children: React.ReactNode }) {
  const ctx = useContext<SelectCtxType | null>(SelectCtx);
  if (!ctx) return null;
  return (
    <select
      className="mt-2 w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100"
      value={ctx.value}
      onChange={(e) => {
        ctx.setValue(e.target.value);
        ctx.onValueChange?.(e.target.value);
      }}
    >
      {children}
    </select>
  );
}

export function SelectItem({ value, children }: { value: string; children: React.ReactNode }) {
  return <option value={value}>{children}</option>;
}