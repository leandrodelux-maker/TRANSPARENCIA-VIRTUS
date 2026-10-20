import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format, parseISO } from "date-fns";
import { FileText, Download, Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CATEGORIAS_DOC } from "@/lib/documentos";
import VisualizarDocumento from "./VisualizarDocumento";

export default function DocumentosPublicos({ categoria, onNavigate }) {
  const [busca, setBusca] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["docs-publicos", categoria, busca],
    queryFn: () => base44.entities.DocumentoPublico.filter(
      { categoria, publicado: true, ...(busca ? { titulo: { $regex: busca, $options: "i" } } : {}) },
      { sort: "-data_publicacao", limit: 100 }
    ),
  });
  const docs = data?.items || [];
  const cat = CATEGORIAS_DOC[categoria];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{cat.label}</h1>
        <p className="text-gray-600 mt-1">{cat.desc}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(CATEGORIAS_DOC).map(([k, c]) => (
          <button key={k} type="button" onClick={() => onNavigate(k)}
            className={`px-4 min-h-[44px] rounded-full text-sm font-medium border ${k === categoria ? "bg-institucional text-white border-institucional" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"}`}>
            {c.label}
          </button>
        ))}
      </div>
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por título..." className="pl-9 h-11 bg-white" aria-label="Buscar documento" />
      </div>
      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-institucional" /></div>
      ) : docs.length === 0 ? (
        <div className="admin-card p-10 text-center text-gray-500">Nenhum documento publicado nesta categoria.</div>
      ) : (
        <div className="grid gap-3">
          {docs.map((d) => (
            <div key={d.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-institucional-soft flex items-center justify-center shrink-0"><FileText className="w-5 h-5 text-institucional" /></div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{d.titulo}</p>
                <p className="text-xs text-gray-500 mt-0.5">{[d.numero, d.data_publicacao && `Publicado em ${format(parseISO(d.data_publicacao), "dd/MM/yyyy")}`].filter(Boolean).join(" · ")}</p>
                {d.descricao && <p className="text-sm text-gray-600 mt-1.5">{d.descricao}</p>}
              </div>
              {d.arquivo_url && <VisualizarDocumento doc={d} />}
              {d.arquivo_url && (
                <a href={d.arquivo_url} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg bg-institucional text-white text-sm font-medium shrink-0">
                  <Download className="w-4 h-4" /><span className="hidden sm:inline">Baixar</span>
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}