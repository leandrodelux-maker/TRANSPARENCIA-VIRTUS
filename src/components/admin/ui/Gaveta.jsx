import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// Painel lateral do admin, com a mesma API do Dialog do shadcn (Dialog, DialogContent, DialogHeader,
// DialogTitle...). Todos os formulários do painel abrem à direita, com o cabeçalho na cor do módulo
// e o nome do módulo em que se está publicando, em vez de uma janela no meio da tela.

export const ModuloAdmin = React.createContext({ rotulo: "Painel", cor: "#0b4f5f", Icone: null });

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;
const DialogPortal = DialogPrimitive.Portal;

const LARGURA = { md: "sm:max-w-lg", lg: "sm:max-w-xl", xl: "sm:max-w-xl", "2xl": "sm:max-w-2xl", "3xl": "sm:max-w-3xl", "4xl": "sm:max-w-4xl", "5xl": "sm:max-w-5xl" };
// Mantém só as classes que fazem sentido num painel lateral (tira largura máxima, altura e rolagem da janela).
function classesDoPainel(className = "") {
  const tamanho = className.match(/(?:^|\s)(?:sm:)?max-w-(md|lg|xl|2xl|3xl|4xl|5xl)\b/)?.[1] || "xl";
  const resto = className.split(/\s+/).filter((c) => c && !/^(sm:)?max-w-|^max-h-|^overflow-|^h-\[|^w-\[/.test(c)).join(" ");
  return { largura: LARGURA[tamanho] || LARGURA.xl, resto };
}

const DialogContent = React.forwardRef(({ className, children, ...props }, ref) => {
  const { largura, resto } = classesDoPainel(className);
  const { cor } = React.useContext(ModuloAdmin);
  return (
    <DialogPortal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <DialogPrimitive.Content
        ref={ref}
        style={{ "--gaveta-cor": cor }}
        className={cn(
          "fixed inset-y-0 right-0 z-50 w-full h-full bg-gray-50 shadow-2xl flex flex-col overflow-y-auto",
          "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right data-[state=open]:duration-300 data-[state=closed]:duration-200",
          largura,
        )}
        {...props}>
        <div className={cn("relative flex-1 p-5 sm:p-7 space-y-4", resto)}>{children}</div>
        <DialogPrimitive.Close className="absolute right-4 top-4 h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
          <X className="h-4 w-4" /><span className="sr-only">Fechar</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
});
DialogContent.displayName = "GavetaContent";

// Cabeçalho colorido, colado no topo do painel, com o módulo onde o conteúdo será publicado.
function DialogHeader({ className, children, ...props }) {
  const { rotulo, Icone } = React.useContext(ModuloAdmin);
  return (
    <div className={cn("relative -mx-5 -mt-5 sm:-mx-7 sm:-mt-7 mb-2 px-5 sm:px-7 pt-6 pb-6 pr-16 text-white overflow-hidden", className)}
      style={{ background: "linear-gradient(135deg, var(--gaveta-cor), color-mix(in srgb, var(--gaveta-cor) 58%, #0b1f1a))" }} {...props}>
      <div className="absolute inset-0 opacity-[0.12] pointer-events-none" aria-hidden="true" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }} />
      {Icone && <Icone className="absolute -right-6 -bottom-8 w-36 h-36 opacity-10 pointer-events-none" aria-hidden="true" />}
      <p className="relative flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
        {Icone && <Icone className="w-3.5 h-3.5" aria-hidden="true" />}{rotulo}
      </p>
      <div className="relative mt-1.5 space-y-1">{children}</div>
    </div>
  );
}

const DialogFooter = ({ className, ...props }) => (
  <div className={cn("sticky bottom-0 -mx-5 sm:-mx-7 -mb-5 sm:-mb-7 mt-6 px-5 sm:px-7 py-4 bg-white/95 backdrop-blur border-t flex flex-col-reverse sm:flex-row sm:justify-end gap-2", className)} {...props} />
);

const DialogTitle = React.forwardRef(({ className, ...props }, ref) => (
  <DialogPrimitive.Title ref={ref} className={cn("text-xl sm:text-2xl font-bold leading-snug text-white", className)} {...props} />
));
DialogTitle.displayName = "GavetaTitle";

const DialogDescription = React.forwardRef(({ className, ...props }, ref) => (
  <DialogPrimitive.Description ref={ref} className={cn("text-sm text-white/85", className)} {...props} />
));
DialogDescription.displayName = "GavetaDescription";

export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription };
