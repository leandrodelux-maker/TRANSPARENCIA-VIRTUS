import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

const fmt = (v) => (v && typeof v === "object" ? JSON.stringify(v) : String(v ?? "—"));

export default function DetalheServidor({ servidor, competencia, onClose }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["ponto-detalhe", servidor?.public_id, competencia],
    enabled: !!servidor,
    retry: false,
    queryFn: async () => (await base44.functions.invoke("buscarDetalheServidor", { public_id: servidor.public_id, competencia })).data,
  });
  const lista = data && Object.values(data).find(Array.isArray);
  const colunas = lista?.[0] ? Object.keys(lista[0]).filter(k => typeof lista[0][k] !== "object") : [];

  return (
    <Dialog open={!!servidor} onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="capitalize">{servidor?.name}</DialogTitle></DialogHeader>
        <p className="text-sm text-gray-500">{servidor?.position} · {servidor?.unit_name} · {competencia}</p>
        {isLoading && <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-institucional" /></div>}
        {error && <p className="text-sm text-red-600 py-6">Não foi possível carregar a frequência detalhada: a API de detalhes do ponto não está liberada para acesso público.</p>}
        {lista && (
          <div className="overflow-x-auto admin-card mb-0">
            <table className="w-full text-sm">
              <thead><tr>{colunas.map(c => <th key={c} className="text-left">{c}</th>)}</tr></thead>
              <tbody>{lista.map((l, i) => <tr key={i} className="border-t">{colunas.map(c => <td key={c}>{fmt(l[c])}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
        {data && !lista && <pre className="text-xs bg-gray-50 p-3 rounded-lg whitespace-pre-wrap">{JSON.stringify(data, null, 2)}</pre>}
      </DialogContent>
    </Dialog>
  );
}