import React from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

// Avisos no canto da tela. Somem sozinhos em alguns segundos (ver use-toast) ou no X.
export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="fixed z-[100] bottom-0 right-0 flex flex-col gap-2 p-4 w-full sm:max-w-[400px] pointer-events-none" aria-live="polite" role="region" aria-label="Avisos">
      {toasts.map(({ id, title, description, action, variant, open, duration }) => {
        const erro = variant === "destructive";
        const Icone = erro ? AlertCircle : CheckCircle2;
        const tempo = duration ?? (erro ? 7000 : 4000);
        return (
          <div key={id} role={erro ? "alert" : "status"}
            className={`pointer-events-auto relative overflow-hidden flex items-start gap-3 rounded-2xl border bg-white p-4 pr-10 shadow-xl transition-all duration-300 ${open ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"} ${erro ? "border-red-200" : "border-gray-100"}`}>
            <Icone className={`w-5 h-5 shrink-0 mt-0.5 ${erro ? "text-red-600" : "text-emerald-600"}`} aria-hidden="true" />
            <div className="grid gap-0.5 min-w-0">
              {title && <p className="text-sm font-semibold text-gray-900">{title}</p>}
              {description && <p className="text-sm text-gray-600">{description}</p>}
              {action}
            </div>
            <button type="button" onClick={() => dismiss(id)} className="absolute right-2 top-2 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100" aria-label="Fechar aviso">
              <X className="h-4 w-4" />
            </button>
            {open && tempo !== Infinity && (
              <span className={`absolute left-0 bottom-0 h-1 ${erro ? "bg-red-500" : "bg-emerald-500"}`} style={{ animation: `toast-tempo ${tempo}ms linear forwards` }} aria-hidden="true" />
            )}
          </div>
        );
      })}
      <style>{"@keyframes toast-tempo { from { width: 100% } to { width: 0% } }"}</style>
    </div>
  );
}
