import React from "react";
import { ExternalLink } from "lucide-react";

const URL = "https://farmacia.virtusgov.com.br/?municipio=farmagov-moipora";

export default function MedicamentosEmbed() {
  return (
    <div className="admin-card">
      <iframe
        src={URL}
        title="Farmácia Básica - Estoque de Medicamentos"
        className="w-full h-[85vh] min-h-[600px] border-0"
        loading="lazy"
      />
      <div className="px-5 py-3 text-sm text-gray-500 border-t border-gray-100">
        <a href={URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-institucional hover:underline">
          Abrir em nova aba <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}