import React, { useState } from "react";
import { Eye, Download } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function VisualizarDocumento({ doc }) {
  const [aberto, setAberto] = useState(false);
  const imagem = /\.(png|jpe?g|gif|webp)$/i.test(doc.arquivo_url);
  return (
    <>
      <button type="button" onClick={() => setAberto(true)}
        className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg border border-institucional text-institucional bg-white text-sm font-medium shrink-0 hover:bg-institucional-soft">
        <Eye className="w-4 h-4" /><span className="hidden sm:inline">Visualizar</span>
      </button>
      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent className="max-w-5xl w-[95vw] h-[90vh] flex flex-col p-4">
          <DialogHeader className="flex-row items-center justify-between gap-3 pr-8">
            <DialogTitle className="text-base truncate">{doc.titulo}</DialogTitle>
            <a href={doc.arquivo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-institucional text-white text-sm shrink-0">
              <Download className="w-4 h-4" />Baixar
            </a>
          </DialogHeader>
          {imagem
            ? <div className="flex-1 overflow-auto flex justify-center bg-gray-50 rounded-lg"><img src={doc.arquivo_url} alt={doc.titulo} className="max-w-full object-contain" /></div>
            : <iframe src={doc.arquivo_url} title={doc.titulo} className="flex-1 w-full rounded-lg border bg-gray-50" />}
        </DialogContent>
      </Dialog>
    </>
  );
}