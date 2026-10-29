import React from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CODIGOS, codigoDaEscala } from "@/lib/codigosEscala";

export default function GradeCelula({ escala, fimDeSemana, canEdit, onEscolher, codigos }) {
  const tabela = codigos || CODIGOS;
  const cod = escala ? (escala.codigo || codigoDaEscala(escala)) : null;
  const classe = cod && tabela[cod] ? tabela[cod].classe : cod ? "bg-gray-100 text-gray-700 border-gray-300" : "";
  const base = `w-7 h-7 md:w-9 md:h-9 rounded md:rounded-md border text-[10px] md:text-xs leading-none font-bold flex items-center justify-center ${classe || (fimDeSemana ? "bg-gray-200 border-gray-300" : "bg-white border-gray-200")}`;
  const titulo = escala ? `${escala.hora_entrada} - ${escala.hora_saida}` : "Sem escala";

  if (!canEdit) return <div className={base} title={titulo}>{cod}</div>;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className={`${base} hover:ring-2 hover:ring-green-500 focus-visible:ring-2 focus-visible:ring-green-600`} title={titulo} aria-label={titulo}>{cod}</button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {Object.entries(tabela).map(([k, c]) => (
          <DropdownMenuItem key={k} onClick={() => onEscolher(k)}>
            <span className={`inline-flex w-8 h-6 mr-2 items-center justify-center rounded border text-xs font-bold ${c.classe}`}>{k}</span>
            {c.label} <span className="ml-2 text-xs text-gray-500">{c.desc}</span>
          </DropdownMenuItem>
        ))}
        {escala && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600" onClick={() => onEscolher(null)}>Remover escala</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}