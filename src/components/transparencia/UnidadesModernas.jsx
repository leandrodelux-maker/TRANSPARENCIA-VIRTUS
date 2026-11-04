import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import {
  Building2, CalendarClock, Check, Clock, FlaskConical, Hospital, Link2, MapPin, Navigation, Phone, Search, Stethoscope, Users, X, HeartPulse, Microscope,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import Cabecalho from "./fms/Cabecalho";
import { Avatar } from "./fms/painel/blocos";
import { useEscalasPeriodo, TURNOS } from "@/lib/escalas";

const lista = (p) => (Array.isArray(p) ? p : p?.items || []);
const COR = "#0E8A6A";
const TIPOS = {
  UBS: { rotulo: "Unidade Básica de Saúde", icone: HeartPulse, cor: "#0E8A6A" },
  USF: { rotulo: "Saúde da Família", icone: Users, cor: "#1C93CF" },
  Hospital: { rotulo: "Hospital", icone: Hospital, cor: "#DC2626" },
  "Policlínica": { rotulo: "Policlínica", icone: Stethoscope, cor: "#6D4BC3" },
  "Laboratório": { rotulo: "Laboratório", icone: FlaskConical, cor: "#0891B2" },
  "Centro de Especialidades": { rotulo: "Centro de Especialidades", icone: Microscope, cor: "#C2410C" },
};
const tipoDe = (u) => TIPOS[u.tipo] || { rotulo: u.tipo || "Unidade de saúde", icone: Building2, cor: COR };

// "Seg a Sex, 07:00 às 17:00" → aberta agora? Só quando o horário segue esse formato; senão, não arrisca.
function abertaAgora(horario) {
  const t = String(horario || "").toLowerCase();
  if (/24\s*h|24 horas/.test(t)) return true;
  const m = t.match(/(\d{1,2})[:h](\d{2})?\s*(?:às|as|a|-|–)\s*(\d{1,2})[:h](\d{2})?/);
  if (!m) return null;
  const agora = new Date();
  const dia = agora.getDay();
  if (/seg\w*\s*(?:a|à|-)\s*sex/.test(t) && (dia === 0 || dia === 6)) return false;
  if (/seg\w*\s*(?:a|à|-)\s*s[áa]b/.test(t) && dia === 0) return false;
  const min = agora.getHours() * 60 + agora.getMinutes();
  return min >= Number(m[1]) * 60 + Number(m[2] || 0) && min < Number(m[3]) * 60 + Number(m[4] || 0);
}
const mapa = (u) => (u.latitude && u.longitude ? `https://www.google.com/maps/dir/?api=1&destination=${u.latitude},${u.longitude}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${u.nome} ${u.endereco || ""} Moiporá GO`)}`);

function Situacao({ u }) {
  const a = abertaAgora(u.horario_funcionamento);
  if (a == null) return null;
  return <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full ${a ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}><span className={`w-1.5 h-1.5 rounded-full ${a ? "bg-emerald-500 animate-pulse" : "bg-gray-400"}`} />{a ? "Aberta agora" : "Fechada agora"}</span>;
}

function Painel({ u, equipe, escalados, onFechar }) {
  const [copiado, setCopiado] = useState(false);
  if (!u) return null;
  const t = tipoDe(u);
  const copiar = () => navigator.clipboard?.writeText(window.location.href).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800); }).catch(() => {});
  return (
    <Sheet open onOpenChange={(a) => !a && onFechar()}>
      <SheetContent side="right" className="w-full sm:max-w-2xl p-0 gap-0 overflow-y-auto bg-gray-50 [&>button:first-child]:hidden">
        <div className="relative text-white p-6 overflow-hidden" style={{ background: `linear-gradient(135deg, ${t.cor}, color-mix(in srgb, ${t.cor} 55%, #0b1f1a))` }}>
          <t.icone className="absolute -right-6 -bottom-8 w-44 h-44 opacity-10" aria-hidden="true" />
          <div className="relative flex justify-between items-center mb-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{t.rotulo}</span>
            <span className="flex gap-1.5">
              <button type="button" onClick={copiar} className="inline-flex items-center gap-1.5 h-8 rounded-full px-3 text-xs font-semibold bg-white/15 hover:bg-white/25">{copiado ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}{copiado ? "Copiado" : "Copiar link"}</button>
              <button type="button" onClick={onFechar} className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><X className="w-4 h-4" /><span className="sr-only">Fechar</span></button>
            </span>
          </div>
          <SheetTitle className="relative text-2xl font-bold text-white">{u.nome}</SheetTitle>
          <SheetDescription className="relative text-white/85 mt-1">{[u.endereco, u.bairro].filter(Boolean).join(" · ") || "Moiporá-GO"}</SheetDescription>
          <div className="relative flex flex-wrap gap-2 mt-4">
            <a href={mapa(u)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white text-gray-900 text-sm font-semibold hover:bg-amber-100"><Navigation className="w-4 h-4" />Como chegar</a>
            {u.telefone && <a href={`tel:${u.telefone.replace(/\D/g, "")}`} className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-semibold"><Phone className="w-4 h-4" />{u.telefone}</a>}
          </div>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl border border-gray-100 p-4">
              <p className="text-xs font-semibold text-gray-500 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />Horário</p>
              <p className="text-sm font-semibold text-gray-900 mt-1 whitespace-pre-line">{u.horario_funcionamento || "Não informado"}</p>
              <div className="mt-2"><Situacao u={u} /></div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-4">
              <p className="text-xs font-semibold text-gray-500 flex items-center gap-1.5"><Users className="w-3.5 h-3.5" />Equipe</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{equipe.length}</p>
              <p className="text-xs text-gray-500">{escalados.length} {escalados.length === 1 ? "escalado" : "escalados"} hoje</p>
            </div>
          </div>
          {(u.servicos_prestados || []).length > 0 && (
            <section className="bg-white rounded-2xl border border-gray-100 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-2">Serviços oferecidos</p>
              <div className="flex flex-wrap gap-1.5">{u.servicos_prestados.map((s) => <span key={s} className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: `${t.cor}14`, color: t.cor }}>{s}</span>)}</div>
            </section>
          )}
          <section className="bg-white rounded-2xl border border-gray-100 p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-2 flex items-center gap-1.5"><CalendarClock className="w-3.5 h-3.5" />De plantão hoje</p>
            {escalados.length ? (
              <ul className="divide-y divide-gray-100">
                {escalados.map((e) => (
                  <li key={e.id} className="py-2 flex items-center gap-3">
                    <Avatar nome={e.funcionario_nome} cor={t.cor} />
                    <span className="flex-1 min-w-0"><span className="block text-sm font-semibold text-gray-900 truncate">{e.funcionario_nome}</span><span className="block text-xs text-gray-500">{e.especialidade || e.funcao}</span></span>
                    <span className="text-xs font-semibold text-gray-600 text-right">{e.hora_entrada && e.hora_saida ? `${e.hora_entrada}–${e.hora_saida}` : TURNOS[e.turno] || e.turno}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-gray-500">Nenhuma escala publicada para hoje nesta unidade.</p>}
          </section>
          {u.latitude && u.longitude && (
            <iframe title={`Mapa: ${u.nome}`} className="w-full h-64 rounded-2xl border border-gray-200"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(u.longitude) - 0.006},${Number(u.latitude) - 0.004},${Number(u.longitude) + 0.006},${Number(u.latitude) + 0.004}&layer=mapnik&marker=${u.latitude},${u.longitude}`} loading="lazy" />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function UnidadesModernas({ onNavigate }) {
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState("");
  const [servico, setServico] = useState("");
  const [soAbertas, setSoAbertas] = useState(false);
  const hoje = format(new Date(), "yyyy-MM-dd");
  const { data: unidades = [], isLoading } = useQuery({ queryKey: ["unidades-ativas"], queryFn: async () => lista(await base44.entities.UnidadeSaude.filter({ ativa: true })) });
  const { data: funcionarios = [] } = useQuery({ queryKey: ["funcionarios"], queryFn: async () => lista(await base44.entities.Funcionario.list()) });
  const { escalas } = useEscalasPeriodo(hoje, hoje);

  const servicos = useMemo(() => [...new Set(unidades.flatMap((u) => u.servicos_prestados || []))].sort(), [unidades]);
  const filtradas = unidades.filter((u) => (!tipo || u.tipo === tipo) && (!servico || (u.servicos_prestados || []).includes(servico)) && (!soAbertas || abertaAgora(u.horario_funcionamento))
    && (!busca || `${u.nome} ${u.bairro || ""} ${u.endereco || ""} ${(u.servicos_prestados || []).join(" ")}`.toLowerCase().includes(busca.toLowerCase())));
  const equipe = (u) => funcionarios.filter((f) => f.unidade_id === u.id && f.ativo !== false);
  const escaladosEm = (u) => escalas.filter((e) => e.unidade_id === u.id);
  const abertas = unidades.filter((u) => abertaAgora(u.horario_funcionamento)).length;

  const aberta = unidades.find((u) => u.id === params.get("unidade"));
  const abrir = (u) => setParams((p) => { const n = new URLSearchParams(p); n.set("unidade", u.id); return n; }, { replace: true });
  const fechar = () => setParams((p) => { const n = new URLSearchParams(p); n.delete("unidade"); return n; }, { replace: true });

  return (
    <>
      <Cabecalho cor={COR} Icone={Building2} onNavigate={onNavigate}
        trilha={[{ label: "Início", onClick: () => onNavigate("dashboard") }, { label: "Unidades de Saúde" }]}
        eyebrow={<><MapPin className="h-3.5 w-3.5" aria-hidden="true" />Onde ser atendido</>}
        titulo="Unidades de Saúde"
        desc="Endereço, horário, serviços e quem está de plantão hoje em cada unidade da rede municipal de Moiporá."
        lado={
          <div className="grid grid-cols-3 gap-2 text-center">
            {[["Unidades", unidades.length], ["Abertas agora", abertas], ["De plantão hoje", escalas.length]].map(([r, v]) => (
              <div key={r} className="rounded-2xl px-2 py-4 border border-white/15" style={{ backgroundColor: "rgba(255,255,255,.12)" }}>
                <p className="text-3xl font-bold tabular-nums">{isLoading ? "…" : v}</p><p className="text-[11px] text-white/80 mt-1">{r}</p>
              </div>
            ))}
          </div>
        } />

      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar unidade, bairro ou serviço (ex.: vacina, odontologia)..." aria-label="Buscar unidade"
              className="w-full h-12 pl-10 pr-3 rounded-2xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-4 focus:ring-emerald-100" />
          </div>
          {servicos.length > 0 && (
            <select value={servico} onChange={(e) => setServico(e.target.value)} aria-label="Serviço" className="h-12 rounded-2xl border border-gray-200 bg-white px-3 text-sm md:w-64">
              <option value="">Todos os serviços</option>{servicos.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
          <button type="button" onClick={() => setSoAbertas((v) => !v)} aria-pressed={soAbertas}
            className={`h-12 px-4 rounded-2xl border text-sm font-semibold inline-flex items-center gap-2 ${soAbertas ? "bg-emerald-600 text-white border-transparent" : "bg-white border-gray-200 text-gray-700"}`}>
            <span className={`w-2 h-2 rounded-full ${soAbertas ? "bg-white" : "bg-emerald-500"}`} />Abertas agora
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {[["", "Todas", unidades.length], ...Object.keys(TIPOS).map((k) => [k, TIPOS[k].rotulo, unidades.filter((u) => u.tipo === k).length])].filter(([, , n]) => n).map(([k, r, n]) => (
            <button key={k || "todas"} type="button" onClick={() => setTipo(k)} aria-pressed={tipo === k}
              className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-full text-sm font-medium border ${tipo === k ? "text-white border-transparent" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"}`}
              style={tipo === k ? { backgroundColor: TIPOS[k]?.cor || COR } : undefined}>{r}<span className="text-xs font-bold opacity-70">{n}</span></button>
          ))}
        </div>

        {isLoading ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{[0, 1, 2].map((i) => <div key={i} className="h-60 rounded-3xl bg-white border animate-pulse" />)}</div>
          : !filtradas.length ? <div className="bg-white rounded-3xl border-2 border-dashed border-gray-200 p-12 text-center text-gray-500"><Building2 className="w-10 h-10 mx-auto text-gray-300 mb-2" />Nenhuma unidade encontrada.</div>
          : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtradas.map((u) => {
                const t = tipoDe(u);
                const esc = escaladosEm(u);
                return (
                  <article key={u.id} className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition overflow-hidden flex flex-col">
                    <button type="button" onClick={() => abrir(u)} className="text-left flex-1 flex flex-col">
                      <div className="relative h-28 p-5 text-white overflow-hidden" style={{ background: `linear-gradient(135deg, ${t.cor}, color-mix(in srgb, ${t.cor} 55%, #0b1f1a))` }}>
                        <t.icone className="absolute -right-4 -bottom-6 w-32 h-32 opacity-15 transition group-hover:scale-110" aria-hidden="true" />
                        <span className="relative text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{t.rotulo}</span>
                        <p className="relative text-lg font-bold leading-snug mt-1 line-clamp-2">{u.nome}</p>
                      </div>
                      <div className="p-5 space-y-2 flex-1">
                        <div className="flex flex-wrap gap-1.5"><Situacao u={u} />{esc.length > 0 && <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">{esc.length} de plantão hoje</span>}</div>
                        {(u.endereco || u.bairro) && <p className="text-sm text-gray-600 flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" />{[u.endereco, u.bairro].filter(Boolean).join(" · ")}</p>}
                        {u.horario_funcionamento && <p className="text-sm text-gray-600 flex items-start gap-2"><Clock className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" /><span className="line-clamp-2">{u.horario_funcionamento}</span></p>}
                        {(u.servicos_prestados || []).length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {u.servicos_prestados.slice(0, 4).map((s) => <span key={s} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">{s}</span>)}
                            {u.servicos_prestados.length > 4 && <span className="text-[11px] font-semibold px-2 py-0.5 text-gray-500">+{u.servicos_prestados.length - 4}</span>}
                          </div>
                        )}
                      </div>
                    </button>
                    <div className="grid grid-cols-2 border-t border-gray-100 text-sm font-semibold">
                      <a href={mapa(u)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 h-12 hover:bg-gray-50" style={{ color: t.cor }}><Navigation className="w-4 h-4" />Como chegar</a>
                      {u.telefone ? <a href={`tel:${u.telefone.replace(/\D/g, "")}`} className="flex items-center justify-center gap-2 h-12 border-l border-gray-100 hover:bg-gray-50 text-gray-700"><Phone className="w-4 h-4" />Ligar</a>
                        : <button type="button" onClick={() => abrir(u)} className="flex items-center justify-center gap-2 h-12 border-l border-gray-100 hover:bg-gray-50 text-gray-700">Detalhes</button>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
      </div>
      <Painel key={aberta?.id} u={aberta} equipe={aberta ? equipe(aberta) : []} escalados={aberta ? escaladosEm(aberta) : []} onFechar={fechar} />
    </>
  );
}
