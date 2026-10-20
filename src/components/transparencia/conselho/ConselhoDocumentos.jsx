import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format, parseISO } from "date-fns";
import { FileText, Download, Loader2 } from "lucide-react";
import { SUBCATEGORIAS_CONSELHO } from "@/lib/documentos";
import VisualizarDocumento from "@/components/transparencia/VisualizarDocumento";

export default function ConselhoDocumentos() {
  const [sub, setSub] = useState("atas");
  const { data, isLoading } = useQuery({
    queryKey: ["conselho-docs", sub],
    queryFn: () => base44.entities.DocumentoPublico.filter({ categoria: "conselho", subcategoria: sub, publicado: true }, { sort: "-data_publicacao", limit: 100 }),
  });
  const docs = data?.items || [];
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4" role="tablist">
        {Object.entries(SUBCATEGORIAS_CONSELHO).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={sub === k} onClick={() => setSub(k)}
            className={`px-4 min-h-[44px] rounded-full text-sm font-medium border ${sub === k ? "bg-institucional text-white border-institucional" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"}`}>{l}</button>
        ))}
      </div>
      {isLoading ? <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-institucional" /></div>
        : docs.length === 0 ? <div className="admin-card p-8 text-center text-gray-500">Nenhum documento nesta categoria.</div>
        : (
          <div className="admin-card mb-0 divide-y divide-gray-100">
            {docs.map((d) => (
              <div key={d.id} className="p-4 flex items-center gap-3">
                <FileText className="w-5 h-5 text-institucional shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{d.titulo}{d.numero && <span className="text-gray-400 font-normal"> · {d.numero}</span>}</p>
                  {d.descricao && <p className="text-sm text-gray-600">{d.descricao}</p>}
                  {d.data_publicacao && <p className="text-xs text-gray-400">{format(parseISO(d.data_publicacao), "dd/MM/yyyy")}</p>}
                </div>
                {d.arquivo_url && <VisualizarDocumento doc={d} />}
                {d.arquivo_url && <a href={d.arquivo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg bg-institucional text-white text-sm"><Download className="w-4 h-4" />Baixar</a>}
              </div>
            ))}
          </div>
        )}
    </div>
  );
}