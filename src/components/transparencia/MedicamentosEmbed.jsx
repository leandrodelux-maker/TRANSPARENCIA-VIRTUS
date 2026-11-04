import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AlertTriangle, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, LayoutGrid, List, ClipboardCheck, Clock, FileText, IdCard, Pill, RefreshCw, Search, Star, X, XCircle,
} from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { buscarMedicamentosFarmacia } from "@/lib/farmaciaApi";
import Cabecalho from "./fms/Cabecalho";
import { Anel } from "./fms/painel/blocos";

const COR = "#059669";
const POR_PAGINA = 24;
const ST = {
  disponivel: { l: "Disponível", I: CheckCircle2, cor: "#059669", c: "bg-emerald-50 text-emerald-700", d: "Pode ser retirado na Farmácia Básica com a receita." },
  baixo: { l: "Estoque baixo", I: AlertTriangle, cor: "#D97706", c: "bg-amber-50 text-amber-700", d: "Ainda há unidades, mas está perto do mínimo. Procure a farmácia logo." },
  indisponivel: { l: "Em falta", I: XCircle, cor: "#E11D48", c: "bg-rose-50 text-rose-700", d: "Estoque zerado no momento. A reposição já pode estar a caminho." },
};
const lerFav = () => { try { return JSON.parse(localStorage.getItem("meus-remedios") || "[]"); } catch { return []; } };
const gravarFav = (l) => { try { localStorage.setItem("meus-remedios", JSON.stringify(l)); } catch { /* sem armazenamento */ } };

function Painel({ m, favorito, onFavoritar, onFechar, onNavigate }) {
  if (!m) return null;
  const s = ST[m.status] || ST.indisponivel;
  const d = m.atualizado_em ? new Date(m.atualizado_em) : null;
  return (
    <Sheet open onOpenChange={(a) => !a && onFechar()}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0 gap-0 overflow-y-auto bg-gray-50 [&>button:first-child]:hidden">
        <div className="relative text-white p-6 overflow-hidden" style={{ background: `linear-gradient(135deg, ${s.cor}, color-mix(in srgb, ${s.cor} 55%, #0b1f1a))` }}>
          <Pill className="absolute -right-6 -bottom-8 w-40 h-40 opacity-10" aria-hidden="true" />
          <div className="relative flex justify-between items-center mb-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 rounded-full px-3 py-1"><s.I className="w-3.5 h-3.5" />{s.l}</span>
            <span className="flex gap-1.5">
              <button type="button" onClick={onFavoritar} className="inline-flex items-center gap-1.5 h-8 rounded-full px-3 text-xs font-semibold bg-white/15 hover:bg-white/25"><Star className={`w-3.5 h-3.5 ${favorito ? "fill-amber-300 text-amber-300" : ""}`} />{favorito ? "Nos meus remédios" : "Salvar"}</button>
              <button type="button" onClick={onFechar} className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><X className="w-4 h-4" /><span className="sr-only">Fechar</span></button>
            </span>
          </div>
          <SheetTitle className="relative text-2xl font-bold text-white">{m.nome}</SheetTitle>
          <SheetDescription className="relative text-white/85 mt-1">{[m.concentracao, m.forma_farmaceutica || m.apresentacao].filter(Boolean).join(" · ") || "Farmácia Básica"}</SheetDescription>
        </div>
        <div className="p-6 space-y-4">
          <p className={`rounded-2xl p-4 text-sm font-medium ${s.c}`}>{s.d}</p>
          <dl className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100">
            {[["Princípio ativo", m.principio_ativo], ["Apresentação", m.forma_farmaceutica || m.apresentacao], ["Concentração", m.concentracao], ["Unidade", m.unidade_medida], ["Atualizado em", d && format(d, "dd/MM/yyyy 'às' HH:mm")]].filter(([, v]) => v).map(([r, v]) => (
              <div key={r} className="flex justify-between gap-4 px-4 py-3 text-sm"><dt className="text-gray-500">{r}</dt><dd className="font-semibold text-gray-900 text-right">{v}</dd></div>
            ))}
          </dl>
          <section className="bg-white rounded-2xl border border-gray-100 p-4">
            <p className="font-semibold text-gray-900 mb-3">Para retirar, leve</p>
            <ul className="space-y-2.5 text-sm text-gray-700">
              {[[FileText, "Receita médica válida (original), do SUS ou particular"], [IdCard, "Cartão do SUS e documento com foto"], [ClipboardCheck, "Se for outra pessoa retirar, o documento do paciente"]].map(([I, t]) => (
                <li key={t} className="flex gap-3"><I className="w-4 h-4 mt-0.5 shrink-0" style={{ color: COR }} />{t}</li>
              ))}
            </ul>
          </section>
          <button type="button" onClick={() => onNavigate?.("transparencia", { item: "medicamentos-alto-custo" })} className="group w-full text-left bg-white rounded-2xl border border-gray-100 p-4 hover:shadow-md transition flex items-center gap-3">
            <span className="flex-1"><span className="block font-semibold text-gray-900">Não encontrou? Pode ser de alto custo</span><span className="block text-xs text-gray-500">Veja como pedir medicamentos do Componente Especializado.</span></span>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:translate-x-0.5 transition" />
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function MedicamentosEmbed({ onNavigate }) {
  const [busca, setBusca] = useState("");
  const [termo, setTermo] = useState("");
  const [status, setStatus] = useState("todos");
  const [pagina, setPagina] = useState(1);
  const [aberto, setAberto] = useState(null);
  const [favoritos, setFavoritos] = useState([]);
  const [visao, setVisao] = useState("lista");
  useEffect(() => { setFavoritos(lerFav()); try { setVisao(localStorage.getItem("medicamentos-visao") || "lista"); } catch { /* sem armazenamento */ } }, []);
  const trocarVisao = (v) => { setVisao(v); try { localStorage.setItem("medicamentos-visao", v); } catch { /* sem armazenamento */ } };
  useEffect(() => { const t = setTimeout(() => { setTermo(busca); setPagina(1); }, 350); return () => clearTimeout(t); }, [busca]);

  const resumoQ = useQuery({ queryKey: ["farmacia-resumo"], queryFn: () => buscarMedicamentosFarmacia({ porPagina: 1 }).then((r) => r.resumo), staleTime: 5 * 60 * 1000 });
  const { data, isLoading, isError, refetch, dataUpdatedAt, isFetching } = useQuery({
    queryKey: ["farmacia-api", termo, status, pagina],
    queryFn: () => buscarMedicamentosFarmacia({ pagina, porPagina: POR_PAGINA, busca: termo, status }),
    placeholderData: (prev) => prev,
  });
  const itens = data?.dados || [];
  const total = data?.paginacao?.total ?? 0;
  const totalPaginas = data?.paginacao?.total_paginas ?? 1;
  const r = resumoQ.data || {};
  const pct = r.total ? Math.round(((r.disponivel || 0) / r.total) * 100) : 0;
  const ehFav = (m) => favoritos.some((f) => f.id === m.id);
  const favoritar = (m) => { const n = ehFav(m) ? favoritos.filter((f) => f.id !== m.id) : [...favoritos, { id: m.id, nome: m.nome }]; setFavoritos(n); gravarFav(n); };

  return (
    <>
      <Cabecalho cor={COR} Icone={Pill} onNavigate={onNavigate || (() => {})}
        trilha={[{ label: "Início", onClick: () => onNavigate?.("dashboard") }, { label: "Medicamentos" }]}
        eyebrow={<><Pill className="h-3.5 w-3.5" aria-hidden="true" />Farmácia Básica · tempo real</>}
        titulo="Tem o remédio que eu preciso?"
        desc="Consulte a disponibilidade dos medicamentos da Farmácia Básica municipal, atualizada direto do sistema da farmácia."
        lei="Lei 14.654/2023 · Estoque público"
        lado={
          <div className="flex items-center gap-4 rounded-2xl p-4 border border-white/15" style={{ backgroundColor: "rgba(255,255,255,.12)" }}>
            <Anel pct={pct} cor="#fff" tamanho={92} espessura={9} claro><span className="text-xl font-bold">{pct}%</span></Anel>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm flex-1">
              {[["Total", r.total], ["Disponíveis", r.disponivel], ["Estoque baixo", r.baixo], ["Em falta", r.indisponivel]].map(([k, v]) => (
                <div key={k}><dt className="text-[11px] text-white/75">{k}</dt><dd className="text-lg font-bold tabular-nums">{v ?? "…"}</dd></div>
              ))}
            </dl>
          </div>
        } />

      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-5">
        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
          <input aria-label="Buscar medicamento" placeholder="Digite o nome do medicamento ou o princípio ativo. Ex.: losartana, dipirona..." value={busca} onChange={(e) => setBusca(e.target.value)}
            className="w-full h-14 pl-12 pr-4 rounded-2xl border border-gray-200 bg-white shadow-sm text-base focus:outline-none focus:ring-4 focus:ring-emerald-100" />
        </div>

        {favoritos.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-gray-500 flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />Meus remédios</span>
            {favoritos.map((f) => <button key={f.id} type="button" onClick={() => setBusca(f.nome)} className="text-sm font-medium px-3 h-8 rounded-full bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100">{f.nome}</button>)}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por disponibilidade">
            {[["todos", "Todos", r.total, COR], ...Object.entries(ST).map(([k, v]) => [k, v.l, r[k], v.cor])].map(([k, l, n, c]) => (
              <button key={k} type="button" onClick={() => { setStatus(k); setPagina(1); }} aria-pressed={status === k}
                className={`inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm font-semibold border transition ${status === k ? "text-white border-transparent" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"}`}
                style={status === k ? { backgroundColor: c } : undefined}>{l}{n != null && <span className="text-xs opacity-75">{n}</span>}</button>
            ))}
          </div>
          <div className="flex items-center gap-3">
          <div className="inline-flex p-1 rounded-xl bg-gray-100" role="group" aria-label="Forma de exibir">
            {[["lista", "Lista", List], ["cartoes", "Cartões", LayoutGrid]].map(([v, r, I]) => (
              <button key={v} type="button" onClick={() => trocarVisao(v)} aria-pressed={visao === v}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold transition ${visao === v ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-900"}`}><I className="w-3.5 h-3.5" />{r}</button>
            ))}
          </div>
          <button type="button" onClick={() => { refetch(); resumoQ.refetch(); }} className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 min-h-[40px]">
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /><Clock className="w-3.5 h-3.5" />
            {dataUpdatedAt ? `Consultado às ${format(dataUpdatedAt, "HH:mm", { locale: ptBR })}` : "Atualizar"}
          </button>
          </div>
        </div>

        {isError ? <p className="rounded-2xl bg-rose-50 text-rose-700 p-4 text-sm">Não foi possível consultar a farmácia agora. Tente de novo em instantes.</p>
          : isLoading ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-28 rounded-2xl bg-white border animate-pulse" />)}</div>
          : !itens.length ? <div className="bg-white rounded-3xl border-2 border-dashed border-gray-200 p-12 text-center text-gray-500"><Pill className="w-10 h-10 mx-auto text-gray-300 mb-2" />Nenhum medicamento encontrado com esse nome.</div>
          : visao === "lista" ? (
            <ul className={`bg-white rounded-3xl border border-gray-100 shadow-sm divide-y divide-gray-100 overflow-hidden transition-opacity ${isFetching ? "opacity-60" : ""}`}>
              {itens.map((m) => {
                const s = ST[m.status] || ST.indisponivel;
                return (
                  <li key={m.id}>
                    <button type="button" onClick={() => setAberto(m)} className="group w-full text-left flex items-center gap-4 px-4 sm:px-5 py-3.5 hover:bg-gray-50 transition">
                      <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${s.cor}14`, color: s.cor }}><s.I className="w-5 h-5" aria-hidden="true" /></span>
                      <span className="flex-1 min-w-0">
                        <span className="flex items-center gap-1.5"><span className="font-semibold text-gray-900 truncate group-hover:underline underline-offset-2">{m.nome}</span>{ehFav(m) && <Star className="w-3.5 h-3.5 shrink-0 fill-amber-400 text-amber-500" aria-label="Nos meus remédios" />}</span>
                        <span className="block text-xs text-gray-500 truncate">{[m.principio_ativo !== m.nome && m.principio_ativo, m.concentracao, m.forma_farmaceutica || m.apresentacao].filter(Boolean).join(" · ")}</span>
                      </span>
                      <span className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${s.c}`}>{s.l}</span>
                      <span className="hidden md:block w-32 text-right text-xs text-gray-400 shrink-0">{m.atualizado_em ? format(new Date(m.atualizado_em), "dd/MM 'às' HH:mm") : ""}</span>
                      <ChevronRight className="w-5 h-5 text-gray-300 shrink-0 transition group-hover:translate-x-0.5 group-hover:text-gray-500" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className={`grid sm:grid-cols-2 lg:grid-cols-3 gap-3 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
              {itens.map((m) => {
                const s = ST[m.status] || ST.indisponivel;
                return (
                  <button key={m.id} type="button" onClick={() => setAberto(m)} className="group relative text-left bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition p-4 pl-5 overflow-hidden">
                    <span className="absolute inset-y-0 left-0 w-1.5" style={{ backgroundColor: s.cor }} aria-hidden="true" />
                    <span className="flex items-start justify-between gap-2">
                      <span className="min-w-0">
                        <span className="block font-semibold text-gray-900 group-hover:underline underline-offset-2">{m.nome}</span>
                        <span className="block text-xs text-gray-500 mt-0.5">{[m.concentracao, m.forma_farmaceutica || m.apresentacao].filter(Boolean).join(" · ") || m.principio_ativo}</span>
                      </span>
                      {ehFav(m) && <Star className="w-4 h-4 shrink-0 fill-amber-400 text-amber-500" aria-label="Nos meus remédios" />}
                    </span>
                    <span className={`mt-3 inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${s.c}`}><s.I className="w-3.5 h-3.5" />{s.l}</span>
                  </button>
                );
              })}
            </div>
          )}

        {totalPaginas > 1 && (
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>{(pagina - 1) * POR_PAGINA + 1}–{(pagina - 1) * POR_PAGINA + itens.length} de {total}</span>
            <div className="flex items-center gap-2">
              <button type="button" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)} className="h-10 w-10 inline-flex items-center justify-center rounded-xl border bg-white disabled:opacity-40" aria-label="Página anterior"><ChevronLeft className="w-4 h-4" /></button>
              <span className="px-2">Página {pagina} de {totalPaginas}</span>
              <button type="button" disabled={pagina >= totalPaginas} onClick={() => setPagina(pagina + 1)} className="h-10 w-10 inline-flex items-center justify-center rounded-xl border bg-white disabled:opacity-40" aria-label="Próxima página"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        )}
      </div>
      <Painel key={aberto?.id} m={aberto} favorito={aberto ? ehFav(aberto) : false} onFavoritar={() => aberto && favoritar(aberto)} onFechar={() => setAberto(null)} onNavigate={onNavigate} />
    </>
  );
}
