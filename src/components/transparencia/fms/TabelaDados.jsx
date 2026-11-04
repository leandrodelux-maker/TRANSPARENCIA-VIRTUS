import React, { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";

// Tabela do modelo legis-luxe: ordenação por coluna, paginação e clique na linha para ver o detalhe.
// colunas: [{ key, label, render?, align?, className? }]
export default function TabelaDados({ colunas, dados, tamanhoPagina = 15, onLinha, cor = "#0b4f5f", vazio = "Nenhum registro encontrado." }) {
  const [pagina, setPagina] = useState(0);
  const [ordem, setOrdem] = useState({ key: null, dir: "asc" });

  useEffect(() => setPagina(0), [dados]);

  const ordenados = ordem.key
    ? [...dados].sort((a, b) => {
        const va = a[ordem.key], vb = b[ordem.key];
        const cmp = typeof va === "number" || typeof vb === "number"
          ? (Number(va) || 0) - (Number(vb) || 0)
          : String(va ?? "").localeCompare(String(vb ?? ""), "pt-BR", { numeric: true });
        return ordem.dir === "asc" ? cmp : -cmp;
      })
    : dados;

  const total = Math.ceil(ordenados.length / tamanhoPagina);
  const pag = ordenados.slice(pagina * tamanhoPagina, (pagina + 1) * tamanhoPagina);
  const ordenar = (key) => setOrdem((o) => (o.key === key ? { key, dir: o.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));

  const paginas = Array.from({ length: Math.min(total, 7) }, (_, i) => {
    if (total <= 7 || pagina < 4) return i;
    if (pagina > total - 4) return total - 7 + i;
    return pagina - 3 + i;
  });

  return (
    <div>
      <div className="overflow-x-auto bg-white border border-gray-100 rounded-2xl shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100" style={{ backgroundColor: `${cor}0d` }}>
              {colunas.map((c) => (
                <th key={c.key} scope="col" className={`px-4 py-3 font-semibold text-gray-700 whitespace-nowrap ${c.align === "right" ? "text-right" : "text-left"}`}
                  aria-sort={ordem.key === c.key ? (ordem.dir === "asc" ? "ascending" : "descending") : undefined}>
                  <button type="button" onClick={() => ordenar(c.key)} className={`inline-flex items-center gap-1 hover:text-gray-900 ${c.align === "right" ? "flex-row-reverse" : ""}`}>
                    {c.label}
                    {ordem.key === c.key
                      ? (ordem.dir === "asc" ? <ArrowUp className="h-3 w-3" style={{ color: cor }} /> : <ArrowDown className="h-3 w-3" style={{ color: cor }} />)
                      : <ArrowUpDown className="h-3 w-3 opacity-40" />}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pag.length === 0 ? (
              <tr><td colSpan={colunas.length} className="px-4 py-10 text-center text-gray-500">{vazio}</td></tr>
            ) : pag.map((linha, i) => (
              <tr key={linha.id || i} onClick={onLinha ? () => onLinha(linha) : undefined}
                onKeyDown={onLinha ? (e) => e.key === "Enter" && onLinha(linha) : undefined}
                tabIndex={onLinha ? 0 : undefined}
                className={`border-b border-gray-50 last:border-b-0 hover:bg-gray-50/80 ${onLinha ? "cursor-pointer focus:outline-none focus-visible:bg-amber-50" : ""}`}>
                {colunas.map((c) => (
                  <td key={c.key} className={`px-4 py-3 text-gray-800 align-top ${c.align === "right" ? "text-right tabular-nums whitespace-nowrap" : ""} ${c.className || ""}`}>
                    {c.render ? c.render(linha[c.key], linha) : (linha[c.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {total > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 text-sm">
          <span className="text-gray-500">
            Mostrando {pagina * tamanhoPagina + 1}–{Math.min((pagina + 1) * tamanhoPagina, ordenados.length)} de {ordenados.length.toLocaleString("pt-BR")}
          </span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPagina(0)} disabled={pagina === 0} className="px-2 h-9 rounded-lg text-xs hover:bg-gray-100 disabled:opacity-30">Primeira</button>
            <button onClick={() => setPagina(Math.max(0, pagina - 1))} disabled={pagina === 0} aria-label="Página anterior" className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
            {paginas.map((p) => (
              <button key={p} onClick={() => setPagina(p)} aria-current={p === pagina ? "page" : undefined}
                className={`w-9 h-9 rounded-lg text-sm ${p === pagina ? "text-white font-semibold" : "hover:bg-gray-100"}`}
                style={p === pagina ? { backgroundColor: cor } : undefined}>{p + 1}</button>
            ))}
            <button onClick={() => setPagina(Math.min(total - 1, pagina + 1))} disabled={pagina >= total - 1} aria-label="Próxima página" className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
            <button onClick={() => setPagina(total - 1)} disabled={pagina >= total - 1} className="px-2 h-9 rounded-lg text-xs hover:bg-gray-100 disabled:opacity-30">Última</button>
          </div>
        </div>
      )}
    </div>
  );
}
