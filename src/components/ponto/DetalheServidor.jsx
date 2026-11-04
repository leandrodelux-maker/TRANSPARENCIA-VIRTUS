import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { AlertCircle, CalendarCheck, CalendarDays, Check, Clock, Coffee, Link2, ListChecks, Loader2, Target, X } from "lucide-react";
import FolhaFrequencia, { CalendarioFrequencia } from "./FolhaFrequencia";
import { SeloSituacao } from "./ListaServidores";
import { Anel, COR_PONTO, faixaDe, horas, jornadaDe, mesExtenso, nomeProprio, percentual } from "./comum";

// Painel lateral com o resumo do servidor no mês, o calendário e a folha de frequência dia a dia.
export default function DetalheServidor({ servidor: s, competencia, onClose }) {
  const [dia, setDia] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const { data, isLoading, error } = useQuery({
    queryKey: ["ponto-detalhe", s?.public_id, competencia],
    enabled: !!s,
    retry: false,
    queryFn: async () => (await base44.functions.invoke("buscarDetalheServidor", { public_id: s.public_id, competencia })).data,
  });
  if (!s) return null;

  const cfg = data?.employee?.schedule_config;
  const f = faixaDe(s);
  const p = percentual(s);
  const dias = data?.days || [];
  const media = s.worked_days ? (Number(s.worked_hours) || 0) / s.worked_days : 0;
  const copiar = () => navigator.clipboard?.writeText(window.location.href).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800); }).catch(() => {});
  const selecionar = (d) => { setDia(d); if (d) setTimeout(() => document.getElementById(`dia-${d}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50); };

  return (
    <Sheet open onOpenChange={(a) => !a && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-2xl p-0 gap-0 overflow-y-auto bg-gray-50 [&>button:first-child]:hidden">
        <div className="relative text-white p-6 overflow-hidden" style={{ background: `linear-gradient(135deg, ${COR_PONTO}, color-mix(in srgb, ${COR_PONTO} 55%, #0b1f1a))` }}>
          <Clock className="absolute -right-8 -bottom-10 w-48 h-48 opacity-10" aria-hidden="true" />
          <div className="relative flex justify-between items-center mb-5">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">Ponto eletrônico · {mesExtenso(competencia)}</span>
            <span className="flex gap-1.5">
              <button type="button" onClick={copiar} className="inline-flex items-center gap-1.5 h-8 rounded-full px-3 text-xs font-semibold whitespace-nowrap shrink-0 bg-white/15 hover:bg-white/25">{copiado ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}<span className="hidden sm:inline">{copiado ? "Copiado" : "Copiar link"}</span></button>
              <button type="button" onClick={onClose} className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><X className="w-4 h-4" /><span className="sr-only">Fechar</span></button>
            </span>
          </div>
          <div className="relative flex items-center gap-5">
            <Anel valor={p} cor="#FCD34D" fundo="rgba(255,255,255,.18)" tamanho={104} espessura={10}>
              <span className="text-2xl font-bold leading-none">{p == null ? "—" : `${Math.round(p)}%`}</span>
              <span className="text-[10px] text-white/75 mt-1">da jornada</span>
            </Anel>
            <div className="min-w-0">
              <SheetTitle className="text-2xl font-bold text-white leading-tight">{nomeProprio(s.name)}</SheetTitle>
              <SheetDescription className="text-white/85 mt-1">{s.position}{s.unit_name ? ` · ${s.unit_name}` : ""}</SheetDescription>
              <div className="flex flex-wrap gap-1.5 mt-3">
                <span className="text-xs font-semibold bg-white/15 px-2.5 py-1 rounded-full">{jornadaDe(s.schedule_type).rotulo}</span>
                {s.situation && <span className="text-xs font-semibold bg-white text-gray-900 px-2.5 py-1 rounded-full">Situação: {s.situation}</span>}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              [Clock, "Horas registradas", horas(s.worked_hours)],
              [Target, "Horas previstas", horas(s.expected_hours)],
              [CalendarCheck, "Dias trabalhados", s.worked_days ?? 0],
              [ListChecks, "Média por dia", s.worked_days ? horas(media) : "—"],
            ].map(([I, r, v]) => (
              <div key={r} className="bg-white rounded-2xl border border-gray-100 p-3.5">
                <p className="text-[11px] font-semibold text-gray-500 flex items-center gap-1.5"><I className="w-3.5 h-3.5" />{r}</p>
                <p className="text-xl font-bold text-gray-900 mt-1 tabular-nums">{v}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl p-4 text-sm flex gap-3 border" style={{ backgroundColor: `${f.cor}12`, borderColor: `${f.cor}40` }}>
            <span className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: f.cor }} />
            <p className="text-gray-700">
              {Number(s.worked_hours) > 0
                ? <>Em {mesExtenso(competencia)}, <strong>{nomeProprio(s.name).split(" ")[0]}</strong> registrou <strong>{horas(s.worked_hours)}</strong>{Number(s.expected_hours) > 0 && <> das <strong>{horas(s.expected_hours)}</strong> previstas</>} em {s.worked_days} {s.worked_days === 1 ? "dia" : "dias"}.</>
                : <>Não há horas registradas em {mesExtenso(competencia)} para este servidor. Isso pode acontecer, por exemplo, em férias, licenças ou afastamentos.</>}
            </p>
          </div>

          {cfg && (
            <section className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-wrap gap-x-8 gap-y-3">
              <p className="w-full text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500">Jornada prevista</p>
              {cfg.start_time && <span className="flex items-center gap-2 text-sm"><Clock className="w-4 h-4 text-teal-700" /><span>Das <strong>{cfg.start_time}</strong> às <strong>{cfg.end_time}</strong></span></span>}
              {cfg.break_start && <span className="flex items-center gap-2 text-sm"><Coffee className="w-4 h-4 text-teal-700" /><span>Intervalo <strong>{cfg.break_start}</strong>–<strong>{cfg.break_end}</strong></span></span>}
            </section>
          )}

          <section className="bg-white rounded-2xl border border-gray-100 p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-3 flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5" />O mês num olhar</p>
            {isLoading && <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-teal-700" /></div>}
            {error && <p className="flex items-start gap-2 text-sm text-red-700 bg-red-50 rounded-xl p-3"><AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />Não foi possível carregar a folha de frequência agora. Tente de novo em instantes.</p>}
            {!isLoading && !error && (dias.length ? <CalendarioFrequencia days={dias} selecionado={dia} onSelecionar={selecionar} /> : <p className="text-sm text-gray-500">Nenhum registro nesta competência.</p>)}
          </section>

          {dias.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-900">Folha de frequência dia a dia</h3>
                <SeloSituacao situacao={s.situation} />
              </div>
              <FolhaFrequencia days={dias} selecionado={dia} />
            </section>
          )}

          <p className="text-xs text-gray-500">Horários registrados no relógio de ponto eletrônico da Secretaria. A situação de cada dia é a apurada pelo próprio sistema de ponto.</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
