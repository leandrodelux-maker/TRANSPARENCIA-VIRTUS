import React, { useEffect, useState } from "react";
import { Check, ExternalLink, Link2, MessageCircleQuestion, Printer, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { FICHAS } from "./fichas";

// Painel lateral de detalhe, no modelo do portal legis-luxe: cabeçalho na cor do tema com os números
// principais, abas com tudo o que se sabe do registro e o link para compartilhar (?registro=).
export default function PainelLateral({ item, dataset, registro, ctx, linkOficial, onFechar }) {
  const ficha = FICHAS[dataset];
  const cor = item.tema.color;
  const [aba, setAba] = useState(null);
  const [copiado, setCopiado] = useState(false);
  useEffect(() => { setAba(null); }, [registro?.id]);

  const abas = registro && ficha ? ficha.abas({ r: registro, ctx, cor }).filter((a) => a.contagem !== 0) : [];
  const ativa = abas.find((a) => a.id === aba) || abas[0];

  const copiar = () => {
    navigator.clipboard?.writeText(window.location.href)
      .then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800); })
      .catch(() => {});
  };

  return (
    <Sheet open={!!registro} onOpenChange={(aberto) => !aberto && onFechar()}>
      <SheetContent side="right"
        className="w-full sm:max-w-2xl lg:max-w-3xl p-0 gap-0 overflow-y-auto bg-gray-50 [&>button:first-child]:hidden print:static print:max-w-none">
        {registro && ficha && (
          <>
            <div className="relative text-white" style={{ background: `linear-gradient(135deg, ${cor}, color-mix(in srgb, ${cor} 62%, #0b1f1a))` }}>
              <div className="absolute inset-0 opacity-[0.12] pointer-events-none" aria-hidden="true"
                style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }} />
              <item.tema.icon className="absolute -right-8 -bottom-10 w-48 h-48 opacity-[0.07] pointer-events-none" aria-hidden="true" />
              <div className="relative p-5 sm:p-7">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80 min-w-0 truncate">{item.label}</span>
                  <span className="flex items-center gap-1.5 print:hidden">
                    <button type="button" onClick={copiar} className="inline-flex items-center gap-1.5 h-8 rounded-full px-3 text-xs font-semibold whitespace-nowrap bg-white/15 hover:bg-white/25 transition">
                      {copiado ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Link2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span className={copiado ? "" : "sr-only sm:not-sr-only"}>{copiado ? "Link copiado" : "Copiar link"}</span>
                    </button>
                    <button type="button" onClick={() => window.print()} className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition" aria-label="Imprimir">
                      <Printer className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={onFechar} className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition">
                      <X className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Fechar</span>
                    </button>
                  </span>
                </div>
                <SheetTitle className="sr-only">{item.label}</SheetTitle>
                <SheetDescription className="sr-only">Detalhes do registro</SheetDescription>
                {ficha.cabecalho({ r: registro, ctx, cor })}
              </div>
            </div>

            <div className="p-5 sm:p-7">
              {abas.length > 1 && (
                <div role="tablist" aria-label="Seções do detalhe" className="flex gap-1 overflow-x-auto -mx-1 px-1 mb-5 border-b border-gray-200">
                  {abas.map((a) => {
                    const sel = a.id === ativa?.id;
                    return (
                      <button key={a.id} type="button" role="tab" aria-selected={sel} onClick={() => setAba(a.id)}
                        className={`relative shrink-0 inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-semibold transition ${sel ? "text-gray-900" : "text-gray-500 hover:text-gray-900"}`}>
                        {a.rotulo}
                        {a.contagem != null && (
                          <span className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center ${sel ? "text-white" : "bg-gray-100 text-gray-500"}`}
                            style={sel ? { backgroundColor: cor } : undefined}>{a.contagem}</span>
                        )}
                        {sel && <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-full" style={{ backgroundColor: cor }} aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
              <div role="tabpanel">{ativa?.conteudo}</div>

              <div className="mt-8 pt-5 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs print:hidden">
                {linkOficial
                  ? <a href={linkOficial} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-gray-500 hover:text-gray-900"><ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />Fonte oficial: Portal de Moiporá</a>
                  : <span />}
                <a href="/Ouvidoria" className="inline-flex items-center gap-1.5 font-semibold" style={{ color: cor }}><MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />Tem dúvida sobre este registro? Pergunte</a>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
