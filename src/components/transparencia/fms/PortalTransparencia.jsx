import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, CalendarClock, ChevronRight, ExternalLink, Gavel, Landmark, MessageCircleQuestion,
  Megaphone, Radar, Scale, ShieldCheck, Sparkles, Timer,
} from "lucide-react";
import { PERGUNTAS_CIDADAO, PORTAL_PADRAO, TEMAS, TODOS_ITENS, findItem, findTema, portalUrl } from "@/lib/transparenciaCatalogo";
import { brl, brlCurto, dataBR, diasAte, porMes } from "@/lib/transparenciaFMS";
import { abrirItem, BuscaTransparencia, TituloSecao, useRegistrosFMS } from "./comum";
import MenuTemas from "./MenuTemas";
import ResumoFMS from "./ResumoFMS";
import ConsultaDados from "./ConsultaDados";
import PublicacoesItem from "./PublicacoesItem";
import ConsultaServidores from "./ConsultaServidores";

const fadeUp = { initial: { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.35 } };
const ANO = new Date().getFullYear();

// ---------- Cabeçalho das páginas internas ----------

function Cabecalho({ cor, Icone, trilha, eyebrow, titulo, desc, lei, linkOficial, onNavigate }) {
  return (
    <header className="relative z-20 text-white print:text-gray-900" style={{ background: `linear-gradient(120deg, ${cor} 0%, ${cor} 45%, color-mix(in srgb, ${cor} 70%, #0b1f1a) 100%)` }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none print:hidden" aria-hidden="true">
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        {Icone && <Icone className="absolute right-6 -bottom-10 h-56 w-56 opacity-10 hidden md:block" />}
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 relative">
        <nav aria-label="Você está aqui" className="flex flex-wrap items-center gap-1 text-xs text-white/80 print:hidden">
          {trilha.map((b, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3 opacity-70" aria-hidden="true" />}
              {b.onClick ? <button type="button" onClick={b.onClick} className="hover:text-white hover:underline underline-offset-2">{b.label}</button> : <span className="text-white font-semibold">{b.label}</span>}
            </span>
          ))}
        </nav>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-end">
          <div>
            {eyebrow && <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{eyebrow}</p>}
            <h1 className="text-3xl md:text-4xl font-bold leading-tight mt-1">{titulo}</h1>
            {desc && <p className="text-sm md:text-base text-white/85 mt-2 max-w-2xl leading-relaxed">{desc}</p>}
            <div className="flex flex-wrap gap-2 mt-4">
              {lei && <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 px-3 py-1.5 rounded-full"><Scale className="h-3.5 w-3.5" aria-hidden="true" />{lei}</span>}
              {linkOficial && (
                <a href={linkOficial} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full transition print:hidden">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Fonte oficial: Portal de Moiporá
                </a>
              )}
            </div>
          </div>
          <div className="print:hidden"><BuscaTransparencia onNavigate={onNavigate} /></div>
        </div>
      </div>
    </header>
  );
}

// ---------- Página de um item ----------

function PaginaItem({ item, config, onNavigate }) {
  const base = config.fms_portal_url || PORTAL_PADRAO;
  const linkOficial = portalUrl(item, base);
  const irPortal = () => onNavigate("transparencia");
  const irTema = () => onNavigate("transparencia", { tema: item.tema.id });
  const vizinhos = item.tema.items.filter((i) => i.slug !== item.slug);

  return (
    <>
      <Cabecalho cor={item.tema.color} Icone={item.tema.icon} onNavigate={onNavigate}
        trilha={[{ label: "Início", onClick: () => onNavigate("dashboard") }, { label: "Transparência", onClick: irPortal }, { label: item.tema.label, onClick: irTema }, { label: item.label }]}
        eyebrow={<><item.tema.icon className="h-3.5 w-3.5" aria-hidden="true" />{item.tema.label}</>}
        titulo={item.label} desc={item.desc} lei={item.lei} linkOficial={linkOficial} />
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {item.derivado
            ? <ConsultaServidores key={item.slug} item={item} linkOficial={linkOficial} onNavigate={onNavigate} />
            : item.tipo === "dados"
            ? <ConsultaDados key={item.slug} item={item} linkOficial={linkOficial} />
            : <PublicacoesItem key={item.slug} item={item} linkOficial={linkOficial} onNavigate={onNavigate} />}
        </motion.div>
        {vizinhos.length > 0 && (
          <section className="mt-14 pt-8 border-t border-gray-200 print:hidden">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-gray-500 mb-4">Também em {item.tema.label}</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {vizinhos.slice(0, 8).map((v) => (
                <button key={v.slug} type="button" onClick={() => { abrirItem(onNavigate, { ...v, tema: item.tema }); window.scrollTo({ top: 0 }); }}
                  className="group text-left bg-white rounded-2xl border border-gray-100 p-4 hover:shadow-md hover:-translate-y-0.5 transition">
                  <span className="block text-sm font-semibold text-gray-900">{v.label}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold" style={{ color: item.tema.color }}>Acessar <ArrowRight className="w-3.5 h-3.5 transition group-hover:translate-x-0.5" /></span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

// ---------- Página de um tema ----------

function PaginaTema({ tema, onNavigate }) {
  return (
    <>
      <Cabecalho cor={tema.color} Icone={tema.icon} onNavigate={onNavigate}
        trilha={[{ label: "Início", onClick: () => onNavigate("dashboard") }, { label: "Transparência", onClick: () => onNavigate("transparencia") }, { label: tema.label }]}
        eyebrow={tema.short} titulo={tema.label} desc={tema.desc} />
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tema.items.map((item) => (
          <button key={item.slug} type="button" onClick={() => { abrirItem(onNavigate, { ...item, tema }); window.scrollTo({ top: 0 }); }}
            className="group relative text-left bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-lg hover:-translate-y-0.5 transition overflow-hidden flex flex-col gap-3">
            <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: tema.color }} aria-hidden="true" />
            <span className="text-lg font-semibold text-gray-900 leading-snug">{item.label}</span>
            <span className="text-sm text-gray-600 flex-1">{item.desc}</span>
            <span className="flex items-center justify-between text-xs font-semibold" style={{ color: tema.color }}>
              {item.tipo === "dados" ? "Consultar dados" : item.tipo === "modulo" ? "Abrir consulta" : item.tipo === "rota" ? "Acompanhar ao vivo" : "Ver documentos"}
              <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

// ---------- Raio-X do ano (gráfico + agenda de licitações + contratos a vencer) ----------

function RaioX({ onNavigate }) {
  const { data: receitas = [] } = useRegistrosFMS("receita", ANO);
  const { data: despesas = [] } = useRegistrosFMS("despesa", ANO);
  const { data: avisos = [] } = useRegistrosFMS("aviso_licitacao", ANO);
  const { data: contratos = [] } = useRegistrosFMS("contrato", ANO);

  const serie = useMemo(() => {
    const r = porMes(receitas, ["valor_realizado"]);
    const d = porMes(despesas, ["valor_pago"]);
    let ar = 0, ad = 0;
    return r.map((m, i) => { ar += m.valor_realizado; ad += d[i].valor_pago; return { mes: m.mes, Arrecadado: ar, Pago: ad }; });
  }, [receitas, despesas]);
  const proximas = avisos.filter((a) => (diasAte(a.data_inicio) ?? -1) >= 0).sort((a, b) => a.data_inicio.localeCompare(b.data_inicio)).slice(0, 4);
  const vencendo = contratos.filter((c) => { const d = diasAte(c.data_fim); return d != null && d >= 0 && d <= 90; }).sort((a, b) => a.data_fim.localeCompare(b.data_fim)).slice(0, 4);
  const temFinanceiro = receitas.length || despesas.length;

  if (!temFinanceiro && !proximas.length && !vencendo.length) return null;
  const licit = findTema("licitacoes-e-contratos").color;

  return (
    <motion.section {...fadeUp}>
      <TituloSecao eyebrow={`Raio-X ${ANO}`} titulo="A saúde de Moiporá em números" desc="Evolução acumulada do dinheiro que entra e sai do Fundo Municipal de Saúde, e o que vem pela frente nas compras públicas." />
      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-4">
        {temFinanceiro ? (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
            <p className="font-semibold text-gray-900 mb-3">Arrecadado × Pago (acumulado no ano)</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={serie} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gArr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.35} /><stop offset="100%" stopColor="#10b981" stopOpacity={0} /></linearGradient>
                    <linearGradient id="gPag" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#D9534F" stopOpacity={0.3} /><stop offset="100%" stopColor="#D9534F" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f3" />
                  <XAxis dataKey="mes" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={brlCurto} tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip formatter={(v) => brl(v)} contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="Arrecadado" stroke="#10b981" strokeWidth={2.5} fill="url(#gArr)" />
                  <Area type="monotone" dataKey="Pago" stroke="#D9534F" strokeWidth={2.5} fill="url(#gPag)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : <div />}
        <div className="grid gap-4 content-start">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
            <p className="font-semibold text-gray-900 flex items-center gap-2"><CalendarClock className="w-4 h-4" style={{ color: licit }} />Agenda de licitações</p>
            {proximas.length ? (
              <ul className="mt-3 divide-y divide-gray-100">
                {proximas.map((a) => {
                  const d = diasAte(a.data_inicio);
                  return (
                    <li key={a.id} className="py-2.5 flex items-center gap-3">
                      <span className="w-12 shrink-0 text-center rounded-xl py-1 text-white" style={{ backgroundColor: licit }}>
                        <span className="block text-base font-bold leading-none">{a.data_inicio.slice(8, 10)}</span>
                        <span className="block text-[10px] uppercase">{["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][Number(a.data_inicio.slice(5, 7)) - 1]}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-gray-900 line-clamp-1">{a.descricao || "Objeto não informado"}</span>
                        <span className="block text-xs text-gray-500">{a.modalidade || "Licitação"} · {d === 0 ? "hoje" : `em ${d} ${d === 1 ? "dia" : "dias"}`}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="text-sm text-gray-500 mt-2">Nenhuma sessão pública agendada.</p>}
            <button type="button" onClick={() => onNavigate("transparencia", { item: "avisos-licitacao" })} className="mt-3 text-sm font-semibold inline-flex items-center gap-1" style={{ color: licit }}>Ver todos os avisos <ArrowRight className="w-4 h-4" /></button>
          </div>
          {vencendo.length > 0 && (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
              <p className="font-semibold text-gray-900 flex items-center gap-2"><Timer className="w-4 h-4 text-amber-600" />Contratos que vencem em 90 dias</p>
              <ul className="mt-3 space-y-2">
                {vencendo.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0"><span className="block font-medium text-gray-900 line-clamp-1">{c.favorecido || `Contrato ${c.numero}`}</span><span className="block text-xs text-gray-500">até {dataBR(c.data_fim)}</span></span>
                    <span className="font-semibold tabular-nums text-gray-700">{brlCurto(c.valor)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}

// ---------- Página inicial ----------

function Inicio({ config, onNavigate }) {
  const [filtroTema, setFiltroTema] = useState("todos");
  const populares = TODOS_ITENS.filter((i) => i.popular).slice(0, 6);
  const indice = useMemo(() => {
    const lista = TODOS_ITENS.filter((i) => filtroTema === "todos" || i.tema.id === filtroTema).sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
    const grupos = new Map();
    lista.forEach((i) => {
      const letra = i.label[0].normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
      grupos.set(letra, [...(grupos.get(letra) || []), i]);
    });
    return [...grupos.entries()];
  }, [filtroTema]);
  const base = config.fms_portal_url || PORTAL_PADRAO;

  const participacao = [
    { icon: MessageCircleQuestion, title: "Pedir uma informação", desc: "Qualquer pessoa pode pedir, sem justificar (Lei 12.527/2011).", to: "/Ouvidoria" },
    { icon: Megaphone, title: "Falar com a Ouvidoria", desc: "Denúncias, reclamações, sugestões e elogios sobre a saúde.", to: "/Ouvidoria" },
    { icon: Landmark, title: "Portal oficial do município", desc: "Todas as informações da Prefeitura de Moiporá.", href: base },
    { icon: Radar, title: "Radar da Transparência", desc: "Avaliação nacional dos portais públicos (Atricon).", href: "https://radardatransparencia.atricon.org.br/" },
  ];

  return (
    <>
      <section className="relative z-20 bg-portal-hero text-white">
        <div className="absolute inset-0 opacity-[0.08] pointer-events-none" aria-hidden="true" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "24px 24px" }} />
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-16 relative grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/85 bg-white/10 px-3 py-1.5 rounded-full">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> LAI · LC 131/2009 · LC 141/2012
            </p>
            <h1 className="text-4xl md:text-5xl font-bold leading-[1.05] mt-4">
              Portal da <span className="text-amber-300">Transparência</span> da Saúde
            </h1>
            <p className="text-white/85 text-base md:text-lg mt-4 max-w-xl leading-relaxed">
              Acompanhe como o {config.fms_nome || "Fundo Municipal de Saúde de Moiporá"} recebe e aplica o dinheiro público: receitas, despesas, licitações, contratos, planos e o Conselho de Saúde.
            </p>
            <div className="mt-7 max-w-2xl"><BuscaTransparencia size="lg" onNavigate={onNavigate} /></div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-white/70 mr-1">Mais procurados:</span>
              {populares.map((i) => (
                <button key={i.slug} type="button" onClick={() => abrirItem(onNavigate, i)} className="text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 rounded-full transition">{i.label}</button>
              ))}
            </div>
            {(config.fms_cnpj || config.fms_gestor) && (
              <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-xs text-white/75">
                {config.fms_cnpj && <div className="flex gap-1.5"><dt>CNPJ do FMS:</dt><dd className="font-semibold text-white">{config.fms_cnpj}</dd></div>}
                {config.fms_gestor && <div className="flex gap-1.5"><dt>Gestor(a):</dt><dd className="font-semibold text-white">{config.fms_gestor}</dd></div>}
              </dl>
            )}
          </div>
          <ResumoFMS config={config} exercicio={ANO} onNavigate={onNavigate} />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16 space-y-16 md:space-y-20">
        <motion.section {...fadeUp}>
          <TituloSecao eyebrow="Comece por aqui" titulo="O que você quer saber?" desc="Atalhos para as dúvidas mais comuns sobre a saúde do município." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PERGUNTAS_CIDADAO.map(({ pergunta, slug }) => {
              const item = findItem(slug);
              if (!item) return null;
              return (
                <button key={pergunta} type="button" onClick={() => abrirItem(onNavigate, item)}
                  className="group relative text-left flex flex-col justify-between gap-6 min-h-[132px] bg-white border border-gray-100 rounded-2xl p-5 hover:-translate-y-0.5 hover:shadow-lg transition overflow-hidden">
                  <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: item.tema.color }} aria-hidden="true" />
                  <span className="text-lg font-semibold leading-snug text-gray-900">{pergunta}</span>
                  <span className="flex items-center justify-between text-xs font-semibold" style={{ color: item.tema.color }}>
                    {item.label}<ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>
        </motion.section>

        <RaioX onNavigate={onNavigate} />

        <motion.section {...fadeUp}>
          <TituloSecao eyebrow="Navegue por tema" titulo="Tudo organizado por assunto" desc="Cada informação em linguagem simples, com a fonte oficial ao lado." />
          <div className="grid md:grid-cols-2 gap-4">
            {TEMAS.map((tema) => (
              <article key={tema.id} className="group bg-white border border-gray-100 rounded-3xl overflow-hidden hover:shadow-xl transition flex flex-col md:[&:last-child:nth-child(odd)]:col-span-2">
                <button type="button" onClick={() => onNavigate("transparencia", { tema: tema.id })} className="relative block text-left p-6 text-white overflow-hidden"
                  style={{ background: `linear-gradient(135deg, ${tema.color}, color-mix(in srgb, ${tema.color} 72%, #0b1f1a))` }}>
                  <tema.icon className="absolute -right-5 -bottom-6 h-28 w-28 opacity-15 transition group-hover:scale-110" aria-hidden="true" />
                  <span className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center"><tema.icon className="h-5 w-5" aria-hidden="true" /></span>
                  <h3 className="text-xl font-bold mt-4">{tema.label}</h3>
                  <p className="text-sm text-white/85 mt-1">{tema.desc}</p>
                </button>
                <ul className="p-3 flex-1 grid sm:grid-cols-2 content-start">
                  {tema.items.slice(0, 6).map((item) => (
                    <li key={item.slug}>
                      <button type="button" onClick={() => abrirItem(onNavigate, { ...item, tema })} className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-800 hover:bg-gray-50 transition text-left">
                        {item.label}<ArrowRight className="h-3.5 w-3.5 text-gray-400 shrink-0" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => onNavigate("transparencia", { tema: tema.id })} className="mx-3 mb-3 flex items-center justify-center gap-1.5 text-sm font-semibold py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition" style={{ color: tema.color }}>
                  Ver os {tema.items.length} itens <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </motion.section>

        <motion.section {...fadeUp}>
          <TituloSecao eyebrow="Índice de A a Z" titulo={`Tudo o que está publicado (${TODOS_ITENS.length} itens)`}>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-800">Tema
              <select value={filtroTema} onChange={(e) => setFiltroTema(e.target.value)} className="h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-gray-200">
                <option value="todos">Todos</option>
                {TEMAS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </label>
          </TituloSecao>
          <div className="bg-white border border-gray-100 rounded-3xl p-5 md:p-8 columns-1 sm:columns-2 lg:columns-3 gap-8">
            {indice.map(([letra, itens]) => (
              <div key={letra} className="break-inside-avoid mb-5">
                <p className="text-2xl font-bold text-institucional/80 mb-1">{letra}</p>
                <ul>
                  {itens.map((i) => (
                    <li key={i.slug}>
                      <button type="button" onClick={() => abrirItem(onNavigate, i)} className="group flex items-center gap-2 py-1 text-sm text-gray-800 hover:text-institucional text-left">
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: i.tema.color }} aria-hidden="true" />
                        <span className="group-hover:underline underline-offset-2">{i.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section {...fadeUp}>
          <TituloSecao eyebrow="Participe" titulo="Controle social começa por você" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {participacao.map(({ icon: Icon, title, desc, to, href }) => {
              const cls = "group bg-white border border-gray-100 rounded-2xl p-5 hover:border-institucional/30 hover:shadow-lg transition text-left block";
              const conteudo = (
                <>
                  <span className="w-10 h-10 rounded-xl bg-institucional-soft text-institucional flex items-center justify-center group-hover:bg-institucional group-hover:text-white transition"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <p className="font-semibold text-gray-900 mt-4 flex items-center gap-1">{title}{href && <ExternalLink className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />}</p>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{desc}</p>
                </>
              );
              return href
                ? <a key={title} href={href} target="_blank" rel="noopener noreferrer" className={cls}>{conteudo}</a>
                : <a key={title} href={to} className={cls}>{conteudo}</a>;
            })}
          </div>
          <div className="mt-4 rounded-3xl p-6 border-2 border-dashed border-gray-200 flex flex-col md:flex-row md:items-center gap-4">
            <Sparkles className="h-7 w-7 text-institucional shrink-0" aria-hidden="true" />
            <div className="flex-1">
              <p className="font-bold text-gray-900">Não encontrou o que procurava?</p>
              <p className="text-sm text-gray-600">Toda informação pública pode ser pedida. A resposta é gratuita e o prazo é de até 20 dias, prorrogáveis por mais 10.</p>
            </div>
            <a href="/Ouvidoria" className="inline-flex items-center justify-center gap-1.5 bg-institucional text-white font-semibold text-sm px-5 py-3 rounded-xl hover:opacity-90 transition">Fazer um pedido <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
          </div>
        </motion.section>

        <p className="flex flex-wrap items-center gap-2 text-xs text-gray-500 border-t border-gray-200 pt-6">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {config.fms_observacao || "Dados do Fundo Municipal de Saúde publicados pela Secretaria Municipal de Saúde. Fonte primária: Portal de Acesso à Informação da Prefeitura de Moiporá."}
          <a href={base} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-institucional hover:underline"><Gavel className="w-3 h-3" />{base.replace(/^https?:\/\//, "")}</a>
        </p>
      </div>
    </>
  );
}

export default function PortalTransparencia({ config = {}, item: slug, tema: temaId, onNavigate }) {
  const item = findItem(slug);
  const tema = !item ? findTema(temaId) : null;
  return (
    <div className="area-transparencia">
      <MenuTemas onNavigate={onNavigate} itemAtivo={item?.slug} temaAtivo={tema?.id} />
      {item && (item.tipo === "dados" || item.tipo === "documentos") ? <PaginaItem item={item} config={config} onNavigate={onNavigate} />
        : tema ? <PaginaTema tema={tema} onNavigate={onNavigate} />
        : <Inicio config={config} onNavigate={onNavigate} />}
    </div>
  );
}
