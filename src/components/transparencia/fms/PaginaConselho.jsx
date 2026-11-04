import React, { useMemo, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight, BadgeCheck, CalendarClock, CalendarDays, Clock, FileText, Instagram, Landmark, Mail, MapPin, MessageCircle,
  Phone, Scale, UserRound, Users, Vote,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { PORTAL_PADRAO, portalUrl } from "@/lib/transparenciaCatalogo";
import { SEGMENTOS } from "@/lib/documentos";
import { dataBR, diasAte } from "@/lib/transparenciaFMS";
import Cabecalho from "./Cabecalho";
import { Documento, publicacoesDo, useDocumentoAberto } from "./PublicacoesItem";
import PainelDocumento from "./painel/PainelDocumento";
import { iniciais } from "./painel/blocos";
import { TituloSecao } from "./comum";

const lista = (p) => (Array.isArray(p) ? p : p?.items || []);
const fadeUp = { initial: { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.35 } };

// Paridade exigida pela Lei 8.142/1990 e pela Resolução CNS 453/2012 (titulares).
const PARIDADE = [
  { id: "usuarios", meta: 50, cor: "#0E8A6A" },
  { id: "trabalhadores", meta: 25, cor: "#1C93CF" },
  { id: "gestores", meta: 12.5, cor: "#6D4BC3", junto: "gestores-prestadores" },
  { id: "prestadores", meta: 12.5, cor: "#C2410C", junto: "gestores-prestadores" },
];

function Contatos({ info }) {
  const contatos = [
    [MapPin, info?.endereco], [Phone, info?.telefone], [MessageCircle, info?.whatsapp && `WhatsApp ${info.whatsapp}`, info?.whatsapp && `https://wa.me/55${String(info.whatsapp).replace(/\D/g, "")}`],
    [Mail, info?.email, info?.email && `mailto:${info.email}`], [Instagram, info?.instagram, info?.instagram && `https://instagram.com/${String(info.instagram).replace(/^@/, "")}`],
    [Clock, info?.horario_atendimento], [CalendarDays, info?.reunioes],
  ].filter(([, v]) => v);
  return (
    <div className="bg-white/10 backdrop-blur rounded-2xl p-5 border border-white/15">
      <p className="font-semibold flex items-center gap-2"><MessageCircle className="w-4 h-4 text-amber-300" aria-hidden="true" />Fale com o Conselho</p>
      <div className="mt-3 space-y-2.5">
        {contatos.length ? contatos.map(([I, v, href], i) => {
          const conteudo = <><I className="w-4 h-4 mt-0.5 shrink-0 text-amber-300" aria-hidden="true" /><span className="min-w-0 break-words">{v}</span></>;
          return href
            ? <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 text-sm text-white/90 hover:text-white hover:underline underline-offset-2">{conteudo}</a>
            : <p key={i} className="flex items-start gap-2 text-sm text-white/90">{conteudo}</p>;
        }) : <p className="text-sm text-white/70">Os contatos do Conselho ainda não foram informados. Fale pela Ouvidoria da Saúde.</p>}
      </div>
      <a href="/Ouvidoria" className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold bg-white text-gray-900 rounded-full px-3.5 py-2 hover:bg-amber-100 transition">
        Enviar uma manifestação <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}

function ProximaReuniao({ info, cor }) {
  const quando = info?.proxima_reuniao;
  const dias = quando ? diasAte(quando) : null;
  if (!quando || dias < 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-gray-200 p-6 flex items-center gap-4">
        <CalendarClock className="w-9 h-9 text-gray-300 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold text-gray-900">Próxima reunião</p>
          <p className="text-sm text-gray-500">{info?.reunioes ? `Reuniões ordinárias: ${info.reunioes}.` : "A data da próxima reunião será divulgada aqui."} As reuniões são abertas à população.</p>
        </div>
      </div>
    );
  }
  const d = new Date(quando);
  const hora = quando.length > 10 ? d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : null;
  return (
    <div className="rounded-3xl overflow-hidden bg-white border border-gray-100 shadow-sm grid sm:grid-cols-[180px_1fr]">
      <div className="text-white p-6 flex flex-col items-center justify-center text-center" style={{ background: `linear-gradient(160deg, ${cor}, color-mix(in srgb, ${cor} 60%, #0b1f1a))` }}>
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-white/80">{d.toLocaleDateString("pt-BR", { weekday: "long" })}</span>
        <span className="text-5xl font-bold leading-none mt-1">{String(d.getDate()).padStart(2, "0")}</span>
        <span className="text-sm font-semibold uppercase">{d.toLocaleDateString("pt-BR", { month: "long" })}</span>
        <span className="mt-3 text-[11px] font-bold bg-white/20 rounded-full px-3 py-1">{dias === 0 ? "É hoje!" : dias === 1 ? "Amanhã" : `Faltam ${dias} dias`}</span>
      </div>
      <div className="p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: cor }}>Próxima reunião do Conselho</p>
        <p className="text-lg font-bold text-gray-900 mt-1">{dataBR(quando.slice(0, 10))}{hora && ` às ${hora}`}</p>
        {info.proxima_reuniao_local && <p className="text-sm text-gray-600 mt-1 flex items-center gap-1.5"><MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />{info.proxima_reuniao_local}</p>}
        {info.proxima_reuniao_pauta && (
          <div className="mt-3 rounded-xl bg-gray-50 p-3">
            <p className="text-xs font-semibold text-gray-500 mb-1">Pauta</p>
            <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">{info.proxima_reuniao_pauta}</p>
          </div>
        )}
        <p className="text-xs text-gray-500 mt-3">A reunião é pública: qualquer cidadão pode assistir.</p>
      </div>
    </div>
  );
}

function Paridade({ membros }) {
  const titulares = membros.filter((m) => m.tipo !== "suplente");
  const total = titulares.length;
  if (!total) return null;
  const pct = (id) => (titulares.filter((m) => m.segmento === id).length / total) * 100;
  const usuarios = pct("usuarios");
  const ok = Math.abs(usuarios - 50) < 0.01 && Math.abs(pct("trabalhadores") - 25) < 0.01;
  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-gray-900 flex items-center gap-2"><Scale className="w-4 h-4 text-gray-500" aria-hidden="true" />Paridade do Conselho</p>
          <p className="text-sm text-gray-500 mt-0.5">Metade das vagas é dos usuários do SUS; a outra metade se divide entre trabalhadores, gestores e prestadores.</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
          <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />{ok ? "Paridade respeitada" : "Composição em ajuste"}
        </span>
      </div>
      <div className="mt-5 flex h-4 rounded-full overflow-hidden bg-gray-100" role="img" aria-label="Distribuição dos conselheiros titulares por segmento">
        {PARIDADE.map((p) => <span key={p.id} style={{ width: `${pct(p.id)}%`, backgroundColor: p.cor }} />)}
      </div>
      <div className="relative h-4 mt-1 text-[10px] text-gray-400" aria-hidden="true">
        <span className="absolute left-1/2 -translate-x-1/2">▲ 50%</span><span className="absolute left-3/4 -translate-x-1/2">▲ 75%</span>
      </div>
      <dl className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {PARIDADE.map((p) => {
          const n = titulares.filter((m) => m.segmento === p.id).length;
          return (
            <div key={p.id} className="rounded-2xl bg-gray-50 p-3">
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-gray-600"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.cor }} aria-hidden="true" />{SEGMENTOS[p.id].label}</dt>
              <dd className="mt-1 text-xl font-bold text-gray-900 tabular-nums">{n}<span className="text-sm font-medium text-gray-500"> · {Math.round(pct(p.id))}%</span></dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

function Composicao({ membros, cor }) {
  const [seg, setSeg] = useState("todos");
  const mesa = membros.filter((m) => m.cargo_mesa);
  const filtrados = membros.filter((m) => seg === "todos" || m.segmento === seg);
  if (!membros.length) {
    return <div className="bg-white rounded-3xl border-2 border-dashed border-gray-200 p-10 text-center text-gray-500"><Users className="w-10 h-10 mx-auto text-gray-300 mb-2" aria-hidden="true" />A composição do Conselho ainda não foi cadastrada.</div>;
  }
  return (
    <div className="space-y-6">
      {mesa.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {mesa.map((m) => (
            <div key={m.id} className="relative overflow-hidden rounded-3xl text-white p-5" style={{ background: `linear-gradient(140deg, ${cor}, color-mix(in srgb, ${cor} 55%, #0b1f1a))` }}>
              <Landmark className="absolute -right-4 -bottom-4 w-20 h-20 opacity-10" aria-hidden="true" />
              {m.foto_url
                ? <img src={m.foto_url} alt="" className="w-14 h-14 rounded-2xl object-cover ring-2 ring-white/40" />
                : <span className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-lg font-bold">{iniciais(m.nome)}</span>}
              <p className="text-[11px] uppercase tracking-[0.14em] text-white/75 font-bold mt-4">{m.cargo_mesa}</p>
              <p className="font-bold text-lg leading-snug">{m.nome}</p>
              <p className="text-xs text-white/80 mt-0.5">{m.entidade || SEGMENTOS[m.segmento]?.label}</p>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por segmento">
        {[["todos", "Todos"], ...Object.entries(SEGMENTOS).map(([k, s]) => [k, s.label])].map(([k, l]) => {
          const n = k === "todos" ? membros.length : membros.filter((m) => m.segmento === k).length;
          if (!n) return null;
          return (
            <button key={k} type="button" onClick={() => setSeg(k)} aria-pressed={seg === k}
              className={`inline-flex items-center gap-2 px-4 h-10 rounded-full text-sm font-medium border transition ${seg === k ? "text-white border-transparent" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"}`}
              style={seg === k ? { backgroundColor: cor } : undefined}>
              {l}<span className={`text-[11px] font-bold rounded-full px-1.5 ${seg === k ? "bg-white/25" : "bg-gray-100 text-gray-500"}`}>{n}</span>
            </button>
          );
        })}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtrados.map((m) => {
          const s = PARIDADE.find((p) => p.id === m.segmento);
          return (
            <div key={m.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
              {m.foto_url
                ? <img src={m.foto_url} alt="" className="w-12 h-12 rounded-full object-cover" />
                : <span className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0" style={{ backgroundColor: s?.cor || "#64748b" }}>{iniciais(m.nome) || <UserRound className="w-5 h-5" />}</span>}
              <div className="min-w-0">
                <p className="font-semibold text-sm text-gray-900 truncate">{m.nome}</p>
                <p className="text-xs text-gray-500 truncate">{m.entidade || SEGMENTOS[m.segmento]?.label}</p>
                <p className="mt-1 flex flex-wrap gap-1">
                  <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${m.tipo === "suplente" ? "bg-gray-100 text-gray-600" : "text-white"}`} style={m.tipo === "suplente" ? undefined : { backgroundColor: s?.cor }}>{m.tipo || "titular"}</span>
                  {m.mandato && <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">Mandato {m.mandato}</span>}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PaginaConselho({ tema, config, onNavigate }) {
  const cor = tema.color;
  const itensDoc = tema.items.filter((i) => i.tipo === "documentos").map((i) => ({ ...i, tema }));
  const pagina = tema.items.find((i) => i.tipo === "pagina");
  const linkOficial = portalUrl(pagina, config.fms_portal_url || PORTAL_PADRAO);
  const [aba, setAba] = useState("recentes");

  const { data: info = {} } = useQuery({ queryKey: ["conselho-info"], queryFn: async () => lista(await base44.entities.ConselhoSaudeInfo.list())[0] || {} });
  const { data: membros = [] } = useQuery({
    queryKey: ["conselho-membros"],
    queryFn: async () => lista(await base44.entities.ConselheiroSaude.filter({ ativo: true }, { sort: "ordem", limit: 200 })),
  });
  const consultas = useQueries({ queries: itensDoc.map((i) => ({ queryKey: ["publicacoes-saude", i.slug], queryFn: () => publicacoesDo(i), staleTime: 5 * 60 * 1000 })) });
  const porItem = Object.fromEntries(itensDoc.map((i, n) => [i.slug, consultas[n].data || []]));
  const todos = useMemo(() => Object.values(porItem).flat().sort((a, b) => String(b.data_publicacao || "").localeCompare(String(a.data_publicacao || ""))), [consultas.map((c) => c.dataUpdatedAt).join()]);  
  const carregando = consultas.some((c) => c.isLoading);
  const { aberto, abrir, fechar } = useDocumentoAberto(todos);
  const itemDoAberto = aberto ? itensDoc.find((i) => i.slug === aberto._item) || itensDoc[0] : itensDoc[0];

  const ultimaAta = (porItem["atas-conselho"] || [])[0];
  const titulares = membros.filter((m) => m.tipo !== "suplente").length;
  const docsAba = aba === "recentes" ? todos.slice(0, 8) : porItem[aba] || [];
  const itemAba = itensDoc.find((i) => i.slug === aba);

  const kpis = [
    { icon: Users, rotulo: "Conselheiros", valor: membros.length, sub: `${titulares} titulares · ${membros.length - titulares} suplentes` },
    { icon: FileText, rotulo: "Documentos publicados", valor: todos.length, sub: `${(porItem["atas-conselho"] || []).length} atas · ${(porItem["resolucoes-conselho"] || []).length} resoluções` },
    { icon: CalendarDays, rotulo: "Última ata", valor: ultimaAta?.data_publicacao ? dataBR(ultimaAta.data_publicacao) : "—", sub: ultimaAta?.titulo || "Nenhuma ata publicada" },
    { icon: Vote, rotulo: "Resoluções no ano", valor: (porItem["resolucoes-conselho"] || []).filter((d) => String(d.data_publicacao || d.exercicio || "").startsWith(String(new Date().getFullYear()))).length, sub: `em ${new Date().getFullYear()}` },
  ];

  return (
    <>
      <Cabecalho cor={cor} Icone={tema.icon} onNavigate={onNavigate}
        trilha={[{ label: "Início", onClick: () => onNavigate("dashboard") }, { label: "Transparência", onClick: () => onNavigate("transparencia") }, { label: tema.label }]}
        eyebrow={<><Landmark className="h-3.5 w-3.5" aria-hidden="true" />Controle social do SUS</>}
        titulo="Conselho Municipal de Saúde"
        desc={info.sobre || "Órgão colegiado, deliberativo e permanente que fiscaliza e acompanha a política de saúde do município, com participação de usuários, trabalhadores, gestores e prestadores."}
        lei={info.lei_criacao || "Lei 8.142/1990 · Resolução CNS 453/2012"} linkOficial={linkOficial}
        lado={<Contatos info={info} />} />

      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10 space-y-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {kpis.map((k) => (
            <div key={k.rotulo} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-500"><k.icon className="w-3.5 h-3.5" style={{ color: cor }} aria-hidden="true" />{k.rotulo}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">{k.valor}</p>
              <p className="text-xs text-gray-500 truncate">{k.sub}</p>
            </div>
          ))}
        </div>

        <motion.section {...fadeUp} className="grid lg:grid-cols-[1.2fr_1fr] gap-4 items-start">
          <ProximaReuniao info={info} cor={cor} />
          <Paridade membros={membros} />
        </motion.section>

        <motion.section {...fadeUp}>
          <TituloSecao eyebrow="Quem representa você" titulo="Composição do Conselho" desc="Conselheiros titulares e suplentes, por segmento representado." />
          <Composicao membros={membros} cor={cor} />
        </motion.section>

        <motion.section {...fadeUp}>
          <TituloSecao eyebrow="Deliberações" titulo="Documentos do Conselho" desc="Atas, resoluções, pareceres e relatórios. Toque em um documento para ver os detalhes e a pré-visualização." />
          <div role="tablist" aria-label="Tipos de documento" className="flex gap-1 overflow-x-auto -mx-1 px-1 mb-5 border-b border-gray-200">
            {[{ slug: "recentes", curto: "Mais recentes", n: todos.length }, ...itensDoc.map((i) => ({ ...i, n: (porItem[i.slug] || []).length }))].map((t) => {
              const sel = aba === t.slug;
              return (
                <button key={t.slug} type="button" role="tab" aria-selected={sel} onClick={() => setAba(t.slug)}
                  className={`relative shrink-0 inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-semibold transition ${sel ? "text-gray-900" : "text-gray-500 hover:text-gray-900"}`}>
                  {t.curto || t.label}
                  <span className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center ${sel ? "text-white" : "bg-gray-100 text-gray-500"}`} style={sel ? { backgroundColor: cor } : undefined}>{t.n}</span>
                  {sel && <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-full" style={{ backgroundColor: cor }} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          {carregando && !todos.length ? (
            <div className="grid gap-3">{[0, 1, 2].map((i) => <div key={i} className="h-20 rounded-2xl bg-white border border-gray-100 animate-pulse" />)}</div>
          ) : docsAba.length === 0 ? (
            <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-10 text-center">
              <FileText className="w-10 h-10 mx-auto text-gray-300" aria-hidden="true" />
              <p className="font-semibold text-gray-800 mt-2">Nenhum documento publicado {itemAba ? `em "${itemAba.curto || itemAba.label}"` : "ainda"}.</p>
            </div>
          ) : aba === "recentes" ? (
            <ol className="relative border-l-2 ml-3 space-y-4" style={{ borderColor: `${cor}33` }}>
              {docsAba.map((d) => {
                const it = itensDoc.find((i) => i.slug === d._item);
                return (
                  <li key={d.id} className="pl-6 relative">
                    <span className="absolute -left-[9px] top-5 w-4 h-4 rounded-full border-4 border-gray-50" style={{ backgroundColor: cor }} aria-hidden="true" />
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] mb-1" style={{ color: cor }}>{it?.curto || it?.label}{d.data_publicacao && ` · ${dataBR(d.data_publicacao)}`}</p>
                    <Documento d={d} cor={cor} onAbrir={abrir} />
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="grid gap-3">
              {docsAba.map((d) => <Documento key={d.id} d={d} cor={cor} onAbrir={abrir} />)}
              <button type="button" onClick={() => { onNavigate("transparencia", { item: aba }); window.scrollTo({ top: 0 }); }}
                className="justify-self-start mt-1 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: cor }}>
                Abrir a página de {itemAba?.curto || itemAba?.label} com filtros por ano <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </motion.section>

        <motion.section {...fadeUp} className="rounded-3xl p-6 md:p-8 text-white grid md:grid-cols-[1fr_auto] gap-5 items-center" style={{ background: `linear-gradient(120deg, ${cor}, color-mix(in srgb, ${cor} 55%, #0b1f1a))` }}>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">Participe</p>
            <p className="text-2xl font-bold mt-1">A saúde do município também é decidida por você</p>
            <p className="text-sm text-white/85 mt-2 max-w-2xl">As reuniões do Conselho são públicas. Leve suas demandas, acompanhe as deliberações e cobre os resultados. Também é possível falar com o Conselho pela Ouvidoria.</p>
          </div>
          <a href="/Ouvidoria" className="inline-flex items-center justify-center gap-2 bg-white text-gray-900 font-semibold text-sm px-5 py-3 rounded-xl hover:bg-amber-100 transition">Falar com a Ouvidoria <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
        </motion.section>
      </div>
      <PainelDocumento doc={aberto} item={itemDoAberto} onFechar={fechar} />
    </>
  );
}
