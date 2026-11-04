import React, { useContext } from "react";
import { ModuloAdmin } from "./Gaveta";

// Cabeçalho das páginas do painel, no visual do Portal da Transparência: faixa na cor do módulo,
// ícone, grupo e descrição. As ações (busca, filtros, botões) ficam na barra branca logo abaixo.
export default function PageHeader({ title, description, children }) {
  const { cor, Icone, grupo } = useContext(ModuloAdmin);
  return (
    <div className="mb-6 rounded-3xl overflow-hidden border border-gray-100 shadow-sm bg-white">
      <div className="relative px-5 sm:px-7 py-6 text-white overflow-hidden" style={{ background: `linear-gradient(120deg, ${cor} 0%, ${cor} 45%, color-mix(in srgb, ${cor} 62%, #0b1f1a) 100%)` }}>
        <div className="absolute inset-0 opacity-[0.12] pointer-events-none" aria-hidden="true" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "20px 20px" }} />
        {Icone && <Icone className="absolute right-6 -bottom-10 h-40 w-40 opacity-10 pointer-events-none hidden sm:block" aria-hidden="true" />}
        <div className="relative flex items-center gap-4">
          {Icone && <span className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0"><Icone className="w-6 h-6" aria-hidden="true" /></span>}
          <div className="min-w-0">
            {grupo && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">{grupo}</p>}
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight">{title}</h2>
            {description && <p className="text-sm text-white/85 mt-1 max-w-3xl">{description}</p>}
          </div>
        </div>
      </div>
      {children && <div className="px-4 sm:px-6 py-3 flex items-center gap-2 flex-wrap justify-end bg-white">{children}</div>}
    </div>
  );
}
