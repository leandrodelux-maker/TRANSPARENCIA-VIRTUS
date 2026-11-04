import React, { useState } from "react";
import { CalendarDays, Check, Download, ExternalLink, FileText, Hash, Link2, MessageCircleQuestion, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { dataBR } from "@/lib/transparenciaFMS";

const ehImagem = (url) => /\.(png|jpe?g|gif|webp)(\?|$)/i.test(url || "");
const ehPdf = (url) => /\.pdf(\?|$)/i.test(url || "");
const extensao = (d) => (String(d.arquivo_nome || d.arquivo_url || "").match(/\.([a-z0-9]{2,5})(\?|$)/i)?.[1] || "").toUpperCase();

// Painel lateral de um documento publicado: os dados da publicação, a pré-visualização do arquivo
// e os botões para baixar e compartilhar (?doc=).
export default function PainelDocumento({ doc, item, onFechar }) {
  const cor = item.tema.color;
  const [copiado, setCopiado] = useState(false);
  const copiar = () => navigator.clipboard?.writeText(window.location.href)
    .then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800); }).catch(() => {});
  const url = doc?.arquivo_url;
  const ext = doc ? extensao(doc) : "";

  return (
    <Sheet open={!!doc} onOpenChange={(a) => !a && onFechar()}>
      <SheetContent side="right" className="w-full sm:max-w-2xl lg:max-w-3xl p-0 gap-0 overflow-y-auto bg-gray-50 [&>button:first-child]:hidden">
        {doc && (
          <>
            <div className="relative text-white" style={{ background: `linear-gradient(135deg, ${cor}, color-mix(in srgb, ${cor} 62%, #0b1f1a))` }}>
              <div className="absolute inset-0 opacity-[0.12] pointer-events-none" aria-hidden="true"
                style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }} />
              <FileText className="absolute -right-8 -bottom-10 w-48 h-48 opacity-[0.07] pointer-events-none" aria-hidden="true" />
              <div className="relative p-5 sm:p-7">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80 min-w-0 truncate">{item.label}</span>
                  <span className="flex items-center gap-1.5">
                    <button type="button" onClick={copiar} className="inline-flex items-center gap-1.5 h-8 rounded-full px-3 text-xs font-semibold whitespace-nowrap bg-white/15 hover:bg-white/25 transition">
                      {copiado ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Link2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span className={copiado ? "" : "sr-only sm:not-sr-only"}>{copiado ? "Link copiado" : "Copiar link"}</span>
                    </button>
                    <button type="button" onClick={onFechar} className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition">
                      <X className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Fechar</span>
                    </button>
                  </span>
                </div>
                <SheetTitle className="text-xl sm:text-2xl font-bold leading-snug text-white">{doc.titulo}</SheetTitle>
                <SheetDescription className="sr-only">Detalhes do documento</SheetDescription>
                <div className="flex flex-wrap gap-2 mt-4 text-xs font-semibold">
                  {doc.numero && <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full"><Hash className="w-3.5 h-3.5" aria-hidden="true" />{doc.numero}</span>}
                  {doc.data_publicacao && <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full"><CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />Publicado em {dataBR(doc.data_publicacao)}</span>}
                  {doc.periodo && <span className="bg-white/15 px-3 py-1.5 rounded-full">{doc.periodo}</span>}
                  {doc.exercicio && !doc.periodo && <span className="bg-white/15 px-3 py-1.5 rounded-full">Ano {doc.exercicio}</span>}
                  {doc.destaque && <span className="bg-amber-300 text-gray-900 px-3 py-1.5 rounded-full">Em vigor</span>}
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-7 space-y-5">
              {doc.descricao && (
                <section className="bg-white rounded-2xl border border-gray-100 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-2">Resumo</p>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{doc.descricao}</p>
                </section>
              )}

              {(url || doc.link) && (
                <div className="flex flex-wrap gap-2">
                  {url && (
                    <a href={url} target="_blank" rel="noopener noreferrer" download className="inline-flex items-center gap-2 h-11 px-5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-90" style={{ backgroundColor: cor }}>
                      <Download className="w-4 h-4" aria-hidden="true" />Baixar {ext || "arquivo"}
                    </a>
                  )}
                  {url && (
                    <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50">
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />Abrir em nova aba
                    </a>
                  )}
                  {doc.link && (
                    <a href={doc.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50">
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />Link oficial
                    </a>
                  )}
                </div>
              )}

              {url && (ehImagem(url) ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-2 flex justify-center"><img src={url} alt={doc.titulo} className="max-w-full rounded-xl" /></div>
              ) : ehPdf(url) ? (
                <iframe src={url} title={`Pré-visualização: ${doc.titulo}`} className="w-full h-[70vh] rounded-2xl border border-gray-200 bg-white" />
              ) : (
                <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center">
                  <FileText className="w-10 h-10 mx-auto text-gray-300" aria-hidden="true" />
                  <p className="text-sm text-gray-600 mt-2">Arquivo {ext || ""} sem pré-visualização. Use o botão Baixar.</p>
                </div>
              ))}

              <div className="pt-5 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-gray-500">{doc.arquivo_nome || ""}</span>
                <a href="/Ouvidoria" className="inline-flex items-center gap-1.5 font-semibold" style={{ color: cor }}><MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />Tem dúvida sobre este documento? Pergunte</a>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
