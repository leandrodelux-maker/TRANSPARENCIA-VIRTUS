import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/admin/ui/Gaveta";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { TURNOS } from "./CalendarioDia";

const Secao = ({ titulo, cor, itens, render }) => (
  <div>
    <h4 className={`text-sm font-semibold mb-2 ${cor}`}>{titulo} ({itens.length})</h4>
    {itens.length === 0 ? (
      <p className="text-sm text-gray-400">Nenhum registro.</p>
    ) : (
      <ul className="space-y-2">{itens.map((i) => <li key={i.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm">{render(i)}</li>)}</ul>
    )}
  </div>
);

export default function CalendarioDetalhe({ dia, eventos, nomes, onClose }) {
  const e = eventos || { saude: [], apoio: [], viagens: [] };
  const n = nomes || { funcs: {}, veics: {}, unids: {} };
  return (
    <Dialog open={!!dia} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="capitalize">{dia && format(dia, "EEEE, dd 'de' MMMM", { locale: ptBR })}</DialogTitle>
        </DialogHeader>
        <div className="space-y-5">
          <Secao titulo="Escalas de saúde" cor="text-teal-700" itens={e.saude} render={(i) => (
            <><b>{n.funcs[i.funcionario_id] || "Profissional"}</b> · {TURNOS[i.turno] || i.turno} · {i.hora_entrada}–{i.hora_saida}<div className="text-gray-500">{n.unids[i.unidade_id] || ""} {i.especialidade ? `· ${i.especialidade}` : ""}</div></>
          )} />
          <Secao titulo="Motoristas e guardas" cor="text-violet-700" itens={e.apoio} render={(i) => (
            <><b>{n.funcs[i.funcionario_id] || "Funcionário"}</b> · <span className="capitalize">{i.tipo}</span> · {TURNOS[i.turno] || i.turno} · {i.hora_entrada}–{i.hora_saida}<div className="text-gray-500">{n.unids[i.unidade_id] || "Sem unidade"}</div></>
          )} />
          <Secao titulo="Viagens da frota" cor="text-amber-700" itens={e.viagens} render={(i) => (
            <><b>{i.destino || "Sem destino"}</b> · {n.veics[i.veiculo_id] || "Veículo"}<div className="text-gray-500">Motorista: {n.funcs[i.motorista_id] || "-"} {i.finalidade ? `· ${i.finalidade}` : ""}</div></>
          )} />
        </div>
      </DialogContent>
    </Dialog>
  );
}