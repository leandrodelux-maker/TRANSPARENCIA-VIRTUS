import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Calendar, CalendarClock, AlertCircle } from "lucide-react";
import Cabecalho from "../fms/Cabecalho";
import { format, parseISO, addDays, addWeeks, addMonths, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import { useEscalasPeriodo, filtrarEscalas, ultimaAtualizacao } from "@/lib/escalas";
import EscalaToolbar from "./EscalaToolbar";
import EscalaFiltros from "./EscalaFiltros";
import VisaoDia from "./VisaoDia";
import VisaoSemana from "./VisaoSemana";
import VisaoMes from "./VisaoMes";
import EscalasPublicas from "../EscalasPublicas";

const ymd = (d) => format(d, "yyyy-MM-dd");
const FILTROS_PADRAO = { q: "", unidade: "todas", categoria: "todas", turno: "todos", tipo: "todos" };

const COR = "#0891B2";

export default function EscalasDinamicas({ onNavigate }) {
  const [params, setParams] = useSearchParams();
  const modo = params.get("modo") || "dia";
  const data = params.get("data") || ymd(new Date());
  const ref = parseISO(data);
  const filtros = Object.fromEntries(Object.entries(FILTROS_PADRAO).map(([k, v]) => [k, params.get(k) || v]));

  const atualizar = (patch) => {
    const p = new URLSearchParams(params);
    p.set("tab", "escalas");
    Object.entries(patch).forEach(([k, v]) => (!v || v === FILTROS_PADRAO[k] ? p.delete(k) : p.set(k, v)));
    setParams(p, { replace: true });
  };

  const [inicio, fim, titulo] = modo === "semana"
    ? [startOfWeek(ref), endOfWeek(ref), `${format(startOfWeek(ref), "dd/MM")} a ${format(endOfWeek(ref), "dd/MM/yyyy")}`]
    : modo === "mes"
      ? [startOfMonth(ref), endOfMonth(ref), format(ref, "MMMM 'de' yyyy", { locale: ptBR })]
      : [ref, ref, format(ref, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })];

  const { escalas, unidades, isLoading, isError } = useEscalasPeriodo(ymd(inicio), ymd(fim));
  const filtradas = useMemo(() => filtrarEscalas(escalas, filtros), [escalas, params]);
  const atualizadoEm = ultimaAtualizacao(escalas);

  const mover = (n) => {
    const nova = modo === "semana" ? addWeeks(ref, n) : modo === "mes" ? addMonths(ref, n) : addDays(ref, n);
    atualizar({ data: ymd(nova) });
  };
  const verDia = (ds) => atualizar({ modo: "dia", data: ds });
  const unidadesOrdenadas = [...unidades].filter((u) => u.ativa !== false).sort((a, b) => a.nome.localeCompare(b.nome));

  return (
    <>
      <Cabecalho cor={COR} Icone={CalendarClock} onNavigate={onNavigate || (() => {})}
        trilha={[{ label: "Início", onClick: () => onNavigate?.("dashboard") }, { label: "Escalas e Plantões" }]}
        eyebrow={<><Calendar className="h-3.5 w-3.5" aria-hidden="true" />Quem está trabalhando</>}
        titulo="Escalas e Plantões"
        desc="Profissionais escalados em cada unidade da rede municipal, por dia, semana ou mês. É a programação prevista e pode mudar; não confirma a presença efetiva."
        lei="Lei 12.527/2011 · Transparência ativa"
        lado={
          <div className="grid grid-cols-3 gap-2 text-center">
            {[["Escalas", filtradas.length], ["Profissionais", new Set(filtradas.map((e) => e.funcionario_id)).size], ["Unidades", new Set(filtradas.map((e) => e.unidade_id).filter(Boolean)).size]].map(([r, v]) => (
              <div key={r} className="rounded-2xl px-2 py-4 border border-white/15" style={{ backgroundColor: "rgba(255,255,255,.12)" }}>
                <p className="text-3xl font-bold tabular-nums">{isLoading ? "…" : v}</p><p className="text-[11px] text-white/80 mt-1">{r}</p>
                <p className="text-[10px] text-white/60">{modo === "mes" ? "no mês" : modo === "semana" ? "na semana" : "no dia"}</p>
              </div>
            ))}
          </div>
        } />
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-6">
      <EscalaToolbar modo={modo} titulo={titulo} data={data} escalas={filtradas}
        onModo={(m) => atualizar({ modo: m === "dia" ? "" : m })} onMover={mover} onData={(d) => atualizar({ data: d })}
        onHoje={() => atualizar({ data: "" })} />

      {modo === "lista" ? <EscalasPublicas /> : (
        <>
          <EscalaFiltros filtros={filtros} unidades={unidadesOrdenadas} onChange={atualizar} onLimpar={() => atualizar(FILTROS_PADRAO)} />
          {isError ? (
            <div className="flex items-center gap-2 p-4 rounded-xl bg-red-50 text-red-800 text-sm"><AlertCircle className="w-4 h-4" />Não foi possível carregar as escalas agora. Tente novamente em instantes.</div>
          ) : isLoading ? (
            <Skeleton className="h-72 w-full rounded-xl" />
          ) : modo === "mes" ? (
            <VisaoMes referencia={ref} escalas={filtradas} onSelecionarDia={verDia} />
          ) : modo === "semana" ? (
            <VisaoSemana inicio={inicio} escalas={filtradas} onSelecionarDia={verDia} />
          ) : filtradas.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-xl border border-dashed border-gray-200">
              <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-3" aria-hidden="true" />
              <p className="font-medium text-gray-800">Nenhuma escala publicada para esta data</p>
              <p className="text-sm text-gray-500 mt-1">Navegue para outro dia ou ajuste os filtros.</p>
            </div>
          ) : (
            <VisaoDia escalas={filtradas} />
          )}
          <p className="text-xs text-gray-500">
            {filtradas.length} escala(s) no período
            {atualizadoEm && ` · Última atualização: ${format(atualizadoEm, "dd/MM/yyyy 'às' HH:mm")}`}
          </p>
        </>
      )}
      </div>
    </>
  );
}