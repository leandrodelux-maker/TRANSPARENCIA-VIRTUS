import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarClock, ExternalLink, FileSpreadsheet, FileText, Inbox, LayoutGrid, Search, Table2, X } from "lucide-react";
import {
  DATASETS, MESES_LONGOS, anosDisponiveis, baixarCSV, brl, brlCurto, dataBR, diasAte, porMes, somar, topFavorecidos,
} from "@/lib/transparenciaFMS";
import { useRegistrosFMS } from "./comum";
import TabelaDados from "./TabelaDados";
import PainelLateral from "./painel/PainelLateral";
import { FICHAS, situacaoDespesa } from "./painel/fichas";
import { SeloSituacao } from "./painel/blocos";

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
    const vig = lista.filter((r) => { const d = diasAte(r.data_fim); return d != null ? d >= 0 : /vigente|andamento/i.test(r.situacao || ""); });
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

const LOTE = 24;
const lerVisao = () => { try { return localStorage.getItem("fms-visao") || "cartoes"; } catch { return "cartoes"; } };

export default function ConsultaDados({ item, linkOficial }) {
  const dataset = item.dataset;
  const def = DATASETS[dataset];
  const ficha = FICHAS[dataset];
  const cor = item.tema.color;
  const [params, setParams] = useSearchParams();
  const [exercicio, setExercicio] = useState(new Date().getFullYear());
  const [mes, setMes] = useState("");
  const [busca, setBusca] = useState("");
  const [situacao, setSituacao] = useState("");
  const [ordem, setOrdem] = useState("recentes");
  const [limite, setLimite] = useState(LOTE);
  const [visao, setVisaoEstado] = useState(lerVisao);
  const { data: registros = [], isLoading, isError, refetch } = useRegistrosFMS(dataset, exercicio);

  const setVisao = (v) => { setVisaoEstado(v); try { localStorage.setItem("fms-visao", v); } catch { /* sem armazenamento */ } };
  const comSituacao = useMemo(() => registros.map((r) => ({
    ...r,
    situacao: dataset === "contrato" ? situacaoContrato(r) : dataset === "despesa" ? situacaoDespesa(r) : dataset === "folha" ? r.tipo_folha : r.situacao,
  })), [registros, dataset]);
  const situacoes = useMemo(() => {
    const m = new Map();
    comSituacao.forEach((r) => r.situacao && m.set(r.situacao, (m.get(r.situacao) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [comSituacao]);

  const filtrados = useMemo(() => {
    const termos = busca.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/\s+/).filter(Boolean);
    const lista = comSituacao.filter((r) => {
      if (mes && !(r.data && Number(r.data.slice(5, 7)) === Number(mes))) return false;
      if (situacao && r.situacao !== situacao) return false;
      // Receita sem arrecadação no mês só carrega a previsão anual: fica fora dos cartões.
      if (dataset === "receita" && !Number(r.valor_realizado)) return false;
      if (!termos.length) return true;
      const t = [...def.busca, "descricao", "cpf_cnpj", "numero"].map((k) => r[k] || "").join(" ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      return termos.every((p) => t.includes(p));
    });
    const valor = (r) => Number(r[def.valorPrincipal]) || 0;
    const quando = (r) => String(r.data_inicio && dataset === "aviso_licitacao" ? r.data_inicio : r.data || "");
    const cmp = {
      recentes: (a, b) => quando(b).localeCompare(quando(a)),
      antigos: (a, b) => quando(a).localeCompare(quando(b)),
      maior: (a, b) => valor(b) - valor(a),
      menor: (a, b) => valor(a) - valor(b),
      nome: (a, b) => String(a.favorecido || a.descricao || "").localeCompare(String(b.favorecido || b.descricao || ""), "pt-BR"),
    }[ordem];
    return [...lista].sort(cmp);
  }, [comSituacao, mes, situacao, busca, ordem, def, dataset]);

  useEffect(() => setLimite(LOTE), [mes, situacao, busca, ordem, exercicio]);
  // A folha abre na competência mais recente do exercício (e não com todos os meses misturados).
  useEffect(() => {
    if (dataset !== "folha" || !registros.length) return;
    const ultima = registros.map((r) => r.data).filter(Boolean).sort().pop();
    if (ultima) setMes(String(Number(ultima.slice(5, 7))));
  }, [dataset, registros]);

  // Registro aberto no painel lateral fica no endereço (?registro=), para o link poder ser compartilhado.
  const idAberto = params.get("registro");
  const aberto = idAberto ? comSituacao.find((r) => String(r.id) === idAberto) || null : null;
  const abrir = (r) => setParams((p) => { const n = new URLSearchParams(p); n.set("registro", String(r.id)); return n; });
  const fechar = () => setParams((p) => { const n = new URLSearchParams(p); n.delete("registro"); return n; }, { replace: true });
  const ctx = useMemo(() => ({ linhas: comSituacao, abrir }), [comSituacao]);  

  const colunas = def.colunas.map((key) => {
    const c = def.campos.find((x) => x.key === key);
    const base = { key, label: c.label };
    if (c.tipo === "moeda") return { ...base, align: "right", render: (v) => (key === "valor_pago" && v > 0 ? <span className="font-semibold text-emerald-700">{brl(v)}</span> : brl(v)) };
    if (c.tipo === "data") return { ...base, render: (v) => <span className="whitespace-nowrap">{dataBR(v)}</span> };
    if (key === "situacao" || key === "tipo_folha") return { ...base, render: (v) => <SeloSituacao situacao={v} /> };
    if (key === "favorecido") return { ...base, render: (v, r) => <span className="block min-w-[10rem]"><span className="font-medium text-gray-900">{v || "—"}</span>{r.cpf_cnpj && dataset !== "folha" && <span className="block text-xs text-gray-500">{r.cpf_cnpj}</span>}</span> };
    if (key === "descricao") return { ...base, render: (v) => <span className="block min-w-[14rem] max-w-md line-clamp-2">{v || "—"}</span> };
    if (key === "numero") return { ...base, render: (v) => <span className="font-semibold whitespace-nowrap" style={{ color: cor }}>{v || "—"}</span> };
    return base;
  });

  const filtrosAtivos = [mes, busca, situacao].filter(Boolean).length;
  const limpar = () => { setMes(""); setBusca(""); setSituacao(""); };
  const sel = "h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-gray-200";
  const lista = ficha?.layout === "lista";

  return (
    <div className="space-y-6">
      {isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-label={`Carregando ${def.label.toLowerCase()}`}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-24 rounded-2xl bg-gray-200/60 animate-pulse" />)}</div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-48 rounded-3xl bg-gray-200/60 animate-pulse" />)}</div>
        </div>
      ) : isError ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-gray-100">
          <p className="text-gray-700 font-semibold">Não foi possível carregar os dados agora.</p>
          <button onClick={() => refetch()} className="mt-4 inline-flex items-center gap-2 h-11 px-5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: cor }}>Tentar novamente</button>
        </div>
      ) : registros.length === 0 ? (
        <section className="relative overflow-hidden bg-white border border-gray-100 rounded-3xl p-8 md:p-12 text-center">
          <span className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: cor }} aria-hidden="true" />
          <span className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: cor }}><Inbox className="h-6 w-6" aria-hidden="true" /></span>
          <h2 className="text-2xl font-bold text-gray-900 mt-5">Nenhum registro em {exercicio}</h2>
          <p className="text-gray-600 mt-2 max-w-xl mx-auto">O portal do município não tem {def.label.toLowerCase()} do Fundo Municipal de Saúde para {exercicio}. Escolha outro exercício ou consulte a fonte oficial.</p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <select value={exercicio} onChange={(e) => setExercicio(Number(e.target.value))} className={sel} aria-label="Exercício">
              {anosDisponiveis().map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            {linkOficial && <a href={linkOficial} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-white font-semibold text-sm px-6 py-3 rounded-xl" style={{ backgroundColor: cor }}><ExternalLink className="h-4 w-4" aria-hidden="true" />Consultar no portal oficial</a>}
          </div>
        </section>
      ) : (
        <>
          <Indicadores dataset={dataset} lista={filtrados} cor={cor} />

          <div id="lista-registros" className="scroll-mt-24 space-y-4">
            <div className="flex flex-wrap items-center gap-3 print:hidden">
              <select value={exercicio} onChange={(e) => setExercicio(Number(e.target.value))} className={sel} aria-label="Exercício">
                {anosDisponiveis().map((a) => <option key={a} value={a}>Exercício {a}</option>)}
              </select>
              <select value={mes} onChange={(e) => setMes(e.target.value)} className={sel} aria-label={def.mesLabel || "Mês"}>
                <option value="">{def.mesLabel ? `Todas as competências` : "Ano inteiro"}</option>
                {MESES_LONGOS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
              {situacoes.length > 1 && (
                <select value={situacao} onChange={(e) => setSituacao(e.target.value)} className={`${sel} max-w-[15rem]`} aria-label="Situação">
                  <option value="">Todas as situações ({comSituacao.length})</option>
                  {situacoes.map(([s, n]) => <option key={s} value={s}>{s} ({n})</option>)}
                </select>
              )}
              <div className="relative flex-1 min-w-full sm:min-w-[14rem]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar"
                  placeholder={`Buscar por ${def.busca.map((k) => def.campos.find((c) => c.key === k)?.label.toLowerCase()).slice(0, 3).join(", ")}...`}
                  className={`${sel} w-full pl-10 font-normal`} />
              </div>
              <select value={ordem} onChange={(e) => setOrdem(e.target.value)} className={sel} aria-label="Ordenar">
                <option value="recentes">Mais recentes</option>
                <option value="antigos">Mais antigos</option>
                <option value="maior">Maior valor</option>
                <option value="menor">Menor valor</option>
                <option value="nome">Nome (A–Z)</option>
              </select>
              <div className="inline-flex rounded-xl border border-gray-200 bg-white p-1" role="group" aria-label="Forma de exibição">
                {[["cartoes", LayoutGrid, "Cartões"], ["tabela", Table2, "Tabela"]].map(([v, Icone, rot]) => (
                  <button key={v} type="button" onClick={() => setVisao(v)} aria-pressed={visao === v} title={rot}
                    className={`h-9 px-3 rounded-lg inline-flex items-center gap-1.5 text-sm font-semibold transition ${visao === v ? "text-white" : "text-gray-600 hover:bg-gray-50"}`}
                    style={visao === v ? { backgroundColor: cor } : undefined}>
                    <Icone className="w-4 h-4" aria-hidden="true" /><span className="hidden sm:inline">{rot}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
              <span>
                <strong className="text-gray-900">{filtrados.length.toLocaleString("pt-BR")}</strong>
                {filtrados.length !== comSituacao.length ? ` de ${comSituacao.length.toLocaleString("pt-BR")}` : ""} registros · exercício {exercicio}
                {mes ? ` · ${MESES_LONGOS[mes - 1]}` : ""} · toque em um registro para ver o detalhe
              </span>
              <span className="flex items-center gap-4">
                {filtrosAtivos > 0 && <button onClick={limpar} className="inline-flex items-center gap-1 font-semibold text-gray-600 hover:text-gray-900"><X className="w-3.5 h-3.5" />Limpar filtros</button>}
                <button onClick={() => baixarCSV(`${item.slug}-${exercicio}`, dataset, filtrados)} disabled={!filtrados.length}
                  className="inline-flex items-center gap-1 font-semibold text-gray-700 hover:text-gray-900 disabled:opacity-40">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />Baixar CSV
                </button>
              </span>
            </div>

            {visao === "tabela" ? (
              <TabelaDados colunas={colunas} dados={filtrados} cor={cor} onLinha={abrir} vazio="Nenhum registro com esses filtros." />
            ) : (
              <>
                <ul className={lista ? "grid gap-2.5" : "grid md:grid-cols-2 xl:grid-cols-3 gap-4"}>
                  {filtrados.slice(0, limite).map((r) => (
                    <li key={r.id} className="min-w-0">
                      <button type="button" onClick={() => abrir(r)}
                        className={`group relative w-full h-full min-w-0 text-left bg-white border border-gray-100 hover:shadow-xl hover:border-transparent focus:outline-none focus-visible:ring-4 transition overflow-hidden ${lista ? "rounded-2xl px-4 py-3.5 sm:px-5" : "rounded-3xl p-5 hover:-translate-y-0.5"}`}
                        style={{ "--tw-ring-color": `${cor}40` }}>
                        {!lista && <span className="absolute inset-x-0 top-0 h-1 opacity-0 group-hover:opacity-100 transition" style={{ backgroundColor: cor }} aria-hidden="true" />}
                        <ficha.Cartao r={r} cor={cor} ctx={ctx} />
                      </button>
                    </li>
                  ))}
                </ul>
                {filtrados.length === 0 && <p className="text-center text-gray-500 py-16">Nenhum registro encontrado com esses filtros.</p>}
                {filtrados.length > limite && (
                  <button type="button" onClick={() => setLimite((n) => n + LOTE)}
                    className="mx-auto flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white shadow-md hover:opacity-90 transition" style={{ backgroundColor: cor }}>
                    Mostrar mais ({(filtrados.length - limite).toLocaleString("pt-BR")} restantes)
                  </button>
                )}
              </>
            )}
          </div>
        </>
      )}
      <PainelLateral item={item} dataset={dataset} registro={aberto} ctx={ctx} linkOficial={linkOficial} onFechar={fechar} />
    </div>
  );
}
