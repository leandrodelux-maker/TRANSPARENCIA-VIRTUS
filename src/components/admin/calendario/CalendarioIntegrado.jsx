import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Stethoscope, Car, ShieldCheck } from "lucide-react";
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, addMonths, isSameMonth, isToday } from "date-fns";
import { ptBR } from "date-fns/locale";
import PageHeader from "../ui/PageHeader";
import CalendarioDia from "./CalendarioDia";
import CalendarioDetalhe from "./CalendarioDetalhe";

const fmt = (d) => format(d, "yyyy-MM-dd");

export default function CalendarioIntegrado() {
  const [mes, setMes] = useState(new Date());
  const [diaSel, setDiaSel] = useState(null);
  const [filtro, setFiltro] = useState("todos");
  const inicio = startOfWeek(startOfMonth(mes));
  const fim = endOfWeek(endOfMonth(mes));
  const range = { data: { $gte: fmt(inicio), $lte: fmt(fim) } };

  const { data, isLoading } = useQuery({
    queryKey: ["calendario-integrado", fmt(inicio)],
    queryFn: async () => {
      const [saude, apoio, viagens, funcs, veics, unids] = await Promise.all([
        base44.entities.EscalaSaude.filter(range, { limit: 1000 }),
        base44.entities.EscalaMotoristaGuarda.filter(range, { limit: 1000 }),
        base44.entities.ViagemVeiculo.filter(range, { limit: 1000 }),
        base44.entities.Funcionario.filter({}, { limit: 1000, fields: ["nome_completo"] }),
        base44.entities.Veiculo.filter({}, { limit: 500, fields: ["placa", "modelo"] }),
        base44.entities.UnidadeSaude.filter({}, { limit: 500, fields: ["nome"] }),
      ]);
      const map = (p, k) => Object.fromEntries(p.items.map((i) => [i.id, k(i)]));
      return {
        saude: saude.items, apoio: apoio.items, viagens: viagens.items,
        funcs: map(funcs, (f) => f.nome_completo),
        veics: map(veics, (v) => `${v.modelo} (${v.placa})`),
        unids: map(unids, (u) => u.nome),
      };
    },
  });

  const porDia = useMemo(() => {
    const r = {};
    const add = (k, tipo, item) => ((r[item.data] ||= { saude: [], apoio: [], viagens: [] })[k].push({ tipo, ...item }));
    data?.saude.forEach((i) => filtro !== "motoristas" && (filtro === "todos" || ["enfermeiro", "tecnico_enfermagem"].includes(i.categoria)) && add("saude", "saude", i));
    data?.apoio.forEach((i) => filtro !== "enfermeiros" && (filtro === "todos" || i.tipo === "motorista") && add("apoio", "apoio", i));
    if (filtro === "todos") data?.viagens.forEach((i) => add("viagens", "viagem", i));
    return r;
  }, [data, filtro]);

  const dias = eachDayOfInterval({ start: inicio, end: fim });

  return (
    <div>
      <PageHeader title="Calendário Integrado" description="Escalas dos profissionais e viagens da frota em uma única visão.">
        <Button variant="outline" size="icon" onClick={() => setMes(addMonths(mes, -1))} aria-label="Mês anterior"><ChevronLeft /></Button>
        <span className="min-w-[150px] text-center font-semibold capitalize">{format(mes, "MMMM yyyy", { locale: ptBR })}</span>
        <Button variant="outline" size="icon" onClick={() => setMes(addMonths(mes, 1))} aria-label="Próximo mês"><ChevronRight /></Button>
        <Button variant="outline" onClick={() => setMes(new Date())}>Hoje</Button>
      </PageHeader>

      <div className="flex flex-wrap gap-2 mb-4">
        {[["todos", "Todos"], ["enfermeiros", "Enfermeiros"], ["motoristas", "Motoristas"]].map(([v, l]) => (
          <Button key={v} size="sm" variant={filtro === v ? "default" : "outline"} className={filtro === v ? "bg-institucional hover:opacity-90" : ""} onClick={() => setFiltro(v)}>{l}</Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-4 mb-4 text-sm text-gray-600">
        <span className="flex items-center gap-1.5"><Stethoscope className="w-4 h-4 text-teal-600" /> Escala de saúde</span>
        <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-violet-600" /> Motoristas e guardas</span>
        <span className="flex items-center gap-1.5"><Car className="w-4 h-4 text-amber-600" /> Viagens</span>
      </div>

      <div className="admin-card">
        <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-100 text-xs font-semibold uppercase text-gray-500">
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => <div key={d} className="px-3 py-3 text-center">{d}</div>)}
        </div>
        {isLoading ? (
          <div className="py-24 flex justify-center"><div className="w-8 h-8 border-4 border-gray-200 border-t-teal-700 rounded-full animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-7">
            {dias.map((d) => (
              <CalendarioDia key={fmt(d)} dia={d} eventos={porDia[fmt(d)]} nomes={data} foraDoMes={!isSameMonth(d, mes)} hoje={isToday(d)} onClick={() => setDiaSel(d)} />
            ))}
          </div>
        )}
      </div>

      <CalendarioDetalhe dia={diaSel} eventos={diaSel && porDia[fmt(diaSel)]} nomes={data} onClose={() => setDiaSel(null)} />
    </div>
  );
}