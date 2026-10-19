import React, { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { buscarMedicamentosFarmacia } from "@/lib/farmaciaApi";
import MedicamentoLinha from "./medicamentos/MedicamentoLinha";

const FILTROS = [
  { v: "todos", l: "Todos" },
  { v: "disponivel", l: "Disponível" },
  { v: "baixo", l: "Estoque baixo" },
  { v: "indisponivel", l: "Indisponível" },
];

export default function MedicamentosEmbed() {
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("todos");

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["farmacia-api", busca, status],
    queryFn: ({ pageParam }) => buscarMedicamentosFarmacia({ pagina: pageParam, porPagina: 50, busca, status }),
    initialPageParam: 1,
    getNextPageParam: (u) => (u.paginacao.pagina < u.paginacao.total_paginas ? u.paginacao.pagina + 1 : undefined),
  });

  const itens = data?.pages.flatMap((p) => p.dados) || [];
  const total = data?.pages[0]?.paginacao.total ?? 0;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Medicamentos da Farmácia Básica</h2>
        <p className="text-gray-500">Disponibilidade em tempo real dos medicamentos da rede municipal.</p>
      </div>
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input aria-label="Buscar medicamento" placeholder="Buscar por nome ou princípio ativo..." value={busca} onChange={(e) => setBusca(e.target.value)} className="pl-9 h-11" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por situação">
          {FILTROS.map((f) => (
            <Button key={f.v} variant={status === f.v ? "default" : "outline"} className="h-11" aria-pressed={status === f.v} onClick={() => setStatus(f.v)}>{f.l}</Button>
          ))}
        </div>
      </div>
      <div className="admin-card">
        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
        ) : itens.length === 0 ? (
          <p className="text-center text-gray-500 py-12">Nenhum medicamento encontrado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr><th>Medicamento</th><th>Apresentação</th><th>Concentração</th><th>Categoria</th><th>Situação</th><th>Atualizado em</th></tr></thead>
              <tbody>{itens.map((m) => <MedicamentoLinha key={m.id} m={m} />)}</tbody>
            </table>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{itens.length} de {total} medicamentos</span>
        {hasNextPage && (
          <Button variant="outline" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
            {isFetchingNextPage ? "Carregando..." : "Carregar mais"}
          </Button>
        )}
      </div>
    </section>
  );
}