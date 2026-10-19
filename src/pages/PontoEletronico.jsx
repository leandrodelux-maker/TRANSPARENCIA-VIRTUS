import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";

const URL = "https://ponto.virtusgov.com.br/transparencia";

export default function PontoEletronico() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-institucional hover:underline"><ArrowLeft className="w-4 h-4" />Voltar</Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">Ponto Eletrônico</h1>
          <p className="text-sm text-gray-500">Jornada de trabalho em tempo real</p>
        </div>
        <a href={URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-11 px-4 rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50">
          <ExternalLink className="w-4 h-4" />Abrir em nova aba
        </a>
      </div>
      <iframe src={URL} title="Ponto Eletrônico - Jornada de trabalho" className="w-full h-[80vh] rounded-2xl border border-gray-100 shadow-sm bg-white" />
    </div>
  );
}