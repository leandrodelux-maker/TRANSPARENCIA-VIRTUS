import React, { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarClock, Download, ExternalLink, FileText, Loader2, Printer, Search, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DATASETS, MESES_LONGOS, anosDisponiveis, baixarCSV, brl, brlCurto, dataBR, diasAte, formatarCampo, porMes, somar, topFavorecidos,
} from "@/lib/transparenciaFMS";
import { useRegistrosFMS } from "./comum";
import TabelaDados from "./TabelaDados";

const COR_SITUACAO = {
  vigente: "bg-emerald-50 text-emerald-700 border-emerald-200",
  aberta: "bg-sky-50 text-sky-700 border-sky-200",
  publicado: "bg-sky-50 text-sky-700 border-sky-200",
  "em andamento": "bg-amber-50 text-amber-700 border-amber-200",
  homologada: "bg-emerald-50 text-emerald-700 border-emerald-200",
  adjudicada: "bg-emerald-50 text-emerald-700 border-emerald-200",
  realizado: "bg-gray-50 text-gray-600 border-gray-200",
  encerrado: "bg-gray-50 text-gray-600 border-gray-200",
  adiado: "bg-amber-50 text-amber-700 border-amber-200",
  suspenso: "bg-orange-50 text-orange-700 border-orange-200",
  suspensa: "bg-orange-50 text-orange-700 border-orange-200",
};
export const Situacao = ({ valor }) => valor
  ? <span className={`inline-flex px-2 py-0.5 rounded-full border text-xs font-medium whitespace-nowrap ${COR_SITUACAO[String(valor).toLowerCase()] || "bg-rose-50 text-rose-700 border-rose-200"}`}>{valor}</span>
  : "—";

const situacaoContrato = (r) => {
  if (r.situacao) return r.situacao;
  const d = diasAte(r.data_fim);
  return d == null ? null : d >= 0 ? "Vigente" : "Encerrado";
};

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

function Barra({ valor, max, cor }) {
  return (
    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${max ? Math.min(100, (valor / max) * 100) : 0}%`, backgroundColor: cor }} />
    </div>
  );
}

function GraficoMensal({ dados, series }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f3" />
          <XAxis dataKey="mes" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={brlCurto} tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} width={80} />
          <Tooltip formatter={(v) => brl(v)} cursor={{ fill: "#f3f4f6" }} contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }} />
          {series.length > 1 && <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />}
          {series.map((s) => <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.cor} radius={[6, 6, 0, 0]} maxBarSize={28} />)}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function Painel({ titulo, children, className = "" }) {
  return (
    <section className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-5 ${className}`}>
      <h3 className="font-semibold text-gray-900 mb-4">{titulo}</h3>
      {children}
    </section>
  );
}

// Indicadores e gráficos de cada conjunto de dados.
function Indicadores({ dataset, lista, cor }) {
  if (dataset === "receita") {
    const prev = somar(lista, "valor_previsto"), real = somar(lista, "valor_realizado");
    const fontes = topFavorecidos(lista.map((r) => ({ ...r, favorecido: r.fonte_recurso || r.categoria || "Não informada" })), "valor_realizado", 6);
    return (
      <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Kpi destaque cor={cor} label="Arrecadado" valor={brl(real)} sub={`${lista.length.toLocaleString("pt-BR")} lançamentos`} />
          <Kpi label="Previsto" valor={brl(prev)} />
          <Kpi label="Realizado" valor={prev ? `${((real / prev) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%` : "—"} sub="do previsto" />
          <Kpi label="A arrecadar" valor={prev ? brl(Math.max(0, prev - real)) : "—"} />
        </div>
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
          <Painel titulo="Arrecadação por mês"><GraficoMensal dados={porMes(lista, ["valor_realizado"])} series={[{ key: "valor_realizado", label: "Arrecadado", cor }]} /></Painel>
          <Painel titulo="De onde vem o dinheiro">
            <ul className="space-y-3">
              {fontes.map((f) => (
                <li key={f.nome}>
                  <div className="flex justify-between gap-3 text-sm"><span className="text-gray-700 line-clamp-1">{f.nome}</span><span className="font-semibold tabular-nums text-gray-900">{brlCurto(f.valor)}</span></div>
                  <Barra valor={f.valor} max={fontes[0]?.valor} cor={cor} />
                </li>
              ))}
            </ul>
          </Painel>
        </div>
      </>
    );
  }
  if (dataset === "despesa") {
    const emp = somar(lista, "valor_empenhado"), liq = somar(lista, "valor_liquidado"), pago = somar(lista, "valor_pago");
    const top = topFavorecidos(lista, "valor_pago", 6);
    return (
      <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Kpi label="Valor empenhado (soma)" valor={brl(emp)} sub={`${lista.length.toLocaleString("pt-BR")} empenhos`} />
          <Kpi label="Valor liquidado (soma)" valor={brl(liq)} />
          <Kpi destaque cor={cor} label="Valor pago (soma)" valor={brl(pago)} sub={emp ? `${((pago / emp) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% do empenhado` : undefined} />
          <Kpi label="A pagar" valor={brl(Math.max(0, liq - pago))} sub="liquidado e ainda não pago" />
        </div>
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
          <Painel titulo="Execução por mês">
            <GraficoMensal dados={porMes(lista, ["valor_empenhado", "valor_pago"])} series={[{ key: "valor_empenhado", label: "Empenhado", cor: "#94a3b8" }, { key: "valor_pago", label: "Pago", cor }]} />
          </Painel>
          <Painel titulo="Quem mais recebeu">
            <ol className="space-y-3">
              {top.map((f, i) => (
                <li key={f.nome}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-gray-700 line-clamp-1"><span className="font-bold text-gray-400 mr-1.5">{i + 1}</span>{f.nome}</span>
                    <span className="font-semibold tabular-nums text-gray-900">{brlCurto(f.valor)}</span>
                  </div>
                  <Barra valor={f.valor} max={top[0]?.valor} cor={cor} />
                </li>
              ))}
              {top.length === 0 && <li className="text-sm text-gray-500">Sem pagamentos no período.</li>}
            </ol>
          </Painel>
        </div>
      </>
    );
  }
  if (dataset === "contrato") {
    const vig = lista.filter((r) => /vigente/i.test(situacaoContrato(r) || ""));
    const vencendo = lista.filter((r) => { const d = diasAte(r.data_fim); return d != null && d >= 0 && d <= 60; });
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi destaque cor={cor} label="Valor contratado" valor={brl(somar(lista, "valor"))} sub={`${lista.length} contratos`} />
        <Kpi label="Contratos vigentes" valor={vig.length} sub={brl(somar(vig, "valor"))} />
        <Kpi label="Vencem em até 60 dias" valor={vencendo.length} sub={vencendo.length ? "acompanhe a renovação" : "nenhum no período"} />
        <Kpi label="Empresas contratadas" valor={new Set(lista.map((r) => r.favorecido).filter(Boolean)).size} />
      </div>
    );
  }
  if (dataset === "licitacao") {
    const porModalidade = topFavorecidos(lista.map((r) => ({ ...r, favorecido: r.modalidade || "Não informada", um: 1 })), "um", 6);
    return (
      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-4">
        <div className="grid grid-cols-2 gap-3 content-start">
          <Kpi destaque cor={cor} label="Valor estimado" valor={brl(somar(lista, "valor"))} sub={`${lista.length} licitações`} />
          <Kpi label="Abertas / em andamento" valor={lista.filter((r) => /abert|andamento|publicad/i.test(r.situacao || "")).length} />
          <Kpi label="Homologadas" valor={lista.filter((r) => /homolog|adjudic/i.test(r.situacao || "")).length} />
          <Kpi label="Desertas / fracassadas" valor={lista.filter((r) => /desert|fracass/i.test(r.situacao || "")).length} />
        </div>
        <Painel titulo="Por modalidade">
          <ul className="space-y-3">
            {porModalidade.map((m) => (
              <li key={m.nome}>
                <div className="flex justify-between text-sm"><span className="text-gray-700">{m.nome}</span><span className="font-semibold text-gray-900">{m.valor}</span></div>
                <Barra valor={m.valor} max={porModalidade[0]?.valor} cor={cor} />
              </li>
            ))}
            {porModalidade.length === 0 && <li className="text-sm text-gray-500">Sem licitações no período.</li>}
          </ul>
        </Painel>
      </div>
    );
  }
  if (dataset === "folha") {
    const bruto = somar(lista, "valor_bruto"), desc = somar(lista, "valor_descontos");
    const pessoas = new Set(lista.map((r) => r.favorecido)).size;
    const lotacoes = topFavorecidos(lista.map((r) => ({ ...r, favorecido: r.lotacao || "Não informada" })), "valor_bruto", 6);
    return (
      <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Kpi destaque cor={cor} label="Proventos (soma)" valor={brl(bruto)} sub={`${lista.length.toLocaleString("pt-BR")} lançamentos`} />
          <Kpi label="Descontos (soma)" valor={brl(desc)} />
          <Kpi label="Líquido (soma)" valor={brl(somar(lista, "valor_liquido") || bruto - desc)} />
          <Kpi label="Servidores na folha" valor={pessoas.toLocaleString("pt-BR")} sub={pessoas ? `média de ${brl(bruto / pessoas)} por servidor` : undefined} />
        </div>
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
          <Painel titulo="Folha por competência"><GraficoMensal dados={porMes(lista, ["valor_bruto", "valor_liquido"])} series={[{ key: "valor_bruto", label: "Proventos", cor: "#94a3b8" }, { key: "valor_liquido", label: "Líquido", cor }]} /></Painel>
          <Painel titulo="Por lotação">
            <ul className="space-y-3">
              {lotacoes.map((f) => (
                <li key={f.nome}>
                  <div className="flex justify-between gap-3 text-sm"><span className="text-gray-700 line-clamp-1">{f.nome}</span><span className="font-semibold tabular-nums text-gray-900">{brlCurto(f.valor)}</span></div>
                  <Barra valor={f.valor} max={lotacoes[0]?.valor} cor={cor} />
                </li>
              ))}
            </ul>
          </Painel>
        </div>
      </>
    );
  }
  if (dataset === "diaria") {
    const total = somar(lista, "valor");
    const destinos = topFavorecidos(lista.map((r) => ({ ...r, favorecido: r.destino || "Não informado", um: 1 })), "um", 6);
    const quem = topFavorecidos(lista, "valor", 6);
    return (
      <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Kpi destaque cor={cor} label="Valor em diárias" valor={brl(total)} sub={`${lista.length} diárias`} />
          <Kpi label="Servidores" valor={new Set(lista.map((r) => r.favorecido)).size} />
          <Kpi label="Valor médio" valor={lista.length ? brl(total / lista.length) : "—"} />
          <Kpi label="Destino mais frequente" valor={destinos[0]?.nome || "—"} sub={destinos[0] ? `${destinos[0].valor} viagens` : undefined} />
        </div>
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
          <Painel titulo="Diárias por mês"><GraficoMensal dados={porMes(lista, ["valor"])} series={[{ key: "valor", label: "Valor", cor }]} /></Painel>
          <Painel titulo="Quem mais recebeu diárias">
            <ol className="space-y-3">
              {quem.map((f, i) => (
                <li key={f.nome}>
                  <div className="flex justify-between gap-3 text-sm"><span className="text-gray-700 line-clamp-1"><span className="font-bold text-gray-400 mr-1.5">{i + 1}</span>{f.nome}</span><span className="font-semibold tabular-nums text-gray-900">{brl(f.valor)}</span></div>
                  <Barra valor={f.valor} max={quem[0]?.valor} cor={cor} />
                </li>
              ))}
            </ol>
          </Painel>
        </div>
      </>
    );
  }
  if (dataset === "aviso_licitacao") {
    const proximos = lista.filter((r) => { const d = diasAte(r.data_inicio); return d != null && d >= 0; })
      .sort((a, b) => a.data_inicio.localeCompare(b.data_inicio)).slice(0, 3);
    if (!proximos.length) return null;
    return (
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-gray-500 mb-3">Próximas sessões públicas</p>
        <div className="grid md:grid-cols-3 gap-3">
          {proximos.map((r) => {
            const d = diasAte(r.data_inicio);
            return (
              <article key={r.id} className="relative bg-white rounded-2xl border border-gray-100 shadow-sm p-5 overflow-hidden">
                <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: cor }} aria-hidden="true" />
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-semibold" style={{ color: cor }}>{r.modalidade || "Licitação"} {r.numero && `nº ${r.numero}`}</p>
                  <span className="shrink-0 text-center rounded-xl px-2.5 py-1 text-white" style={{ backgroundColor: cor }}>
                    <span className="block text-lg font-bold leading-none">{d === 0 ? "Hoje" : d}</span>
                    {d > 0 && <span className="block text-[10px] uppercase tracking-wide">{d === 1 ? "dia" : "dias"}</span>}
                  </span>
                </div>
                <p className="text-sm font-semibold text-gray-900 mt-2 line-clamp-3">{r.descricao || "Objeto não informado"}</p>
                <p className="text-xs text-gray-500 mt-3 flex items-center gap-1.5"><CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />Sessão em {dataBR(r.data_inicio)}</p>
                {r.arquivo_url && <a href={r.arquivo_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold hover:underline" style={{ color: cor }}><FileText className="w-3.5 h-3.5" />Baixar edital</a>}
              </article>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
}

function Detalhe({ registro, dataset, onFechar, cor }) {
  const def = DATASETS[dataset];
  if (!registro) return null;
  return (
    <Dialog open onOpenChange={(o) => !o && onFechar()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="pr-6">{def.singular[0].toUpperCase() + def.singular.slice(1)} {registro.numero ? `nº ${registro.numero}` : ""}</DialogTitle>
        </DialogHeader>
        <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">Exercício</dt><dd className="text-gray-900 mt-0.5">{registro.exercicio}</dd></div>
          {def.campos.filter((c) => c.key !== "link" && registro[c.key] != null && registro[c.key] !== "").map((c) => (
            <div key={c.key} className={c.tipo === "textarea" ? "sm:col-span-2" : ""}>
              <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">{c.label}</dt>
              <dd className={`text-gray-900 mt-0.5 ${c.tipo === "moeda" ? "font-semibold tabular-nums" : ""} whitespace-pre-line`}>
                {c.key === "situacao" ? <Situacao valor={registro.situacao} /> : formatarCampo(dataset, c.key, registro[c.key])}
              </dd>
            </div>
          ))}
        </dl>
        {(registro.arquivo_url || registro.link) && (
          <div className="flex flex-wrap gap-2 pt-4 border-t mt-2">
            {registro.arquivo_url && (
              <a href={registro.arquivo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: cor }}>
                <FileText className="w-4 h-4" />{registro.arquivo_nome || def.anexo || "Documento"}
              </a>
            )}
            {registro.link && (
              <a href={registro.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-xl border text-sm font-semibold text-gray-700 hover:bg-gray-50">
                <ExternalLink className="w-4 h-4" />Ver no portal oficial
              </a>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function ConsultaDados({ item, linkOficial }) {
  const dataset = item.dataset;
  const def = DATASETS[dataset];
  const cor = item.tema.color;
  const [exercicio, setExercicio] = useState(new Date().getFullYear());
  const [mes, setMes] = useState("");
  const [busca, setBusca] = useState("");
  const [situacao, setSituacao] = useState("");
  const [detalhe, setDetalhe] = useState(null);
  const { data: registros = [], isLoading, isError, refetch } = useRegistrosFMS(dataset, exercicio);

  const comSituacao = useMemo(() => (dataset === "contrato" ? registros.map((r) => ({ ...r, situacao: situacaoContrato(r) })) : registros), [registros, dataset]);
  const situacoes = useMemo(() => [...new Set(comSituacao.map((r) => r.situacao).filter(Boolean))].sort(), [comSituacao]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return comSituacao.filter((r) =>
      (!mes || (r.data && Number(r.data.slice(5, 7)) === Number(mes))) &&
      (!situacao || r.situacao === situacao) &&
      (!termo || def.busca.some((k) => String(r[k] || "").toLowerCase().includes(termo))));
  }, [comSituacao, mes, situacao, busca, def]);

  const colunas = def.colunas.map((key) => {
    const c = def.campos.find((x) => x.key === key);
    const base = { key, label: c.label };
    if (c.tipo === "moeda") return { ...base, align: "right", render: (v) => (key === "valor_pago" && v > 0 ? <span className="font-semibold text-emerald-700">{brl(v)}</span> : brl(v)) };
    if (c.tipo === "data") return { ...base, render: (v) => <span className="whitespace-nowrap">{dataBR(v)}</span> };
    if (key === "situacao") return { ...base, render: (v) => <Situacao valor={v} /> };
    if (key === "favorecido") return { ...base, render: (v, r) => <span className="block min-w-[10rem]"><span className="font-medium text-gray-900">{v || "—"}</span>{r.cpf_cnpj && <span className="block text-xs text-gray-500">{r.cpf_cnpj}</span>}</span> };
    if (key === "descricao") return { ...base, render: (v) => <span className="block min-w-[14rem] max-w-md line-clamp-2">{v || "—"}</span> };
    if (key === "numero") return { ...base, render: (v, r) => <span className="font-semibold whitespace-nowrap" style={{ color: cor }}>{v || "—"}{r.arquivo_url && <FileText className="inline w-3.5 h-3.5 ml-1 opacity-70" aria-label="possui documento" />}</span> };
    return base;
  });

  const filtrosAtivos = [mes, busca, situacao].filter(Boolean).length;
  const limpar = () => { setMes(""); setBusca(""); setSituacao(""); };
  const sel = "h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-gray-200";

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col lg:flex-row lg:items-end gap-3 print:hidden">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex gap-3">
          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-600">Exercício
            <select value={exercicio} onChange={(e) => setExercicio(Number(e.target.value))} className={sel}>
              {anosDisponiveis().map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-gray-600">{def.mesLabel || "Mês"}
            <select value={mes} onChange={(e) => setMes(e.target.value)} className={sel}>
              <option value="">Ano inteiro</option>
              {MESES_LONGOS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </label>
          {situacoes.length > 0 && (
            <label className="flex flex-col gap-1 text-xs font-semibold text-gray-600">Situação
              <select value={situacao} onChange={(e) => setSituacao(e.target.value)} className={sel}>
                <option value="">Todas</option>
                {situacoes.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
          )}
        </div>
        <label className="flex-1 flex flex-col gap-1 text-xs font-semibold text-gray-600">Buscar
          <span className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`Buscar por ${def.busca.map((k) => def.campos.find((c) => c.key === k)?.label.toLowerCase()).slice(0, 3).join(", ")}...`}
              className={`${sel} w-full pl-9 font-normal`} />
          </span>
        </label>
        <div className="flex gap-2">
          {filtrosAtivos > 0 && <button onClick={limpar} className="h-11 px-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 inline-flex items-center gap-1"><X className="w-4 h-4" />Limpar</button>}
          <button onClick={() => baixarCSV(`${item.slug}-${exercicio}`, dataset, filtrados)} disabled={!filtrados.length}
            className="h-11 px-4 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 disabled:opacity-40" style={{ backgroundColor: cor }}>
            <Download className="w-4 h-4" />CSV
          </button>
          <button onClick={() => window.print()} aria-label="Imprimir" className="h-11 w-11 rounded-xl border border-gray-200 inline-flex items-center justify-center text-gray-600 hover:bg-gray-50"><Printer className="w-4 h-4" /></button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-3"><Loader2 className="w-7 h-7 animate-spin" style={{ color: cor }} />Carregando {def.label.toLowerCase()} de {exercicio}...</div>
      ) : isError ? (
        <div className="text-center py-16"><p className="text-gray-600">Não foi possível carregar os dados.</p><button onClick={() => refetch()} className="mt-3 text-sm font-semibold underline">Tentar novamente</button></div>
      ) : registros.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-10 text-center">
          <p className="font-semibold text-gray-800">Ainda não há {def.label.toLowerCase()} do FMS publicadas para {exercicio}.</p>
          <p className="text-sm text-gray-500 mt-1">Escolha outro exercício ou consulte a fonte oficial.</p>
          {linkOficial && <a href={linkOficial} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: cor }}><ExternalLink className="w-4 h-4" />Abrir no portal oficial do município</a>}
        </div>
      ) : (
        <>
          <Indicadores dataset={dataset} lista={filtrados} cor={cor} />
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600"><strong className="text-gray-900">{filtrados.length.toLocaleString("pt-BR")}</strong> {filtrados.length === 1 ? "registro" : "registros"}{mes ? ` em ${MESES_LONGOS[mes - 1]}` : ""} de {exercicio}</p>
              <p className="text-xs text-gray-400 hidden sm:block print:hidden">Clique em uma linha para ver todos os detalhes</p>
            </div>
            <TabelaDados colunas={colunas} dados={filtrados} cor={cor} onLinha={setDetalhe} vazio="Nenhum registro com esses filtros." />
          </div>
        </>
      )}
      <Detalhe registro={detalhe} dataset={dataset} cor={cor} onFechar={() => setDetalhe(null)} />
    </div>
  );
}
