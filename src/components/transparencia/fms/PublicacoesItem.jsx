import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Download, ExternalLink, FileText, Loader2, Search, Star } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { dataBR } from "@/lib/transparenciaFMS";
import VisualizarDocumento from "../VisualizarDocumento";

const lista = (p) => (Array.isArray(p) ? p : p?.items || []);
const anoDe = (d) => d.exercicio || (d.data_publicacao ? Number(d.data_publicacao.slice(0, 4)) : null);

export function usePublicacoes(item) {
  return useQuery({
    queryKey: ["publicacoes-saude", item.slug],
    queryFn: async () => {
      const [novas, legado] = await Promise.all([
        base44.entities.PublicacaoSaude.filter({ item: item.slug, publicado: true }, { sort: "-data_publicacao", limit: 500 }).then(lista),
        // Documentos que já estavam cadastrados em "Documentos e Publicações > Conselho de Saúde".
        item.legado
          ? base44.entities.DocumentoPublico.filter({ categoria: "conselho", subcategoria: item.legado, publicado: true }, { sort: "-data_publicacao", limit: 500 }).then(lista).catch(() => [])
          : Promise.resolve([]),
      ]);
      return [...novas, ...legado].sort((a, b) => String(b.data_publicacao || "").localeCompare(String(a.data_publicacao || "")));
    },
    staleTime: 5 * 60 * 1000,
  });
}

function Documento({ d, cor }) {
  return (
    <article className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row sm:items-start gap-4 hover:shadow-md transition">
      <span className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${cor}14`, color: cor }}>
        <FileText className="w-5 h-5" aria-hidden="true" />
      </span>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900">{d.titulo}</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          {[d.numero, d.periodo, d.data_publicacao && `Publicado em ${dataBR(d.data_publicacao)}`].filter(Boolean).join(" · ")}
        </p>
        {d.descricao && <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{d.descricao}</p>}
      </div>
      <div className="flex gap-2 shrink-0">
        {d.arquivo_url && <VisualizarDocumento doc={d} />}
        {d.arquivo_url && (
          <a href={d.arquivo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg text-white text-sm font-medium" style={{ backgroundColor: cor }}>
            <Download className="w-4 h-4" aria-hidden="true" /><span className="hidden sm:inline">Baixar</span>
          </a>
        )}
        {!d.arquivo_url && d.link && (
          <a href={d.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg border text-sm font-medium text-gray-700 hover:bg-gray-50">
            <ExternalLink className="w-4 h-4" aria-hidden="true" />Abrir
          </a>
        )}
      </div>
    </article>
  );
}

export default function PublicacoesItem({ item, linkOficial, onNavigate }) {
  const cor = item.tema.color;
  const { data: docs = [], isLoading } = usePublicacoes(item);
  const [ano, setAno] = useState("");
  const [busca, setBusca] = useState("");

  const anos = useMemo(() => [...new Set(docs.map(anoDe).filter(Boolean))].sort((a, b) => b - a), [docs]);
  const filtrados = docs.filter((d) => (!ano || anoDe(d) === Number(ano)) &&
    (!busca || `${d.titulo} ${d.numero || ""} ${d.descricao || ""}`.toLowerCase().includes(busca.toLowerCase())));
  const destaques = docs.filter((d) => d.destaque).slice(0, 2);
  const grupos = useMemo(() => {
    const m = new Map();
    filtrados.forEach((d) => { const a = anoDe(d) || "Sem data"; m.set(a, [...(m.get(a) || []), d]); });
    return [...m.entries()];
  }, [filtrados]);

  return (
    <div className="space-y-6">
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
            <a key={d.id} href={d.arquivo_url || d.link || "#"} target="_blank" rel="noopener noreferrer" className="relative rounded-2xl border-2 p-5 bg-white hover:shadow-lg transition" style={{ borderColor: `${cor}55` }}>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: cor }}><Star className="w-3.5 h-3.5 fill-current" />Em vigor</span>
              <p className="text-lg font-bold text-gray-900 mt-1">{d.titulo}</p>
              {d.periodo && <p className="text-sm text-gray-500">{d.periodo}</p>}
            </a>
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
      ) : docs.length === 0 ? (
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
              <div className="grid gap-3">{itens.map((d) => <Documento key={d.id} d={d} cor={cor} />)}</div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
