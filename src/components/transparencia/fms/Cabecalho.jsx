import React from "react";
import { ChevronRight, ExternalLink, Scale } from "lucide-react";
import { BuscaTransparencia } from "./comum";

// ---------- Cabeçalho das páginas internas ----------

export default function Cabecalho({ cor, Icone, trilha, eyebrow, titulo, desc, lei, linkOficial, onNavigate, lado }) {
  return (
    <header className="relative z-20 text-white print:text-gray-900" style={{ background: `linear-gradient(120deg, ${cor} 0%, ${cor} 45%, color-mix(in srgb, ${cor} 70%, #0b1f1a) 100%)` }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none print:hidden" aria-hidden="true">
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        {Icone && <Icone className="absolute right-6 -bottom-10 h-56 w-56 opacity-10 hidden md:block" />}
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 relative">
        <nav aria-label="Você está aqui" className="flex flex-wrap items-center gap-1 text-xs text-white/80 print:hidden">
          {trilha.map((b, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3 opacity-70" aria-hidden="true" />}
              {b.onClick ? <button type="button" onClick={b.onClick} className="hover:text-white hover:underline underline-offset-2">{b.label}</button> : <span className="text-white font-semibold">{b.label}</span>}
            </span>
          ))}
        </nav>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-end">
          <div>
            {eyebrow && <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{eyebrow}</p>}
            <h1 className="text-3xl md:text-4xl font-bold leading-tight mt-1">{titulo}</h1>
            {desc && <p className="text-sm md:text-base text-white/85 mt-2 max-w-2xl leading-relaxed">{desc}</p>}
            <div className="flex flex-wrap gap-2 mt-4">
              {lei && <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 px-3 py-1.5 rounded-full"><Scale className="h-3.5 w-3.5" aria-hidden="true" />{lei}</span>}
              {linkOficial && (
                <a href={linkOficial} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full transition print:hidden">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Fonte oficial: Portal de Moiporá
                </a>
              )}
            </div>
          </div>
          <div className="print:hidden">{lado || <BuscaTransparencia onNavigate={onNavigate} />}</div>
        </div>
      </div>
    </header>
  );
}

