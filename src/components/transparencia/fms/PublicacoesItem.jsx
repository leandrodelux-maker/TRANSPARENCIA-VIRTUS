import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, ChevronRight, Download, ExternalLink, FileText, Info, Loader2, Paperclip, Search, Star } from "lucide-react";
import { findItem } from "@/lib/transparenciaCatalogo";
import { SITUACOES_PROJETO } from "@/lib/projetos";
import { base44 } from "@/api/base44Client";
import { dataBR } from "@/lib/transparenciaFMS";
import PainelDocumento from "./painel/PainelDocumento";

const lista = (p) => (Array.isArray(p) ? p : p?.items || []);
const anoDe = (d) => d.exercicio || (d.data_publicacao ? Number(d.data_publicacao.slice(0, 4)) : null);

// Publicações de um item do catálogo: as da entidade PublicacaoSaude e as antigas de DocumentoPublico
// (campo `legado` do item), da mais recente para a mais antiga. Cada uma leva `_item` = slug do item.
export async function publicacoesDo(item) {
  const [novas, legado] = await Promise.all([
    base44.entities.PublicacaoSaude.filter({ item: item.slug, publicado: true }, { sort: "-data_publicacao", limit: 500 }).then(lista),
    Promise.all((item.legado || []).map((f) =>
      base44.entities.DocumentoPublico.filter({ ...f, publicado: true }, { sort: "-data_publicacao", limit: 500 }).then(lista).catch(() => []),
    )).then((l) => l.flat().map((d) => ({ ...d, id: `legado-${d.id}` }))),
  ]);
  return [...novas, ...legado].map((d) => ({ ...d, _item: item.slug }))
    .sort((a, b) => String(b.data_publicacao || "").localeCompare(String(a.data_publicacao || "")));
}

export function usePublicacoes(item) {
  return useQuery({ queryKey: ["publicacoes-saude", item.slug], queryFn: () => publicacoesDo(item), staleTime: 5 * 60 * 1000 });
}

const extensao = (d) => (String(d.arquivo_nome || d.arquivo_url || "").match(/\.([a-z0-9]{2,5})(\?|$)/i)?.[1] || "").toUpperCase();

// Cartão de um documento: abre o painel lateral com a pré-visualização.
export function Documento({ d, cor, onAbrir }) {
  const ext = extensao(d);
  const sit = SITUACOES_PROJETO[d.situacao_projeto];
  return (
    <article className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition flex items-stretch overflow-hidden">
      <button type="button" onClick={() => onAbrir(d)} className="flex-1 min-w-0 text-left p-4 flex items-start gap-4">
        <span className="relative w-11 h-12 rounded-lg flex flex-col items-center justify-center shrink-0" style={{ backgroundColor: `${cor}14`, color: cor }}>
          <FileText className="w-5 h-5" aria-hidden="true" />
          {ext && <span className="text-[9px] font-bold leading-none mt-0.5">{ext}</span>}
        </span>
        <span className="flex-1 min-w-0">
          <span className="flex items-start gap-2">
            <span className="font-semibold text-gray-900 group-hover:underline underline-offset-2">{d.titulo}</span>
            {d.destaque && <Star className="w-3.5 h-3.5 mt-1 shrink-0 fill-amber-400 text-amber-500" aria-label="Em vigor" />}
          </span>
          <span className="block text-xs text-gray-500 mt-0.5">
            {[d.numero, d.periodo, d.data_publicacao && `Publicado em ${dataBR(d.data_publicacao)}`].filter(Boolean).join(" · ")}
          </span>
          {d.descricao && <span className="block text-sm text-gray-600 mt-1.5 leading-relaxed line-clamp-2">{d.descricao}</span>}
          {(sit || d.anexos?.length > 0) && (
            <span className="flex flex-wrap gap-1.5 mt-2">
              {sit && <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full ${sit.fundo}`}><span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: sit.cor }} />{sit.rotulo}</span>}
              {d.anexos?.length > 0 && <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600"><Paperclip className="w-3 h-3" aria-hidden="true" />{d.anexos.length} {d.anexos.length === 1 ? "anexo" : "anexos"}</span>}
            </span>
          )}
        </span>
        <ChevronRight className="w-5 h-5 text-gray-300 self-center shrink-0 transition group-hover:translate-x-0.5" aria-hidden="true" />
      </button>
      {(d.arquivo_url || d.link) && (
        <a href={d.arquivo_url || d.link} target="_blank" rel="noopener noreferrer" aria-label={`Baixar ${d.titulo}`}
          className="hidden sm:flex w-14 items-center justify-center border-l border-gray-100 text-gray-400 hover:text-white transition"
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = cor; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = ""; }}>
          {d.arquivo_url ? <Download className="w-4 h-4" aria-hidden="true" /> : <ExternalLink className="w-4 h-4" aria-hidden="true" />}
        </a>
      )}
    </article>
  );
}

// Documento aberto no painel lateral, guardado na URL (?doc=) para poder ser compartilhado.
export function useDocumentoAberto(docs) {
  const [params, setParams] = useSearchParams();
  const id = params.get("doc");
  const aberto = id ? docs.find((d) => String(d.id) === id) || null : null;
  const abrir = (d) => setParams((p) => { const n = new URLSearchParams(p); n.set("doc", d.id); return n; }, { replace: true });
  const fechar = () => setParams((p) => { const n = new URLSearchParams(p); n.delete("doc"); return n; }, { replace: true });
  return { aberto, abrir, fechar };
}

// Aviso fixo do item (campo `aviso` do catálogo), ex.: o município não tem fila própria de regulação.
function AvisoItem({ aviso, cor, onNavigate }) {
  const destino = aviso.destino && findItem(aviso.destino);
  return (
    <section className="rounded-3xl overflow-hidden border border-gray-100 bg-white shadow-sm">
      <div className="relative p-6 md:p-8 text-white" style={{ background: `linear-gradient(135deg, ${cor}, color-mix(in srgb, ${cor} 60%, #0b1f1a))` }}>
        <Info className="absolute -right-6 -bottom-8 w-40 h-40 opacity-10" aria-hidden="true" />
        <p className="relative inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/85 bg-white/15 px-3 py-1 rounded-full"><Info className="w-3.5 h-3.5" aria-hidden="true" />Informação importante</p>
        <h2 className="relative text-2xl md:text-3xl font-bold mt-3">{aviso.titulo}</h2>
        <p className="relative text-white/90 mt-2 max-w-3xl leading-relaxed">{aviso.texto}</p>
        {destino && (
          <div className="relative flex flex-wrap gap-2 mt-5">
            <button type="button" onClick={() => onNavigate("transparencia", { item: destino.slug })} className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-white text-gray-900 text-sm font-semibold hover:bg-amber-100">
              Ver a {destino.label}<ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            {destino.externo && (
              <a href={destino.externo.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-semibold">
                <ExternalLink className="w-4 h-4" aria-hidden="true" />{destino.externo.label}
              </a>
            )}
          </div>
        )}
      </div>
      {aviso.passos?.length > 0 && (
        <ol className="grid md:grid-cols-3 gap-3 p-5 md:p-6">
          {aviso.passos.map(([t, d], i) => (
            <li key={t} className="flex gap-3 rounded-2xl bg-gray-50 p-4">
              <span className="w-8 h-8 rounded-full text-white text-sm font-bold flex items-center justify-center shrink-0" style={{ backgroundColor: cor }}>{i + 1}</span>
              <span><span className="block font-semibold text-gray-900">{t}</span><span className="block text-sm text-gray-600 mt-0.5">{d}</span></span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function PublicacoesItem({ item, linkOficial, onNavigate }) {
  const cor = item.tema.color;
  const { data: docs = [], isLoading } = usePublicacoes(item);
  const { aberto, abrir, fechar } = useDocumentoAberto(docs);
  const [ano, setAno] = useState("");
  const [busca, setBusca] = useState("");

  const anos = useMemo(() => [...new Set(docs.map(anoDe).filter(Boolean))].sort((a, b) => b - a), [docs]);
  const filtrados = docs.filter((d) => (!ano || anoDe(d) === Number(ano)) &&
    (!busca || `${d.titulo} ${d.numero || ""} ${d.descricao || ""} ${(d.anexos || []).map((a) => a.titulo).join(" ")}`.toLowerCase().includes(busca.toLowerCase())));
  const destaques = docs.filter((d) => d.destaque).slice(0, 2);
  const grupos = useMemo(() => {
    const m = new Map();
    filtrados.forEach((d) => { const a = anoDe(d) || "Sem data"; m.set(a, [...(m.get(a) || []), d]); });
    return [...m.entries()];
  }, [filtrados]);

  return (
    <div className="space-y-6">
      {item.aviso && <AvisoItem aviso={item.aviso} cor={cor} onNavigate={onNavigate} />}
      {(item.externo || item.moduloRelacionado) && (
        <div className="grid md:grid-cols-2 gap-3">
          {item.externo && (
            <a href={item.externo.url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 rounded-2xl p-5 text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${cor}, color-mix(in srgb, ${cor} 70%, #0b1f1a))` }}>
              <ExternalLink className="w-8 h-8 shrink-0 opacity-90" aria-hidden="true" />
              <span className="flex-1"><span className="block font-semibold">{item.externo.label}</span><span className="block text-sm text-white/80">Consulta em tempo real no site oficial do órgão responsável.</span></span>
              <ArrowRight className="w-5 h-5 transition group-hover:translate-x-1" aria-hidden="true" />
            </a>
          )}
          {item.moduloRelacionado && (
            <button type="button" onClick={() => onNavigate(item.moduloRelacionado.tab)} className="group text-left flex items-center gap-4 rounded-2xl p-5 bg-white border border-gray-100 shadow-sm hover:shadow-md">
              <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${cor}14`, color: cor }}><ArrowRight className="w-5 h-5" /></span>
              <span className="flex-1"><span className="block font-semibold text-gray-900">{item.moduloRelacionado.label}</span><span className="block text-sm text-gray-500">Dados atualizados automaticamente pela Secretaria.</span></span>
            </button>
          )}
        </div>
      )}

      {destaques.length > 0 && !ano && !busca && (
        <div className="grid md:grid-cols-2 gap-3">
          {destaques.map((d) => (
            <button key={d.id} type="button" onClick={() => abrir(d)} className="relative text-left rounded-2xl border-2 p-5 bg-white hover:shadow-lg transition" style={{ borderColor: `${cor}55` }}>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: cor }}><Star className="w-3.5 h-3.5 fill-current" />Em vigor</span>
              <p className="text-lg font-bold text-gray-900 mt-1">{d.titulo}</p>
              {d.periodo && <p className="text-sm text-gray-500">{d.periodo}</p>}
            </button>
          ))}
        </div>
      )}

      {docs.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <div className="flex flex-wrap gap-2">
            {["", ...anos].map((a) => (
              <button key={a || "todos"} type="button" onClick={() => setAno(a)} aria-pressed={ano === a}
                className={`px-4 h-10 rounded-full text-sm font-medium border transition ${ano === a ? "text-white border-transparent" : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"}`}
                style={ano === a ? { backgroundColor: cor } : undefined}>
                {a || "Todos"}
              </button>
            ))}
          </div>
          <div className="relative sm:ml-auto sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar documento..." aria-label="Buscar documento"
              className="w-full h-10 pl-9 pr-3 rounded-full border border-gray-200 bg-white text-sm focus:outline-none focus:ring-4 focus:ring-gray-200" />
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 animate-spin" style={{ color: cor }} /></div>
      ) : docs.length === 0 && item.aviso ? null : docs.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-10 text-center">
          <p className="font-semibold text-gray-800">Nenhum documento publicado neste item ainda.</p>
          {linkOficial && <a href={linkOficial} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: cor }}><ExternalLink className="w-4 h-4" />Consultar no portal oficial do município</a>}
        </div>
      ) : grupos.length === 0 ? (
        <p className="text-center text-gray-500 py-10">Nenhum documento com esses filtros.</p>
      ) : (
        <div className="space-y-8">
          {grupos.map(([a, itens]) => (
            <section key={a}>
              <h2 className="flex items-center gap-3 text-lg font-bold text-gray-900 mb-3">
                <span className="w-2 h-6 rounded-full" style={{ backgroundColor: cor }} aria-hidden="true" />{a}
                <span className="text-sm font-normal text-gray-500">{itens.length} {itens.length === 1 ? "documento" : "documentos"}</span>
              </h2>
              <div className="grid gap-3">{itens.map((d) => <Documento key={d.id} d={d} cor={cor} onAbrir={abrir} />)}</div>
            </section>
          ))}
        </div>
      )}
      <PainelDocumento doc={aberto} item={item} onFechar={fechar} />
    </div>
  );
}
