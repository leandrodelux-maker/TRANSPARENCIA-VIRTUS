import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, CalendarCheck, Clock, Target, CalendarClock } from "lucide-react";
import FolhaFrequencia, { horas } from "./FolhaFrequencia";

export default function DetalheServidor({ servidor, competencia, onClose }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["ponto-detalhe", servidor?.public_id, competencia],
    enabled: !!servidor,
    retry: false,
    queryFn: async () => (await base44.functions.invoke("buscarDetalheServidor", { public_id: servidor.public_id, competencia })).data,
  });
  const cfg = data?.employee?.schedule_config;
  const [ano, mes] = (competencia || "").split("-");
  const cards = [
    { l: "Dias trabalhados", v: servidor?.worked_days ?? 0, I: CalendarCheck },
    { l: "Horas trabalhadas", v: horas(servidor?.worked_hours), I: Clock },
    { l: "Horas previstas", v: horas(servidor?.expected_hours), I: Target },
    { l: "Jornada", v: cfg ? `${cfg.start_time}–${cfg.end_time}` : "—", I: CalendarClock },
  ];

  return (
    <Dialog open={!!servidor} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-5xl max-h-[88vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="capitalize">{servidor?.name?.toLowerCase()}</DialogTitle></DialogHeader>
        <p className="text-sm text-gray-500">{servidor?.position} · {servidor?.unit_name} · Competência {mes}/{ano}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {cards.map(({ l, v, I }) => (
            <div key={l} className="rounded-xl border border-gray-100 bg-gray-50 p-3">
              <p className="text-xs text-gray-500 flex items-center gap-1"><I className="w-3.5 h-3.5" />{l}</p>
              <p className="text-lg font-bold text-gray-900">{v}</p>
            </div>
          ))}
        </div>
        {cfg?.break_start && <p className="text-xs text-gray-500">Intervalo previsto: {cfg.break_start} às {cfg.break_end}</p>}
        <h3 className="font-semibold text-gray-900 mt-2">Folha de frequência</h3>
        {isLoading && <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-institucional" /></div>}
        {error && <p className="text-sm text-red-600 py-6">Não foi possível carregar a folha de frequência deste servidor.</p>}
        {data?.days?.length > 0 && <FolhaFrequencia days={data.days} />}
        {data && !data.days?.length && <p className="text-sm text-gray-500 py-6">Nenhum registro nesta competência.</p>}
      </DialogContent>
    </Dialog>
  );
}