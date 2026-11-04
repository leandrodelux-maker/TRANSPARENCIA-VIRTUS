import React, { useMemo, useState } from "react";
import { Download, ExternalLink, Loader2, Search, Users, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MESES_LONGOS, anosDisponiveis, baixarCSV, brl, somar } from "@/lib/transparenciaFMS";
import { useRegistrosFMS } from "./comum";
import TabelaDados from "./TabelaDados";

// Servidores e Servidores de Férias são calculados a partir da Folha de Pagamento do FMS:
// um único cadastro (a folha exportada do portal) alimenta as três páginas.
const competencia = (iso) => (iso ? `${MESES_LONGOS[Number(iso.slice(5, 7)) - 1]}/${iso.slice(0, 4)}` : "—");
const ehFerias = (r) => /f[eé]rias/i.test(r.tipo_folha || "");
const ehVencimento = (r) => !r.tipo_folha || /venc/i.test(r.tipo_folha);

function Kpi({ label, valor, sub, cor, destaque }) {
  return (
    <div className={`rounded-2xl border p-4 md:p-5 ${destaque ? "text-white border-transparent shadow-lg" : "bg-white border-gray-100 shadow-sm"}`}
      style={destaque ? { background: `linear-gradient(135deg, ${cor}, color-mix(in srgb, ${cor} 70%, #0b1f1a))` } : undefined}>
      <p className={`text-xs font-semibold uppercase tracking-wide ${destaque ? "text-white/80" : "text-gray-500"}`}>{label}</p>
      <p className={`text-xl md:text-2xl font-bold tabular-nums mt-1 ${destaque ? "" : "text-gray-900"}`}>{valor}</p>
      {sub && <p className={`text-xs mt-1 ${destaque ? "text-white/80" : "text-gray-500"}`}>{sub}</p>}
    </div>
  );
}

export default function ConsultaServidores({ item, linkOficial, onNavigate }) {
  const cor = item.tema.color;
  const ferias = item.derivado === "ferias";
  const [exercicio, setExercicio] = useState(new Date().getFullYear());
  const [mes, setMes] = useState("");
  const [busca, setBusca] = useState("");
  const [cargo, setCargo] = useState("");
  const [pessoa, setPessoa] = useState(null);
  const { data: folha = [], isLoading, isError, refetch } = useRegistrosFMS("folha", exercicio);

  const competencias = useMemo(() => [...new Set(folha.map((r) => r.data).filter(Boolean))].sort().reverse(), [folha]);
  // Servidores: por padrão, a competência mais recente. Férias: o ano inteiro.
  const mesAtivo = mes || (ferias ? "" : competencias[0] || "");

  const linhas = useMemo(() => {
    const base = folha.filter((r) => (!mesAtivo || r.data === mesAtivo) && (ferias ? ehFerias(r) : true));
    if (ferias) return base.map((r) => ({ ...r, competencia: competencia(r.data) }));
    // Uma linha por servidor e cargo na competência, somando os vencimentos.
    const mapa = new Map();
    for (const r of base) {
      const k = `${r.favorecido}|${r.cargo || ""}`;
      const atual = mapa.get(k) || { id: k, favorecido: r.favorecido, cargo: r.cargo, lotacao: r.lotacao, vinculo: r.vinculo, valor_bruto: 0, tipos: new Set() };
      if (ehVencimento(r)) atual.valor_bruto += Number(r.valor_bruto) || 0;
      if (r.tipo_folha) atual.tipos.add(r.tipo_folha);
      mapa.set(k, atual);
    }
    return [...mapa.values()].map((r) => ({ ...r, situacao: [...r.tipos].some((t) => /f[eé]rias/i.test(t)) ? "Em férias" : "Em exercício" }));
  }, [folha, mesAtivo, ferias]);

  const cargos = useMemo(() => [...new Set(linhas.map((r) => r.cargo).filter(Boolean))].sort(), [linhas]);
  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return linhas.filter((r) => (!cargo || r.cargo === cargo) && (!t || `${r.favorecido} ${r.cargo || ""} ${r.lotacao || ""}`.toLowerCase().includes(t)));
  }, [linhas, busca, cargo]);

  const porCargo = useMemo(() => {
    const m = new Map();
    filtrados.forEach((r) => m.set(r.cargo || "Não informado", (m.get(r.cargo || "Não informado") || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [filtrados]);

  const historico = pessoa ? folha.filter((r) => r.favorecido === pessoa.favorecido).sort((a, b) => String(b.data).localeCompare(String(a.data))) : [];

  const colunas = ferias
    ? [
        { key: "favorecido", label: "Servidor", render: (v) => <span className="font-medium text-gray-900">{v}</span> },
        { key: "cargo", label: "Cargo / Função" },
        { key: "lotacao", label: "Lotação" },
        { key: "competencia", label: "Competência", render: (v) => <span className="whitespace-nowrap">{v}</span> },
        { key: "valor_bruto", label: "Valor das férias", align: "right", render: (v) => brl(v) },
      ]
    : [
        { key: "favorecido", label: "Servidor", render: (v) => <span className="font-medium text-gray-900">{v}</span> },
        { key: "cargo", label: "Cargo / Função" },
        { key: "lotacao", label: "Lotação" },
        { key: "situacao", label: "Situação", render: (v) => <span className={`inline-flex px-2 py-0.5 rounded-full border text-xs font-medium whitespace-nowrap ${v === "Em férias" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>{v}</span> },
        { key: "valor_bruto", label: "Vencimentos", align: "right", render: (v) => brl(v) },
      ];

  const sel = "h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-gray-200";
  const filtros = [mes, busca, cargo].filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col lg:flex-row lg:items-end gap-3 print:hidden">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex gap-3">
          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-600">Exercício
            <select value={exercicio} onChange={(e) => { setExercicio(Number(e.target.value)); setMes(""); }} className={sel}>
              {anosDisponiveis().map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-600">Competência
            <select value={mesAtivo} onChange={(e) => setMes(e.target.value)} className={sel}>
              {ferias && <option value="">Ano inteiro</option>}
              {competencias.map((c) => <option key={c} value={c}>{competencia(c)}</option>)}
            </select>
          </label>
          {cargos.length > 1 && (
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-600">Cargo
              <select value={cargo} onChange={(e) => setCargo(e.target.value)} className={`${sel} max-w-[14rem]`}>
                <option value="">Todos</option>
                {cargos.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
          )}
        </div>
        <label className="flex-1 flex flex-col gap-1 text-xs font-semibold text-gray-600">Buscar
          <span className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome, cargo ou lotação..." className={`${sel} w-full pl-9 font-normal`} />
          </span>
        </label>
        <div className="flex gap-2">
          {filtros > 0 && <button onClick={() => { setMes(""); setBusca(""); setCargo(""); }} className="h-11 px-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 inline-flex items-center gap-1"><X className="w-4 h-4" />Limpar</button>}
          <button onClick={() => baixarCSV(`${item.slug}-${exercicio}`, "folha", filtrados)} disabled={!filtrados.length}
            className="h-11 px-4 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 disabled:opacity-40" style={{ backgroundColor: cor }}>
            <Download className="w-4 h-4" />CSV
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-3"><Loader2 className="w-7 h-7 animate-spin" style={{ color: cor }} />Carregando a folha de {exercicio}...</div>
      ) : isError ? (
        <div className="text-center py-16">
          <p className="text-gray-600">Não foi possível carregar a folha de pagamento agora.</p>
          <button onClick={() => refetch()} className="mt-3 text-sm font-semibold underline" style={{ color: cor }}>Tentar novamente</button>
        </div>
      ) : folha.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-10 text-center">
          <p className="font-semibold text-gray-800">A folha de pagamento do FMS de {exercicio} ainda não foi publicada aqui.</p>
          <p className="text-sm text-gray-500 mt-1">{ferias ? "Os servidores de férias" : "A relação de servidores"} é montada a partir da folha.</p>
          {linkOficial && <a href={linkOficial} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: cor }}><ExternalLink className="w-4 h-4" />Consultar no portal oficial do município</a>}
        </div>
      ) : (
        <>
          <div className="grid lg:grid-cols-[1fr_1fr] gap-4">
            <div className="grid grid-cols-2 gap-3 content-start">
              <Kpi destaque cor={cor} label={ferias ? "Servidores de férias" : "Servidores"} valor={new Set(filtrados.map((r) => r.favorecido)).size.toLocaleString("pt-BR")} sub={mesAtivo ? competencia(mesAtivo) : `ano de ${exercicio}`} />
              <Kpi label={ferias ? "Valor das férias" : "Vencimentos do mês"} valor={brl(somar(filtrados, "valor_bruto"))} />
              <Kpi label="Cargos diferentes" valor={new Set(filtrados.map((r) => r.cargo).filter(Boolean)).size} />
              {ferias
                ? <Kpi label="Competências" valor={new Set(filtrados.map((r) => r.data)).size} />
                : <Kpi label="Em férias neste mês" valor={filtrados.filter((r) => r.situacao === "Em férias").length} />}
            </div>
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Users className="w-4 h-4" style={{ color: cor }} />Por cargo</h3>
              <ul className="space-y-3">
                {porCargo.map(([nome, n]) => (
                  <li key={nome}>
                    <div className="flex justify-between gap-3 text-sm"><span className="text-gray-700 line-clamp-1">{nome}</span><span className="font-semibold text-gray-900">{n}</span></div>
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${(n / (porCargo[0]?.[1] || 1)) * 100}%`, backgroundColor: cor }} /></div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600"><strong className="text-gray-900">{filtrados.length.toLocaleString("pt-BR")}</strong> {filtrados.length === 1 ? "registro" : "registros"}</p>
              <button type="button" onClick={() => onNavigate("transparencia", { item: "folha" })} className="text-xs font-semibold hover:underline print:hidden" style={{ color: cor }}>Ver a folha completa →</button>
            </div>
            <TabelaDados colunas={colunas} dados={filtrados} cor={cor} onLinha={setPessoa} vazio="Nenhum servidor com esses filtros." />
          </div>
        </>
      )}

      {pessoa && (
        <Dialog open onOpenChange={(o) => !o && setPessoa(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle className="pr-6">{pessoa.favorecido}</DialogTitle></DialogHeader>
            <p className="text-sm text-gray-600 -mt-2">{[pessoa.cargo, pessoa.lotacao, pessoa.vinculo].filter(Boolean).join(" · ")}</p>
            <div className="overflow-x-auto border rounded-xl">
              <table className="w-full text-sm">
                <thead className="bg-gray-50"><tr><th className="px-3 py-2 text-left">Competência</th><th className="px-3 py-2 text-left">Tipo</th><th className="px-3 py-2 text-right">Proventos</th><th className="px-3 py-2 text-right">Descontos</th><th className="px-3 py-2 text-right">Líquido</th></tr></thead>
                <tbody>
                  {historico.map((r) => (
                    <tr key={r.id} className="border-t">
                      <td className="px-3 py-2 whitespace-nowrap">{competencia(r.data)}</td>
                      <td className="px-3 py-2">{r.tipo_folha || "—"}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{brl(r.valor_bruto)}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-red-600">{brl(r.valor_descontos)}</td>
                      <td className="px-3 py-2 text-right tabular-nums font-semibold">{brl(r.valor_liquido)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
