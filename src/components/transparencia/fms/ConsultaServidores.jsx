import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Briefcase, ExternalLink, FileSpreadsheet, Inbox, Search, Users, X } from "lucide-react";
import { anosDisponiveis, baixarCSV, brl, somar } from "@/lib/transparenciaFMS";
import { useRegistrosFMS } from "./comum";
import PainelLateral from "./painel/PainelLateral";
import { Avatar, Barra, SeloSituacao } from "./painel/blocos";
import { competencia } from "./painel/fichas";

// Servidores e Servidores de Férias são calculados a partir da Folha de Pagamento do FMS:
// o mesmo cadastro alimenta as três páginas. Tocar num servidor abre o painel da folha dele.
const ehFerias = (r) => /f[eé]rias/i.test(r.tipo_folha || "");
const ehVencimento = (r) => !r.tipo_folha || /venc/i.test(r.tipo_folha);
const LOTE = 30;

function Kpi({ label, valor, sub, cor, destaque }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border p-4 md:p-5 ${destaque ? "text-white border-transparent shadow-lg" : "bg-white border-gray-100 shadow-sm"}`}
      style={destaque ? { background: `linear-gradient(135deg, ${cor}, color-mix(in srgb, ${cor} 70%, #0b1f1a))` } : undefined}>
      {!destaque && <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: cor }} aria-hidden="true" />}
      <p className={`text-[11px] font-bold uppercase tracking-wider ${destaque ? "text-white/80" : "text-gray-500"}`}>{label}</p>
      <p className={`text-xl md:text-2xl font-bold tabular-nums mt-1 ${destaque ? "" : "text-gray-900"}`}>{valor}</p>
      {sub && <p className={`text-xs mt-1 ${destaque ? "text-white/80" : "text-gray-500"}`}>{sub}</p>}
    </div>
  );
}

export default function ConsultaServidores({ item, linkOficial, onNavigate }) {
  const cor = item.tema.color;
  const ferias = item.derivado === "ferias";
  const [params, setParams] = useSearchParams();
  const [exercicio, setExercicio] = useState(new Date().getFullYear());
  const [mes, setMes] = useState("");
  const [busca, setBusca] = useState("");
  const [cargo, setCargo] = useState("");
  const [limite, setLimite] = useState(LOTE);
  const { data: folha = [], isLoading, isError, refetch } = useRegistrosFMS("folha", exercicio);

  const competencias = useMemo(() => [...new Set(folha.map((r) => r.data).filter(Boolean))].sort().reverse(), [folha]);
  // Servidores: por padrão, a competência mais recente. Férias: o ano inteiro.
  const mesAtivo = mes || (ferias ? "" : competencias[0] || "");

  // Uma linha por servidor e cargo; o registro "base" é o de vencimentos, que abre no painel.
  const pessoas = useMemo(() => {
    const base = folha.filter((r) => (!mesAtivo || r.data === mesAtivo) && (!ferias || ehFerias(r)));
    if (ferias) return base.map((r) => ({ ...r, chaveLista: r.id, base: r }));
    const mapa = new Map();
    for (const r of base) {
      const k = `${r.favorecido}|${r.cargo || ""}`;
      const p = mapa.get(k) || { chaveLista: k, favorecido: r.favorecido, cargo: r.cargo, lotacao: r.lotacao, vinculo: r.vinculo, valor_bruto: 0, valor_liquido: 0, tipos: new Set(), base: null };
      p.valor_bruto += Number(r.valor_bruto) || 0;
      p.valor_liquido += Number(r.valor_liquido) || 0;
      if (r.tipo_folha) p.tipos.add(r.tipo_folha);
      if (!p.base || ehVencimento(r)) p.base = r;
      mapa.set(k, p);
    }
    return [...mapa.values()].map((p) => ({ ...p, situacao: [...p.tipos].some((t) => /f[eé]rias/i.test(t)) ? "Em férias" : "Em exercício" }));
  }, [folha, mesAtivo, ferias]);

  const cargos = useMemo(() => [...new Set(pessoas.map((r) => r.cargo).filter(Boolean))].sort(), [pessoas]);
  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return pessoas
      .filter((r) => (!cargo || r.cargo === cargo) && (!t || `${r.favorecido} ${r.cargo || ""} ${r.lotacao || ""} ${r.vinculo || ""}`.toLowerCase().includes(t)))
      .sort((a, b) => String(a.favorecido).localeCompare(String(b.favorecido), "pt-BR"));
  }, [pessoas, busca, cargo]);

  const porCargo = useMemo(() => {
    const m = new Map();
    filtrados.forEach((r) => m.set(r.cargo || "Não informado", (m.get(r.cargo || "Não informado") || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [filtrados]);
  const porVinculo = useMemo(() => {
    const m = new Map();
    filtrados.forEach((r) => m.set(r.vinculo || "Não informado", (m.get(r.vinculo || "Não informado") || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [filtrados]);

  const idAberto = params.get("registro");
  const aberto = idAberto ? folha.find((r) => String(r.id) === idAberto) || null : null;
  const abrir = (r) => setParams((p) => { const n = new URLSearchParams(p); n.set("registro", String(r.id)); return n; });
  const fechar = () => setParams((p) => { const n = new URLSearchParams(p); n.delete("registro"); return n; }, { replace: true });
  const ctx = useMemo(() => ({ linhas: folha, abrir }), [folha]);  

  const sel = "h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-gray-200";
  const filtros = [mes, busca, cargo].filter(Boolean).length;
  const totalPessoas = new Set(filtrados.map((r) => r.favorecido)).size;

  if (isLoading) return (
    <div className="space-y-4" aria-busy="true">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-24 rounded-2xl bg-gray-200/60 animate-pulse" />)}</div>
      {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-16 rounded-2xl bg-gray-200/60 animate-pulse" />)}
    </div>
  );
  if (isError) return (
    <div className="text-center py-16 bg-white rounded-3xl border border-gray-100">
      <p className="text-gray-700 font-semibold">Não foi possível carregar a folha de pagamento agora.</p>
      <button onClick={() => refetch()} className="mt-4 h-11 px-5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: cor }}>Tentar novamente</button>
    </div>
  );
  if (!folha.length) return (
    <section className="relative overflow-hidden bg-white border border-gray-100 rounded-3xl p-8 md:p-12 text-center">
      <span className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: cor }} aria-hidden="true" />
      <span className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: cor }}><Inbox className="h-6 w-6" aria-hidden="true" /></span>
      <h2 className="text-2xl font-bold text-gray-900 mt-5">Folha de {exercicio} ainda não publicada</h2>
      <p className="text-gray-600 mt-2 max-w-xl mx-auto">{ferias ? "Os servidores de férias" : "A relação de servidores"} é montada a partir da folha de pagamento do Fundo Municipal de Saúde.</p>
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        <select value={exercicio} onChange={(e) => setExercicio(Number(e.target.value))} className={sel} aria-label="Exercício">{anosDisponiveis().map((a) => <option key={a} value={a}>{a}</option>)}</select>
        {linkOficial && <a href={linkOficial} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-white font-semibold text-sm px-6 py-3 rounded-xl" style={{ backgroundColor: cor }}><ExternalLink className="h-4 w-4" />Consultar no portal oficial</a>}
      </div>
    </section>
  );

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-4">
        <div className="grid grid-cols-2 gap-3 content-start">
          <Kpi destaque cor={cor} label={ferias ? "Servidores de férias" : "Servidores"} valor={totalPessoas.toLocaleString("pt-BR")} sub={mesAtivo ? competencia(mesAtivo) : `ano de ${exercicio}`} />
          <Kpi cor={cor} label={ferias ? "Valor das férias" : "Folha bruta do mês"} valor={brl(somar(filtrados, "valor_bruto"))} sub={!ferias && totalPessoas ? `média de ${brl(somar(filtrados, "valor_bruto") / totalPessoas)}` : undefined} />
          <Kpi cor={cor} label="Cargos diferentes" valor={new Set(filtrados.map((r) => r.cargo).filter(Boolean)).size} />
          {ferias
            ? <Kpi cor={cor} label="Competências com férias" valor={new Set(filtrados.map((r) => r.data)).size} />
            : <Kpi cor={cor} label="Em férias neste mês" valor={filtrados.filter((r) => r.situacao === "Em férias").length} />}
        </div>
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 grid sm:grid-cols-2 gap-5">
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2 text-sm"><Briefcase className="w-4 h-4" style={{ color: cor }} />Por cargo</h3>
            <ul className="space-y-2.5">
              {porCargo.map(([nome, n]) => (
                <li key={nome}>
                  <button type="button" onClick={() => setCargo(cargo === nome ? "" : nome)} className="w-full text-left">
                    <span className="flex justify-between gap-3 text-xs"><span className={`line-clamp-1 ${cargo === nome ? "font-bold text-gray-900" : "text-gray-700"}`}>{nome}</span><span className="font-semibold text-gray-900">{n}</span></span>
                    <span className="block mt-1"><Barra pct={(n / (porCargo[0]?.[1] || 1)) * 100} cor={cor} /></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2 text-sm"><Users className="w-4 h-4" style={{ color: cor }} />Por vínculo</h3>
            <ul className="space-y-2.5">
              {porVinculo.map(([nome, n]) => (
                <li key={nome}>
                  <span className="flex justify-between gap-3 text-xs"><span className="text-gray-700 line-clamp-1">{nome}</span><span className="font-semibold text-gray-900">{n} · {Math.round((n / (filtrados.length || 1)) * 100)}%</span></span>
                  <span className="block mt-1"><Barra pct={(n / (filtrados.length || 1)) * 100} cor={cor} /></span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <select value={exercicio} onChange={(e) => { setExercicio(Number(e.target.value)); setMes(""); }} className={sel} aria-label="Exercício">
          {anosDisponiveis().map((a) => <option key={a} value={a}>Exercício {a}</option>)}
        </select>
        <select value={mesAtivo} onChange={(e) => { setMes(e.target.value); setLimite(LOTE); }} className={sel} aria-label="Competência">
          {ferias && <option value="">Todas as competências</option>}
          {competencias.map((c) => <option key={c} value={c}>{competencia(c)}</option>)}
        </select>
        {cargos.length > 1 && (
          <select value={cargo} onChange={(e) => { setCargo(e.target.value); setLimite(LOTE); }} className={`${sel} max-w-[15rem]`} aria-label="Cargo">
            <option value="">Todos os cargos</option>
            {cargos.map((c) => <option key={c}>{c}</option>)}
          </select>
        )}
        <div className="relative flex-1 min-w-full sm:min-w-[14rem]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
          <input type="search" value={busca} onChange={(e) => { setBusca(e.target.value); setLimite(LOTE); }} placeholder="Nome, cargo, lotação ou vínculo..." aria-label="Buscar servidor" className={`${sel} w-full pl-10 font-normal`} />
        </div>
        <button onClick={() => baixarCSV(`${item.slug}-${mesAtivo || exercicio}`, "folha", filtrados)} disabled={!filtrados.length}
          className="h-11 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 inline-flex items-center gap-2 hover:bg-gray-50 disabled:opacity-40">
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" aria-hidden="true" />CSV
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
        <span><strong className="text-gray-900">{filtrados.length.toLocaleString("pt-BR")}</strong> {filtrados.length === 1 ? "registro" : "registros"} · toque em um servidor para ver o contracheque e a remuneração no ano</span>
        <span className="flex items-center gap-3">
          {filtros > 0 && <button onClick={() => { setMes(""); setBusca(""); setCargo(""); }} className="inline-flex items-center gap-1 font-semibold text-gray-600 hover:text-gray-900"><X className="w-3.5 h-3.5" />Limpar filtros</button>}
          <button type="button" onClick={() => onNavigate("transparencia", { item: "folha" })} className="font-semibold hover:underline" style={{ color: cor }}>Ver a folha completa →</button>
        </span>
      </div>

      <ul className="grid gap-2.5">
        {filtrados.slice(0, limite).map((p) => (
          <li key={p.chaveLista}>
            <button type="button" onClick={() => p.base && abrir(p.base)}
              className="group w-full text-left bg-white border border-gray-100 rounded-2xl px-4 py-3.5 sm:px-5 hover:shadow-xl hover:border-transparent transition flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="flex items-center gap-3 min-w-0 flex-1">
                <Avatar nome={p.favorecido} cor={cor} />
                <span className="min-w-0">
                  <span className="block font-bold text-gray-900 text-sm uppercase line-clamp-1">{p.favorecido}</span>
                  <span className="block text-xs text-gray-500 line-clamp-1">{[p.cargo, p.vinculo, p.lotacao].filter(Boolean).join(" · ")}</span>
                </span>
              </span>
              <span className="flex items-center justify-between sm:justify-end gap-4 sm:w-auto">
                {ferias && <span className="text-xs text-gray-500 whitespace-nowrap">{competencia(p.data)}</span>}
                <span className="text-right">
                  <span className="block text-[10px] font-bold uppercase tracking-wide text-gray-500">{ferias ? "Férias" : "Proventos"}</span>
                  <span className="block text-sm font-bold tabular-nums text-emerald-700">{brl(p.valor_bruto)}</span>
                </span>
                <span className="text-right">
                  <span className="block text-[10px] font-bold uppercase tracking-wide text-gray-500">Líquido</span>
                  <span className="block text-sm font-bold tabular-nums text-blue-700">{brl(p.valor_liquido)}</span>
                </span>
                {!ferias && <SeloSituacao situacao={p.situacao} />}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {filtrados.length === 0 && <p className="text-center text-gray-500 py-16">Nenhum servidor com esses filtros.</p>}
      {filtrados.length > limite && (
        <button type="button" onClick={() => setLimite((n) => n + LOTE)} className="mx-auto flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white shadow-md hover:opacity-90" style={{ backgroundColor: cor }}>
          Mostrar mais ({filtrados.length - limite} restantes)
        </button>
      )}

      <PainelLateral item={{ ...item, label: "Folha de Pagamento" }} dataset="folha" registro={aberto} ctx={ctx} linkOficial={linkOficial} onFechar={fechar} />
    </div>
  );
}
