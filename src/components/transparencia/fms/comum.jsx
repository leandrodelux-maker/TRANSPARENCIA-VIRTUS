import React, { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, ArrowRight, CornerDownLeft } from "lucide-react";
import { buscarTodosFMS } from "@/lib/transparenciaFMS";
import { buscarItens } from "@/lib/transparenciaCatalogo";

export function useRegistrosFMS(dataset, exercicio, { enabled = true } = {}) {
  return useQuery({
    queryKey: ["fms-publico", dataset, exercicio],
    queryFn: () => buscarTodosFMS({ tipo: dataset, exercicio: Number(exercicio), publicado: true }),
    enabled: enabled && !!dataset && !!exercicio,
    staleTime: 5 * 60 * 1000,
  });
}

// Abre um item do catálogo: páginas de outro módulo vão para a aba delas; as demais, para a página do item.
export const abrirItem = (onNavigate, item) => {
  if (item.tipo === "rota") window.location.assign(item.to);
  else if (item.tipo === "modulo") onNavigate(item.tab);
  else onNavigate("transparencia", { item: item.slug });
};

export function BuscaTransparencia({ onNavigate, size = "md", placeholder = "O que você procura? Ex.: contratos, remédio, fila..." }) {
  const [termo, setTermo] = useState("");
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const caixa = useRef(null);
  const resultados = buscarItens(termo, 7);

  useEffect(() => {
    const fora = (e) => caixa.current && !caixa.current.contains(e.target) && setAberto(false);
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, []);
  useEffect(() => setAtivo(0), [termo]);

  const escolher = (item) => { setAberto(false); setTermo(""); abrirItem(onNavigate, item); };
  const teclado = (e) => {
    if (!resultados.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setAtivo((a) => (a + 1) % resultados.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAtivo((a) => (a - 1 + resultados.length) % resultados.length); }
    else if (e.key === "Enter") { e.preventDefault(); escolher(resultados[ativo]); }
    else if (e.key === "Escape") setAberto(false);
  };
  const grande = size === "lg";

  return (
    <div ref={caixa} className="relative" role="search">
      <label htmlFor={`busca-tp-${size}`} className="sr-only">Buscar na transparência</label>
      <Search className={`absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 ${grande ? "w-5 h-5" : "w-4 h-4"}`} aria-hidden="true" />
      <input
        id={`busca-tp-${size}`}
        value={termo}
        onChange={(e) => { setTermo(e.target.value); setAberto(true); }}
        onFocus={() => setAberto(true)}
        onKeyDown={teclado}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={aberto && resultados.length > 0}
        aria-controls={`busca-tp-lista-${size}`}
        className={`w-full rounded-2xl bg-white text-gray-900 placeholder:text-gray-400 shadow-xl shadow-black/10 border border-white/40 focus:outline-none focus:ring-4 focus:ring-amber-300/50 ${grande ? "h-14 pl-12 pr-4 text-base" : "h-12 pl-11 pr-4 text-sm"}`}
      />
      {aberto && termo.trim().length > 1 && (
        <ul id={`busca-tp-lista-${size}`} role="listbox" className="absolute z-50 left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden text-left">
          {resultados.length === 0 ? (
            <li className="px-4 py-4 text-sm text-gray-500">Nada encontrado para "{termo}". Tente outra palavra ou faça um pedido pela Ouvidoria.</li>
          ) : resultados.map((item, i) => (
            <li key={item.slug} role="option" aria-selected={i === ativo}>
              <button type="button" onMouseEnter={() => setAtivo(i)} onClick={() => escolher(item)}
                className={`w-full flex items-start gap-3 px-4 py-3 text-left transition ${i === ativo ? "bg-gray-50" : ""}`}>
                <span className="mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: item.tema.color }}>
                  <item.tema.icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-gray-900">{item.label}</span>
                  <span className="block text-xs text-gray-500 line-clamp-1">{item.tema.label} · {item.desc}</span>
                </span>
                {i === ativo ? <CornerDownLeft className="w-4 h-4 text-gray-400 mt-2" aria-hidden="true" /> : <ArrowRight className="w-4 h-4 text-gray-300 mt-2" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TituloSecao({ eyebrow, titulo, desc, children }) {
  return (
    <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-institucional">{eyebrow}</p>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">{titulo}</h2>
        {desc && <p className="text-gray-600 mt-2 max-w-2xl">{desc}</p>}
      </div>
      {children}
    </div>
  );
}
