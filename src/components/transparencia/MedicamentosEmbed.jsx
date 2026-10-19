import React, { useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Search, Loader2, Pill, Clock, RefreshCw, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { buscarMedicamentosFarmacia } from "@/lib/farmaciaApi";
import MedicamentoLinha from "./medicamentos/MedicamentoLinha";
import ResumoCards from "./medicamentos/ResumoCards";
import FiltrosStatus from "./medicamentos/FiltrosStatus";

export default function MedicamentosEmbed() {
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("todos");

  const resumoQ = useQuery({
    queryKey: ["farmacia-resumo"],
    queryFn: () => buscarMedicamentosFarmacia({ porPagina: 1 }).then((r) => r.resumo),
  });
  const [pagina, setPagina] = useState(1);
  const { data, isLoading, refetch, dataUpdatedAt, isFetching } = useQuery({
    queryKey: ["farmacia-api", busca, status, pagina],
    queryFn: () => buscarMedicamentosFarmacia({ pagina, porPagina: 20, busca, status }),
    placeholderData: (prev) => prev,
  });

  const itens = data?.dados || [];
  const total = data?.paginacao.total ?? 0;
  const totalPaginas = data?.paginacao.total_paginas ?? 1;
  const resumo = resumoQ.data;

  return (
    <section className="space-y-5">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0"><Pill className="w-7 h-7 text-emerald-600" /></div>
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Medicamentos da Farmácia Básica</h2>
          <p className="text-gray-500">Consulte a disponibilidade dos medicamentos fornecidos pela rede municipal de saúde.</p>
        </div>
      </div>

      <ResumoCards resumo={resumo} />

      <div className="flex items-center justify-between text-sm text-gray-500">
        <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />Dados atualizados em: {dataUpdatedAt ? <strong className="text-gray-700">{format(dataUpdatedAt, "d 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}</strong> : "—"}</span>
        <button onClick={() => { refetch(); resumoQ.refetch(); }} className="flex items-center gap-1.5 min-h-[44px] px-2 hover:text-gray-800">
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />Atualizar
        </button>
      </div>

      <div className="relative">
        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input aria-label="Buscar medicamento" placeholder="Digite o nome do medicamento ou princípio ativo..." value={busca} onChange={(e) => { setBusca(e.target.value); setPagina(1); }}
          className="w-full h-14 pl-12 pr-4 rounded-2xl border border-gray-200 bg-white shadow-sm text-base focus:outline-none focus:ring-2 focus:ring-emerald-500" />
      </div>

      <FiltrosStatus status={status} setStatus={(s) => { setStatus(s); setPagina(1); }} resumo={resumo} />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-gray-500 bg-white border border-gray-100 rounded-xl px-4 py-2.5">
        <strong className="text-gray-700">Legenda:</strong>
        <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /><b>Disponível</b> = medicamento disponível para dispensação</span>
        <span className="flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5 text-amber-600" /><b>Estoque baixo</b> = quantidade próxima ao limite mínimo</span>
        <span className="flex items-center gap-1"><XCircle className="w-3.5 h-3.5 text-rose-600" /><b>Indisponível</b> = estoque zerado no momento</span>
      </div>

      <div className="admin-card">
        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
        ) : itens.length === 0 ? (
          <p className="text-center text-gray-500 py-12">Nenhum medicamento encontrado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr><th>Medicamento</th><th>Apresentação</th><th>Concentração</th><th>Unidade</th><th>Disponibilidade</th><th className="text-right">Última atualização</th></tr></thead>
              <tbody>{itens.map((m) => <MedicamentoLinha key={m.id} m={m} />)}</tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>Exibindo {total ? (pagina - 1) * 20 + 1 : 0}–{(pagina - 1) * 20 + itens.length} de {total} medicamentos</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-11" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>Anterior</Button>
          <span className="px-2">Página {pagina} de {totalPaginas}</span>
          <Button variant="outline" className="h-11" disabled={pagina >= totalPaginas} onClick={() => setPagina(pagina + 1)}>Próxima</Button>
        </div>
      </div>
    </section>
  );
}