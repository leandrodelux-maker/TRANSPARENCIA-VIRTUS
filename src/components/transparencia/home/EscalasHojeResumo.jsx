import React, { useState, useMemo } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar, CalendarRange, ArrowRight } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useEscalasPeriodo, filtrarEscalas, ultimaAtualizacao, CATEGORIAS } from "@/lib/escalas";
import EscalaCard from "../escalas/EscalaCard";

export default function EscalasHojeResumo({ onNavigate }) {
  const hoje = format(new Date(), "yyyy-MM-dd");
  const [unidade, setUnidade] = useState("todas");
  const [categoria, setCategoria] = useState("todas");
  const { escalas, unidades, isLoading } = useEscalasPeriodo(hoje, hoje);
  const filtradas = useMemo(() => filtrarEscalas(escalas, { q: "", unidade, categoria, turno: "todos", tipo: "todos" }), [escalas, unidade, categoria]);
  const atualizado = ultimaAtualizacao(escalas);

  return (
    <section aria-labelledby="escalas-hoje" className="bg-white rounded-2xl border border-gray-200 p-5 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h2 id="escalas-hoje" className="text-xl font-semibold text-gray-900">Escalas de hoje</h2>
          <p className="text-sm text-gray-600 mt-1">Confira os profissionais e plantões da rede municipal · <span className="capitalize">{format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })}</span></p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={unidade} onValueChange={setUnidade}>
            <SelectTrigger className="h-10 w-52 rounded-lg" aria-label="Unidade"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as unidades</SelectItem>
              {unidades.filter((u) => u.ativa !== false).map((u) => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={categoria} onValueChange={setCategoria}>
            <SelectTrigger className="h-10 w-48 rounded-lg" aria-label="Categoria"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as categorias</SelectItem>
              {Object.entries(CATEGORIAS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? <Skeleton className="h-32 rounded-xl" /> : filtradas.length === 0 ? (
        <p className="text-sm text-gray-500 py-6 text-center bg-gray-50 rounded-xl">Nenhuma escala publicada para hoje com esses filtros.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtradas.slice(0, 6).map((e) => <EscalaCard key={e.id} escala={e} />)}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
        <p className="text-xs text-gray-500">{atualizado ? `Última atualização: ${format(atualizado, "dd/MM/yyyy 'às' HH:mm")}` : "Sem atualizações registradas para hoje"}</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => onNavigate?.("escalas")} className="h-10 px-4 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 inline-flex items-center gap-2">
            <Calendar className="w-4 h-4" />Ver hoje{filtradas.length > 6 ? ` (+${filtradas.length - 6})` : ""}
          </button>
          <button onClick={() => onNavigate?.("escalas", { modo: "semana" })} className="h-10 px-4 rounded-lg bg-institucional text-institucional-foreground text-sm font-medium hover:opacity-90 inline-flex items-center gap-2">
            <CalendarRange className="w-4 h-4" />Escalas da semana<ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}