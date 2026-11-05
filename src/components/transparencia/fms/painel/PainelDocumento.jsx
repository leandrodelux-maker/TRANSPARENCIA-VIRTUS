import React, { useEffect, useState } from "react";
import { CalendarDays, Check, CircleDollarSign, Download, ExternalLink, FileText, Flag, Hash, Landmark, Link2, MessageCircleQuestion, Paperclip, UserRound, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { dataBR } from "@/lib/transparenciaFMS";
import { brl } from "@/lib/transparenciaDados";
import { ETAPAS, SITUACOES_PROJETO, arquivosDe, etapasConcluidas, extensaoDe as extensao, porEtapa } from "@/lib/projetos";

const ehImagem = (url) => /\.(png|jpe?g|gif|webp)(\?|$)/i.test(url || "");
const ehPdf = (url) => /\.pdf(\?|$)/i.test(url || "");

// Painel lateral de um documento publicado: os dados da publicação (e do projeto, quando é um),
// a linha do tempo das etapas, todos os arquivos anexados, a pré-visualização e o link (?doc=).
export default function PainelDocumento({ doc, item, onFechar }) {
  const cor = item.tema.color;
  const [copiado, setCopiado] = useState(false);
  const [chave, setChave] = useState(null);
  useEffect(() => { setChave(null); }, [doc?.id]);
  const copiar = () => navigator.clipboard?.writeText(window.location.href)
    .then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800); }).catch(() => {});

  const arquivos = arquivosDe(doc);
  const atual = arquivos.find((a) => a.chave === chave) || arquivos[0] || null;
  const url = atual?.arquivo_url;
  const link = atual?.link;
  const ext = atual ? extensao(atual) : "";
  const situacao = SITUACOES_PROJETO[doc?.situacao_projeto];
  const projeto = !!(item.projeto || situacao);
  const feitas = etapasConcluidas(doc);
  const escolher = (a) => { setChave(a.chave); setTimeout(() => document.getElementById("previa-doc")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); };
  const ficha = doc ? [
    [CircleDollarSign, "Valor do projeto", doc.valor_total != null && doc.valor_total !== "" ? brl(doc.valor_total) : null],
    [Landmark, "Fonte do recurso", doc.fonte_recurso],
    [UserRound, "Responsável", doc.responsavel],
    [CalendarDays, "Vigência", doc.data_inicio || doc.data_fim ? `${doc.data_inicio ? dataBR(doc.data_inicio) : "—"} a ${doc.data_fim ? dataBR(doc.data_fim) : "—"}` : null],
  ].filter(([, , v]) => v) : [];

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
                  {situacao && <span className="bg-white text-gray-900 px-3 py-1.5 rounded-full inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: situacao.cor }} aria-hidden="true" />{situacao.rotulo}</span>}
                  {doc.numero && <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full"><Hash className="w-3.5 h-3.5" aria-hidden="true" />{doc.numero}</span>}
                  {doc.data_publicacao && <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full"><CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />Publicado em {dataBR(doc.data_publicacao)}</span>}
                  {doc.periodo && <span className="bg-white/15 px-3 py-1.5 rounded-full">{doc.periodo}</span>}
                  {doc.exercicio && !doc.periodo && <span className="bg-white/15 px-3 py-1.5 rounded-full">Ano {doc.exercicio}</span>}
                  {arquivos.length > 1 && <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full"><Paperclip className="w-3.5 h-3.5" aria-hidden="true" />{arquivos.length} arquivos</span>}
                  {doc.destaque && <span className="bg-amber-300 text-gray-900 px-3 py-1.5 rounded-full">Em vigor</span>}
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-7 space-y-5">
              {ficha.length > 0 && (
                <div className="grid sm:grid-cols-2 gap-3">
                  {ficha.map(([I, r, v]) => (
                    <div key={r} className="bg-white rounded-2xl border border-gray-100 p-4">
                      <p className="text-[11px] font-semibold text-gray-500 flex items-center gap-1.5"><I className="w-3.5 h-3.5" aria-hidden="true" />{r}</p>
                      <p className="text-base font-bold text-gray-900 mt-1">{v}</p>
                    </div>
                  ))}
                </div>
              )}

              {doc.descricao && (
                <section className="bg-white rounded-2xl border border-gray-100 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-2">{projeto ? "Objetivo e resumo" : "Resumo"}</p>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{doc.descricao}</p>
                </section>
              )}

              {projeto && feitas.size > 0 && (
                <section className="bg-white rounded-2xl border border-gray-100 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-4 flex items-center gap-1.5"><Flag className="w-3.5 h-3.5" aria-hidden="true" />Etapas do projeto</p>
                  <ol className="grid grid-cols-5 gap-1">
                    {ETAPAS.map((e, i) => {
                      const ok = feitas.has(e);
                      return (
                        <li key={e} className="relative flex flex-col items-center text-center">
                          {i > 0 && <span className="absolute top-4 right-1/2 w-full h-0.5" style={{ backgroundColor: ok ? cor : "#E5E7EB" }} aria-hidden="true" />}
                          <span className="relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2"
                            style={ok ? { backgroundColor: cor, borderColor: cor, color: "#fff" } : { backgroundColor: "#fff", borderColor: "#E5E7EB", color: "#9CA3AF" }}>
                            {ok ? <Check className="w-4 h-4" aria-hidden="true" /> : i + 1}
                          </span>
                          <span className={`text-[11px] mt-1.5 leading-tight ${ok ? "font-bold text-gray-900" : "text-gray-400"}`}>{e}</span>
                          <span className="sr-only">{ok ? ": com documentos" : ": sem documentos"}</span>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              )}

              {arquivos.length > 1 && (
                <section className="bg-white rounded-2xl border border-gray-100 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 mb-3 flex items-center gap-1.5"><Paperclip className="w-3.5 h-3.5" aria-hidden="true" />Todos os arquivos ({arquivos.length})</p>
                  <div className="space-y-4">
                    {porEtapa(arquivos).map(([etapa, lista]) => (
                      <div key={etapa}>
                        <p className="text-xs font-bold mb-1.5" style={{ color: cor }}>{etapa} <span className="font-normal text-gray-400">· {lista.length}</span></p>
                        <ul className="space-y-1.5">
                          {lista.map((a) => {
                            const ativo = atual?.chave === a.chave;
                            return (
                              <li key={a.chave} className={`flex items-center rounded-xl border transition ${ativo ? "bg-gray-50" : "border-gray-100 hover:bg-gray-50"}`} style={ativo ? { borderColor: cor } : undefined}>
                                <button type="button" onClick={() => escolher(a)} aria-pressed={ativo} className="flex-1 min-w-0 flex items-center gap-3 p-2.5 text-left">
                                  <span className="w-9 h-10 rounded-lg flex flex-col items-center justify-center shrink-0 text-[9px] font-bold" style={{ backgroundColor: `${cor}14`, color: cor }}>
                                    {a.arquivo_url ? <><FileText className="w-4 h-4" aria-hidden="true" />{extensao(a)}</> : <ExternalLink className="w-4 h-4" aria-hidden="true" />}
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-gray-900 truncate">{a.principal ? doc.titulo : a.titulo}</span>
                                    <span className="block text-xs text-gray-500">{[a.data && dataBR(a.data), ativo && "visualizando agora"].filter(Boolean).join(" · ") || "Toque para ver"}</span>
                                  </span>
                                </button>
                                <a href={a.arquivo_url || a.link} target="_blank" rel="noopener noreferrer" className="p-3 text-gray-400 hover:text-gray-800" aria-label={`Baixar ${a.principal ? doc.titulo : a.titulo}`}>
                                  {a.arquivo_url ? <Download className="w-4 h-4" aria-hidden="true" /> : <ExternalLink className="w-4 h-4" aria-hidden="true" />}
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {arquivos.length > 1 && atual && <p id="previa-doc" className="text-sm font-bold text-gray-900 -mb-2 scroll-mt-4">{atual.principal ? doc.titulo : atual.titulo}</p>}

              {(url || link) && (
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
                  {link && (
                    <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50">
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />{url ? "Link oficial" : "Abrir link"}
                    </a>
                  )}
                </div>
              )}

              {url && (ehImagem(url) ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-2 flex justify-center"><img src={url} alt={atual.titulo || doc.titulo} className="max-w-full rounded-xl" /></div>
              ) : ehPdf(url) ? (
                <iframe key={url} src={url} title={`Pré-visualização: ${atual.principal ? doc.titulo : atual.titulo}`} className="w-full h-[70vh] rounded-2xl border border-gray-200 bg-white" />
              ) : (
                <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center">
                  <FileText className="w-10 h-10 mx-auto text-gray-300" aria-hidden="true" />
                  <p className="text-sm text-gray-600 mt-2">Arquivo {ext || ""} sem pré-visualização. Use o botão Baixar.</p>
                </div>
              ))}

              <div className="pt-5 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-gray-500">{atual?.arquivo_nome || ""}</span>
                <a href="/Ouvidoria" className="inline-flex items-center gap-1.5 font-semibold" style={{ color: cor }}><MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />Tem dúvida sobre este documento? Pergunte</a>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
