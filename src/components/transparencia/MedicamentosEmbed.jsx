import React, { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";

const URL = "https://farmacia.virtusgov.com.br/?municipio=farmagov-moipora";

export default function MedicamentosEmbed() {
  const [altura, setAltura] = useState(4000);

  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== "https://farmacia.virtusgov.com.br") return;
      const h = typeof e.data === "number" ? e.data : e.data?.height;
      if (h > 0) setAltura(h);
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  return (
    <div className="w-full">
      <iframe
        src={URL}
        title="Farmácia Básica - Estoque de Medicamentos"
        className="w-full border-0 block"
        style={{ height: altura }}
        scrolling="no"
      />
      <div className="py-3 text-sm">
        <a href={URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-institucional hover:underline">
          Abrir em nova aba <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}