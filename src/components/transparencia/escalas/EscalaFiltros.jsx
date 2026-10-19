import React from "react";
import { Search, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIAS, TURNOS } from "@/lib/escalas";

export default function EscalaFiltros({ filtros, unidades, onChange, onLimpar }) {
  const temFiltro = filtros.q || filtros.unidade !== "todas" || filtros.categoria !== "todas" || filtros.turno !== "todos" || filtros.tipo !== "todos";
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      <div className="relative lg:col-span-1">
        <label htmlFor="busca-escala" className="sr-only">Nome do profissional ou especialidade</label>
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          id="busca-escala"
          type="search"
          value={filtros.q}
          onChange={(e) => onChange({ q: e.target.value })}
          placeholder="Profissional ou especialidade"
          className="h-11 w-full pl-9 pr-3 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-institucional/40"
        />
      </div>
      <Select value={filtros.unidade} onValueChange={(v) => onChange({ unidade: v })}>
        <SelectTrigger className="h-11 rounded-lg bg-white" aria-label="Unidade de saúde"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="todas">Todas as unidades</SelectItem>
          {unidades.map((u) => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filtros.categoria} onValueChange={(v) => onChange({ categoria: v })}>
        <SelectTrigger className="h-11 rounded-lg bg-white" aria-label="Categoria profissional"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="todas">Todas as categorias</SelectItem>
          {Object.entries(CATEGORIAS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filtros.turno} onValueChange={(v) => onChange({ turno: v })}>
        <SelectTrigger className="h-11 rounded-lg bg-white" aria-label="Turno"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos os turnos</SelectItem>
          {Object.entries(TURNOS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
        </SelectContent>
      </Select>
      <div className="flex gap-2">
        <Select value={filtros.tipo} onValueChange={(v) => onChange({ tipo: v })}>
          <SelectTrigger className="h-11 rounded-lg bg-white flex-1" aria-label="Tipo de escala"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            <SelectItem value="saude">Assistência à saúde</SelectItem>
            <SelectItem value="apoio">Motoristas e apoio</SelectItem>
          </SelectContent>
        </Select>
        {temFiltro && (
          <button type="button" onClick={onLimpar} className="h-11 px-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1" aria-label="Limpar filtros">
            <X className="w-4 h-4" /><span className="hidden xl:inline">Limpar</span>
          </button>
        )}
      </div>
    </div>
  );
}