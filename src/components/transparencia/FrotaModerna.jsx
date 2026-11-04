import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  Ambulance, Bike, Building2, Bus, CalendarDays, Car, Check, Fuel, Gauge, Link2, MapPin, Route, ShieldAlert, Truck, User, Wrench, X,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import Cabecalho from "./fms/Cabecalho";
import { brl, dataBR, diasAte, MESES } from "@/lib/transparenciaFMS";

const lista = (p) => (Array.isArray(p) ? p : p?.items || []);
const COR = "#EA580C";
const TIPOS = {
  ambulancia: { label: "Ambulância", icon: Ambulance, cor: "#DC2626" }, carro: { label: "Carro", icon: Car, cor: "#2563EB" },
  van: { label: "Van", icon: Bus, cor: "#7C3AED" }, moto: { label: "Moto", icon: Bike, cor: "#EA580C" }, caminhonete: { label: "Caminhonete", icon: Truck, cor: "#0F766E" },
};
const STATUS = { ativo: ["Disponível", "bg-emerald-50 text-emerald-700", "#10B981"], manutencao: ["Em manutenção", "bg-amber-50 text-amber-700", "#F59E0B"], inativo: ["Fora de operação", "bg-gray-100 text-gray-600", "#9CA3AF"] };
const MANUT = { agendada: "Agendada", em_andamento: "Em andamento", concluida: "Concluída", cancelada: "Cancelada" };
const ABAS = [["veiculos", "Veículos", Car], ["viagens", "Viagens", Route], ["manutencoes", "Manutenções", Wrench], ["indicadores", "Indicadores", Gauge]];
const num = (v) => Number(v) || 0;
const km = (v) => `${Math.round(num(v)).toLocaleString("pt-BR")} km`;
const kmViagem = (v) => num(v.km_rodados) || Math.max(0, num(v.km_final) - num(v.km_inicial));

function Selo({ status }) {
  const [r, c] = STATUS[status] || STATUS.ativo;
  return <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${c}`}>{r}</span>;
}

function Vencimento({ rotulo, data }) {
  if (!data) return null;
  const d = diasAte(data);
  const cls = d < 0 ? "text-red-700 bg-red-50" : d <= 30 ? "text-amber-700 bg-amber-50" : "text-gray-600 bg-gray-50";
  return <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${cls}`}>{rotulo} {d < 0 ? "vencido" : `até ${dataBR(data)}`}</span>;
}

function Kpi({ icon: I, rotulo, valor, sub }) {
  return (
    <div className="rounded-2xl px-4 py-3 border border-white/15" style={{ backgroundColor: "rgba(255,255,255,.12)" }}>
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/75"><I className="w-3.5 h-3.5" aria-hidden="true" />{rotulo}</p>
      <p className="text-2xl font-bold tabular-nums">{valor}</p>
      {sub && <p className="text-[11px] text-white/75">{sub}</p>}
    </div>
  );
}

function PainelVeiculo({ v, viagens, manutencoes, unidade, motorista, onFechar }) {
  const [copiado, setCopiado] = useState(false);
  const [aba, setAba] = useState("viagens");
  if (!v) return <Sheet open={false} />;
  const t = TIPOS[v.tipo] || TIPOS.carro;
  const minhas = viagens.filter((x) => x.veiculo_id === v.id);
  const manut = manutencoes.filter((m) => m.veiculo_id === v.id);
  const kmTotal = minhas.reduce((s, x) => s + kmViagem(x), 0);
  const litros = minhas.reduce((s, x) => s + num(x.litros_abastecidos), 0);
  const gasto = minhas.reduce((s, x) => s + num(x.valor_abastecimento), 0) + manut.filter((m) => m.status === "concluida").reduce((s, m) => s + num(m.valor), 0);
  const copiar = () => navigator.clipboard?.writeText(window.location.href).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800); }).catch(() => {});
  return (
    <Sheet open onOpenChange={(a) => !a && onFechar()}>
      <SheetContent side="right" className="w-full sm:max-w-2xl p-0 gap-0 overflow-y-auto bg-gray-50 [&>button:first-child]:hidden">
        <div className="relative text-white p-6 overflow-hidden" style={{ background: `linear-gradient(135deg, ${t.cor}, color-mix(in srgb, ${t.cor} 55%, #0b1f1a))` }}>
          <t.icon className="absolute -right-6 -bottom-8 w-44 h-44 opacity-10" aria-hidden="true" />
          <div className="relative flex justify-between items-center mb-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{t.label}</span>
            <span className="flex gap-1.5">
              <button type="button" onClick={copiar} className="inline-flex items-center gap-1.5 h-8 rounded-full px-3 text-xs font-semibold bg-white/15 hover:bg-white/25">{copiado ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}{copiado ? "Copiado" : "Copiar link"}</button>
              <button type="button" onClick={onFechar} className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><X className="w-4 h-4" /><span className="sr-only">Fechar</span></button>
            </span>
          </div>
          <SheetTitle className="relative text-2xl font-bold text-white">{v.modelo}</SheetTitle>
          <SheetDescription className="relative text-white/85 mt-1 flex flex-wrap items-center gap-2">
            <span className="font-mono font-bold tracking-widest bg-white text-gray-900 rounded-md px-2 py-0.5 text-sm">{v.placa}</span>
            {v.ano && <span>Ano {v.ano}</span>}{unidade && <span>· {unidade}</span>}
          </SheetDescription>
          <div className="relative grid grid-cols-3 gap-2 mt-5">
            <Kpi icon={Gauge} rotulo="Hodômetro" valor={km(v.km_atual)} />
            <Kpi icon={Route} rotulo="Rodados" valor={km(kmTotal)} sub={`${minhas.length} viagens`} />
            <Kpi icon={Fuel} rotulo="Consumo" valor={litros && kmTotal ? `${(kmTotal / litros).toFixed(1)} km/L` : "—"} sub={gasto ? brl(gasto) : undefined} />
          </div>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap gap-2 mb-5"><Selo status={v.status} /><Vencimento rotulo="Licenciamento" data={v.data_vencimento_licenciamento} /><Vencimento rotulo="Seguro" data={v.data_vencimento_seguro} /></div>
          <div role="tablist" className="flex gap-1 border-b border-gray-200 mb-4">
            {[["viagens", `Viagens (${minhas.length})`], ["manutencoes", `Manutenções (${manut.length})`]].map(([id, r]) => (
              <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => setAba(id)} className={`relative px-3.5 py-2.5 text-sm font-semibold ${aba === id ? "text-gray-900" : "text-gray-500"}`}>
                {r}{aba === id && <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-full" style={{ backgroundColor: t.cor }} />}
              </button>
            ))}
          </div>
          {aba === "viagens" ? (
            minhas.length ? (
              <ol className="relative border-l-2 ml-2 space-y-3" style={{ borderColor: `${t.cor}33` }}>
                {minhas.slice(0, 30).map((x) => (
                  <li key={x.id} className="pl-5 relative">
                    <span className="absolute -left-[7px] top-4 w-3 h-3 rounded-full" style={{ backgroundColor: t.cor }} aria-hidden="true" />
                    <div className="bg-white rounded-xl border border-gray-100 p-3">
                      <p className="flex items-center justify-between gap-2 text-sm"><span className="font-semibold text-gray-900 flex items-center gap-1.5"><MapPin className="w-4 h-4 text-gray-400" />{x.destino || "Destino não informado"}</span><span className="text-xs text-gray-500">{dataBR(x.data)}</span></p>
                      <p className="text-xs text-gray-500 mt-1">{[x.finalidade, motorista(x.motorista_id), kmViagem(x) && km(kmViagem(x)), x.litros_abastecidos && `${num(x.litros_abastecidos)} L`].filter(Boolean).join(" · ")}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : <p className="text-sm text-gray-500 py-6 text-center">Nenhuma viagem registrada.</p>
          ) : manut.length ? (
            <ul className="space-y-2">
              {manut.map((m) => (
                <li key={m.id} className="bg-white rounded-xl border border-gray-100 p-3">
                  <p className="flex items-center justify-between gap-2 text-sm"><span className="font-semibold text-gray-900 capitalize">{m.tipo || "Manutenção"}</span><span className="text-xs font-semibold text-gray-500">{MANUT[m.status] || m.status}</span></p>
                  <p className="text-xs text-gray-500 mt-1">{[dataBR(m.data_conclusao || m.data_agendada), m.oficina, m.valor && brl(m.valor)].filter(Boolean).join(" · ")}</p>
                  {m.descricao && <p className="text-sm text-gray-600 mt-1">{m.descricao}</p>}
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-gray-500 py-6 text-center">Nenhuma manutenção registrada.</p>}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function FrotaModerna({ onNavigate }) {
  const [params, setParams] = useSearchParams();
  const [aba, setAba] = useState("veiculos");
  const [tipo, setTipo] = useState("");
  const [busca, setBusca] = useState("");
  const [mes, setMes] = useState("");
  const ano = new Date().getFullYear();

  const q = (k, fn) => useQuery({ queryKey: [k], queryFn: async () => lista(await fn()), staleTime: 5 * 60 * 1000 }); // eslint-disable-line react-hooks/rules-of-hooks
  const { data: veiculos = [], isLoading } = q("veiculos", () => base44.entities.Veiculo.list());
  const { data: viagensBrutas = [] } = q("viagens-publicas", () => base44.entities.ViagemVeiculo.list("-data", 1000));
  const viagens = useMemo(() => [...viagensBrutas].sort((a, b) => String(b.data || "").localeCompare(String(a.data || ""))), [viagensBrutas]);
  const { data: manutencoes = [] } = q("manutencoes-publicas", () => base44.entities.ManutencaoVeiculo.list("-data_agendada", 500));
  const { data: funcionarios = [] } = q("funcionarios", () => base44.entities.Funcionario.list());
  const { data: unidades = [] } = q("unidades", () => base44.entities.UnidadeSaude.list());

  const nomeUnidade = useMemo(() => new Map(unidades.map((u) => [u.id, u.nome])), [unidades]);
  const nomeFunc = useMemo(() => new Map(funcionarios.map((f) => [f.id, f.nome_completo])), [funcionarios]);
  const motorista = (id) => nomeFunc.get(id);
  const porId = useMemo(() => new Map(veiculos.map((v) => [v.id, v])), [veiculos]);

  const doAno = viagens.filter((v) => String(v.data || "").startsWith(String(ano)));
  const kmAno = doAno.reduce((s, v) => s + kmViagem(v), 0);
  const combustivelAno = doAno.reduce((s, v) => s + num(v.valor_abastecimento), 0);
  const disponiveis = veiculos.filter((v) => v.status === "ativo").length;

  const serie = useMemo(() => MESES.map((m, i) => {
    const doMes = doAno.filter((v) => Number(String(v.data).slice(5, 7)) === i + 1);
    return { mes: m, km: doMes.reduce((s, v) => s + kmViagem(v), 0), viagens: doMes.length, litros: doMes.reduce((s, v) => s + num(v.litros_abastecidos), 0) };
  }), [doAno]);
  const ranking = (campo) => {
    const m = new Map();
    doAno.forEach((v) => { const k = (v[campo] || "Não informado").trim(); m.set(k, (m.get(k) || 0) + 1); });
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  };

  const vFiltrados = veiculos.filter((v) => (!tipo || v.tipo === tipo) && (!busca || `${v.modelo} ${v.placa}`.toLowerCase().includes(busca.toLowerCase())));
  const viagensFiltradas = viagens.filter((v) => (!mes || String(v.data || "").slice(0, 7) === mes) && (!busca || `${v.destino || ""} ${v.finalidade || ""} ${porId.get(v.veiculo_id)?.modelo || ""} ${porId.get(v.veiculo_id)?.placa || ""}`.toLowerCase().includes(busca.toLowerCase())));
  const meses = [...new Set(viagens.map((v) => String(v.data || "").slice(0, 7)).filter(Boolean))].sort().reverse();
  const alertas = veiculos.filter((v) => [v.data_vencimento_licenciamento, v.data_vencimento_seguro].some((d) => d && diasAte(d) <= 30));

  const aberto = porId.get(params.get("veiculo")) || null;
  const abrir = (v) => setParams((p) => { const n = new URLSearchParams(p); n.set("veiculo", v.id); return n; }, { replace: true });
  const fechar = () => setParams((p) => { const n = new URLSearchParams(p); n.delete("veiculo"); return n; }, { replace: true });

  return (
    <>
      <Cabecalho cor={COR} Icone={Car} onNavigate={onNavigate}
        trilha={[{ label: "Início", onClick: () => onNavigate("dashboard") }, { label: "Frota da Saúde" }]}
        eyebrow={<><Ambulance className="h-3.5 w-3.5" aria-hidden="true" />Transporte sanitário</>}
        titulo="Frota da Saúde"
        desc="Ambulâncias, vans e carros da Secretaria Municipal de Saúde: onde estão, para onde vão, quanto rodam e quanto custam."
        lei="Lei 12.527/2011 · Transparência ativa"
        lado={
          <div className="grid grid-cols-2 gap-3">
            <Kpi icon={Car} rotulo="Veículos" valor={veiculos.length} sub={`${disponiveis} disponíveis agora`} />
            <Kpi icon={Route} rotulo={`Viagens ${ano}`} valor={doAno.length.toLocaleString("pt-BR")} />
            <Kpi icon={Gauge} rotulo="Km rodados" valor={Math.round(kmAno).toLocaleString("pt-BR")} sub={`em ${ano}`} />
            <Kpi icon={Fuel} rotulo="Combustível" valor={combustivelAno ? brl(combustivelAno) : "—"} sub={`em ${ano}`} />
          </div>
        } />

      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-6">
        {alertas.length > 0 && (
          <p className="flex items-start gap-2 text-sm bg-amber-50 border border-amber-100 text-amber-800 rounded-2xl p-4">
            <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />{alertas.length} {alertas.length === 1 ? "veículo está" : "veículos estão"} com licenciamento ou seguro vencido ou vencendo em 30 dias.
          </p>
        )}
        <div role="tablist" className="flex gap-1 border-b border-gray-200 overflow-x-auto">
          {ABAS.map(([id, r, I]) => (
            <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => { setAba(id); setBusca(""); }}
              className={`relative shrink-0 inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold ${aba === id ? "text-gray-900" : "text-gray-500 hover:text-gray-900"}`}>
              <I className="w-4 h-4" aria-hidden="true" />{r}
              {aba === id && <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-full" style={{ backgroundColor: COR }} />}
            </button>
          ))}
        </div>

        {aba !== "indicadores" && (
          <div className="flex flex-col md:flex-row gap-3">
            <input value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar" placeholder={aba === "veiculos" ? "Buscar por modelo ou placa..." : aba === "viagens" ? "Buscar por destino, finalidade ou veículo..." : "Buscar..."}
              className="flex-1 h-12 px-4 rounded-2xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-4 focus:ring-orange-100" />
            {aba === "viagens" && (
              <select value={mes} onChange={(e) => setMes(e.target.value)} aria-label="Mês" className="h-12 rounded-2xl border border-gray-200 bg-white px-3 text-sm md:w-48">
                <option value="">Todos os meses</option>
                {meses.map((m) => <option key={m} value={m}>{MESES[Number(m.slice(5, 7)) - 1]}/{m.slice(0, 4)}</option>)}
              </select>
            )}
          </div>
        )}

        {aba === "veiculos" && (
          <>
            <div className="flex flex-wrap gap-2">
              {[["", "Todos", veiculos.length], ...Object.entries(TIPOS).map(([k, t]) => [k, t.label, veiculos.filter((v) => v.tipo === k).length])].filter(([, , n]) => n).map(([k, r, n]) => (
                <button key={k || "todos"} type="button" onClick={() => setTipo(k)} aria-pressed={tipo === k}
                  className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-full text-sm font-medium border ${tipo === k ? "text-white border-transparent" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"}`}
                  style={tipo === k ? { backgroundColor: TIPOS[k]?.cor || COR } : undefined}>{r}<span className="text-xs font-bold opacity-70">{n}</span></button>
              ))}
            </div>
            {isLoading ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[0, 1, 2].map((i) => <div key={i} className="h-44 rounded-3xl bg-white border animate-pulse" />)}</div>
              : !vFiltrados.length ? <p className="text-center text-gray-500 py-12">Nenhum veículo encontrado.</p> : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {vFiltrados.map((v) => {
                    const t = TIPOS[v.tipo] || TIPOS.carro;
                    const minhas = viagens.filter((x) => x.veiculo_id === v.id);
                    const ultima = minhas[0];
                    return (
                      <button key={v.id} type="button" onClick={() => abrir(v)} className="group text-left bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition overflow-hidden">
                        <div className="relative h-24 flex items-center px-5 overflow-hidden" style={{ background: `linear-gradient(135deg, ${t.cor}14, ${t.cor}30)` }}>
                          <t.icon className="absolute -right-3 -bottom-4 w-28 h-28 transition group-hover:scale-110" style={{ color: t.cor, opacity: 0.25 }} aria-hidden="true" />
                          <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow" style={{ backgroundColor: t.cor }}><t.icon className="w-6 h-6" /></span>
                          <span className="ml-3 font-mono font-bold tracking-widest bg-white rounded-md px-2 py-0.5 text-sm text-gray-900 border">{v.placa}</span>
                          <span className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full ring-4 ring-white" style={{ backgroundColor: STATUS[v.status]?.[2] }} aria-hidden="true" />
                        </div>
                        <div className="p-5">
                          <p className="font-bold text-gray-900 text-lg leading-tight">{v.modelo}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{t.label}{v.ano ? ` · ${v.ano}` : ""} · {km(v.km_atual)}</p>
                          <p className="text-xs text-gray-600 mt-2 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-gray-400" />{nomeUnidade.get(v.unidade_vinculada_id) || "Secretaria Municipal de Saúde"}</p>
                          {ultima && <p className="text-xs text-gray-600 mt-1 flex items-center gap-1.5 truncate"><MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />Última viagem: {ultima.destino || "—"} em {dataBR(ultima.data)}</p>}
                          <div className="flex flex-wrap gap-1.5 mt-3"><Selo status={v.status} /><Vencimento rotulo="Licenc." data={v.data_vencimento_licenciamento && diasAte(v.data_vencimento_licenciamento) <= 30 ? v.data_vencimento_licenciamento : null} /></div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
          </>
        )}

        {aba === "viagens" && (
          viagensFiltradas.length ? (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm divide-y divide-gray-100 overflow-hidden">
              {viagensFiltradas.slice(0, 200).map((x) => {
                const v = porId.get(x.veiculo_id);
                const t = TIPOS[v?.tipo] || TIPOS.carro;
                return (
                  <button key={x.id} type="button" onClick={() => v && abrir(v)} className="w-full text-left flex items-center gap-4 p-4 hover:bg-gray-50 transition">
                    <span className="w-12 shrink-0 text-center rounded-xl py-1.5 text-white" style={{ backgroundColor: t.cor }}>
                      <span className="block text-base font-bold leading-none">{String(x.data || "").slice(8, 10)}</span>
                      <span className="block text-[10px] uppercase">{MESES[Number(String(x.data).slice(5, 7)) - 1]}</span>
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold text-gray-900 truncate">Moiporá-GO → {x.destino || "destino não informado"}</span>
                      <span className="block text-xs text-gray-500 truncate">{[x.finalidade, v && `${v.modelo} · ${v.placa}`].filter(Boolean).join(" · ")}</span>
                      {motorista(x.motorista_id) && <span className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><User className="w-3 h-3" />{motorista(x.motorista_id)}</span>}
                    </span>
                    <span className="text-right shrink-0">
                      <span className="block text-sm font-bold tabular-nums text-gray-900">{km(kmViagem(x))}</span>
                      {num(x.litros_abastecidos) > 0 && <span className="block text-xs text-gray-500">{num(x.litros_abastecidos)} L</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : <p className="text-center text-gray-500 py-12">Nenhuma viagem registrada{mes ? " neste mês" : ""}.</p>
        )}

        {aba === "manutencoes" && (() => {
          const ms = manutencoes.filter((m) => !busca || `${m.descricao || ""} ${m.oficina || ""} ${porId.get(m.veiculo_id)?.modelo || ""}`.toLowerCase().includes(busca.toLowerCase()));
          const custo = manutencoes.filter((m) => m.status === "concluida" && String(m.data_conclusao || "").startsWith(String(ano))).reduce((s, m) => s + num(m.valor), 0);
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[["Agendadas", manutencoes.filter((m) => m.status === "agendada").length], ["Em andamento", manutencoes.filter((m) => m.status === "em_andamento").length], [`Concluídas em ${ano}`, manutencoes.filter((m) => m.status === "concluida" && String(m.data_conclusao || "").startsWith(String(ano))).length], [`Custo em ${ano}`, brl(custo)]].map(([r, v]) => (
                  <div key={r} className="bg-white rounded-2xl border border-gray-100 p-4"><p className="text-xs font-semibold text-gray-500">{r}</p><p className="text-xl font-bold text-gray-900 tabular-nums mt-1">{v}</p></div>
                ))}
              </div>
              {ms.length ? (
                <div className="grid md:grid-cols-2 gap-3">
                  {ms.slice(0, 100).map((m) => {
                    const v = porId.get(m.veiculo_id);
                    return (
                      <button key={m.id} type="button" onClick={() => v && abrir(v)} className="text-left bg-white rounded-2xl border border-gray-100 p-4 hover:shadow-md transition">
                        <p className="flex items-center justify-between gap-2"><span className="font-semibold text-gray-900 flex items-center gap-2"><Wrench className="w-4 h-4" style={{ color: COR }} />{v ? `${v.modelo} · ${v.placa}` : "Veículo"}</span><span className="text-xs font-semibold text-gray-500">{MANUT[m.status] || m.status}</span></p>
                        <p className="text-xs text-gray-500 mt-1 capitalize">{[m.tipo, dataBR(m.data_conclusao || m.data_agendada), m.oficina].filter(Boolean).join(" · ")}</p>
                        {m.descricao && <p className="text-sm text-gray-600 mt-1.5 line-clamp-2">{m.descricao}</p>}
                        {num(m.valor) > 0 && <p className="text-sm font-bold text-gray-900 mt-2 tabular-nums">{brl(m.valor)}</p>}
                      </button>
                    );
                  })}
                </div>
              ) : <p className="text-center text-gray-500 py-12">Nenhuma manutenção registrada.</p>}
            </div>
          );
        })()}

        {aba === "indicadores" && (
          <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
              <p className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><CalendarDays className="w-4 h-4" style={{ color: COR }} />Km rodados por mês em {ano}</p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={serie} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f3" />
                    <XAxis dataKey="mes" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} width={56} />
                    <Tooltip formatter={(val, n) => (n === "km" ? km(val) : val)} contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }} />
                    <Bar dataKey="km" fill={COR} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="grid gap-4 content-start">
              {[["Destinos mais frequentes", ranking("destino"), MapPin], ["Para que a frota é usada", ranking("finalidade"), Route]].map(([titulo, itens, I]) => (
                <div key={titulo} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
                  <p className="font-semibold text-gray-900 flex items-center gap-2 mb-3"><I className="w-4 h-4" style={{ color: COR }} />{titulo}</p>
                  {itens.length ? itens.map(([nome, n]) => (
                    <div key={nome} className="mb-2.5">
                      <p className="flex justify-between text-sm"><span className="text-gray-700 truncate">{nome}</span><span className="font-semibold tabular-nums">{n}</span></p>
                      <div className="h-1.5 rounded-full bg-gray-100 mt-1"><div className="h-full rounded-full" style={{ width: `${(n / itens[0][1]) * 100}%`, backgroundColor: COR }} /></div>
                    </div>
                  )) : <p className="text-sm text-gray-500">Sem viagens em {ano}.</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <PainelVeiculo key={aberto?.id} v={aberto} viagens={viagens} manutencoes={manutencoes} unidade={aberto && nomeUnidade.get(aberto.unidade_vinculada_id)} motorista={motorista} onFechar={fechar} />
    </>
  );
}
