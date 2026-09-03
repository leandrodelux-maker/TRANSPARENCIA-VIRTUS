import React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function FormField({ label, required, children, className = "", hint }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label className="text-xs font-medium text-gray-700 flex items-center gap-0.5">
        {label}
        {required && <span className="text-red-500">*</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-gray-400">{hint}</p>}
    </div>
  );
}