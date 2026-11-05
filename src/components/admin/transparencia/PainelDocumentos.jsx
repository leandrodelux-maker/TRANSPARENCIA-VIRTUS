import React, { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/admin/ui/Gaveta";
import { toast } from "@/components/ui/use-toast";
import { CheckCircle2, CloudUpload, ExternalLink, Eye, EyeOff, FileText, Loader2, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import PublicacaoForm from "./PublicacaoForm";
import { dataBR } from "@/lib/transparenciaFMS";
import { SITUACOES_PROJETO } from "@/lib/projetos";

const semMeta = ({ id, created_date, updated_date, created_by_id, created_by, _item, ...resto }) => resto;
const listaDe = (p) => (Array.isArray(p) ? p : p?.items || []);
const avisar = (title, description, variant) => toast({ title, description, variant });
const hoje = () => new Date().toISOString().slice(0, 10);

// Título e ano sugeridos a partir do nome do arquivo: "Ata_012-2026 reunião ordinária.pdf"
// vira "Ata 012-2026 reunião ordinária", ano 2026.
export function sugerirDoArquivo(nome) {
  const base = nome.replace(/\.[^.]+$/, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
  const ano = base.match(/(?:^|\D)(20\d{2})(?:\D|$)/)?.[1];
  const numero = base.match(/(?:n[º°o.]?\s*)?(\d{1,4}\s*[/-]\s*20\d{2})/i)?.[1]?.replace(/\s+/g, "");
  return { titulo: base.charAt(0).toUpperCase() + base.slice(1), exercicio: ano ? Number(ano) : new Date().getFullYear(), numero: numero || undefined };
}

// Publicações de um item do catálogo (entidade PublicacaoSaude): lista, cadastro, edição e envio em lote.
export default function PainelDocumentos({ item, compacto = false }) {
  const qc = useQueryClient();
  const cor = item.tema?.color || "#0b4f5f";
  const [editando, setEditando] = useState(null);
  const [busca, setBusca] = useState("");
  const [arrastando, setArrastando] = useState(false);
  const [envio, setEnvio] = useState(null);
  const entrada = useRef(null);
  const chave = ["publicacoes-admin", item.slug];
  const { data: docs = [], isLoading } = useQuery({
    queryKey: chave,
    queryFn: async () => listaDe(await base44.entities.PublicacaoSaude.filter({ item: item.slug }, { sort: "-data_publicacao", limit: 500 })),
  });
  const recarregar = () => { qc.invalidateQueries({ queryKey: chave }); qc.invalidateQueries({ queryKey: ["publicacoes-saude", item.slug] }); qc.invalidateQueries({ queryKey: ["publicacoes-resumo"] }); };

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return t ? docs.filter((d) => `${d.titulo} ${d.numero || ""} ${d.descricao || ""}`.toLowerCase().includes(t)) : docs;
  }, [docs, busca]);

  const salvar = async (f) => {
    try {
      editando?.id ? await base44.entities.PublicacaoSaude.update(editando.id, semMeta(f)) : await base44.entities.PublicacaoSaude.create(semMeta(f));
      avisar("Documento salvo", f.publicado === false ? "Guardado como rascunho." : "Já está no portal."); setEditando(null); recarregar();
    } catch (e) { avisar("Não foi possível salvar", e?.message, "destructive"); }
  };
  const excluir = async (d) => { if (confirm(`Excluir "${d.titulo}"?`)) { await base44.entities.PublicacaoSaude.delete(d.id); recarregar(); } };
  const alternar = async (d, campo) => { await base44.entities.PublicacaoSaude.update(d.id, { [campo]: !d[campo] }); recarregar(); };

  // Vários arquivos de uma vez: cada um vira uma publicação, com título e ano tirados do nome.
  const enviarVarios = async (arquivos) => {
    const lista = [...arquivos];
    if (!lista.length) return;
    setEnvio({ feito: 0, total: lista.length, falhas: 0 });
    let falhas = 0;
    for (let i = 0; i < lista.length; i++) {
      const file = lista[i];
      try {
        const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
        await base44.entities.PublicacaoSaude.create({ item: item.slug, ...sugerirDoArquivo(file.name), arquivo_url: file_url, arquivo_nome: file.name, data_publicacao: hoje(), publicado: true });
      } catch { falhas++; }
      setEnvio({ feito: i + 1, total: lista.length, falhas });
    }
    recarregar();
    avisar(falhas ? "Envio concluído com falhas" : "Documentos publicados", `${lista.length - falhas} de ${lista.length} publicados. Revise os títulos se precisar.`, falhas ? "destructive" : undefined);
    setTimeout(() => setEnvio(null), 2500);
  };

  const soltar = (e) => { e.preventDefault(); setArrastando(false); enviarVarios(e.dataTransfer.files); };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setArrastando(true); }} onDragLeave={() => setArrastando(false)} onDrop={soltar}
        className={`relative rounded-2xl border-2 border-dashed transition p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${arrastando ? "scale-[1.01]" : ""}`}
        style={{ borderColor: arrastando ? cor : "#e5e7eb", backgroundColor: arrastando ? `${cor}0d` : "#fafafa" }}>
        <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: cor }}>
          {envio ? (envio.feito === envio.total ? <CheckCircle2 className="w-6 h-6" /> : <Loader2 className="w-6 h-6 animate-spin" />) : <CloudUpload className="w-6 h-6" />}
        </span>
        <div className="flex-1 min-w-0">
          {envio ? (
            <>
              <p className="font-semibold text-gray-900">Enviando {envio.feito} de {envio.total}{envio.falhas ? ` · ${envio.falhas} com erro` : ""}</p>
              <div className="mt-2 h-2 rounded-full bg-gray-200 overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${(envio.feito / envio.total) * 100}%`, backgroundColor: cor }} /></div>
            </>
          ) : (
            <>
              <p className="font-semibold text-gray-900">Arraste os arquivos aqui para publicar de uma vez</p>
              <p className="text-xs text-gray-500 mt-0.5">PDF, planilhas ou imagens. Cada arquivo vira um documento em "{item.label}", com título e ano tirados do nome do arquivo.</p>
            </>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          <Button type="button" variant="outline" disabled={!!envio} onClick={() => entrada.current?.click()}><CloudUpload className="w-4 h-4" />Escolher arquivos</Button>
          <Button type="button" disabled={!!envio} onClick={() => setEditando({})}><Plus className="w-4 h-4" />Novo</Button>
        </div>
        <input ref={entrada} type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.odt,.ods,image/*" className="hidden" onChange={(e) => { enviarVarios(e.target.files); e.target.value = ""; }} />
      </div>

      {item.legado?.length > 0 && !compacto && (
        <p className="text-xs text-gray-600 bg-amber-50 border border-amber-100 rounded-lg p-3">
          Os documentos antigos cadastrados em <strong>Documentos antigos</strong> nesta mesma categoria também aparecem automaticamente na página do portal.
        </p>
      )}
      {item.externo && (
        <p className="text-xs text-gray-600 bg-sky-50 border border-sky-100 rounded-lg p-3 flex items-center gap-2">
          <ExternalLink className="w-4 h-4 shrink-0" />O portal mostra em destaque o link para <a href={item.externo.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{item.externo.label}</a>. Publique aqui documentos complementares, se houver.
        </p>
      )}

      {docs.length > 5 && (
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`Buscar em ${docs.length} documentos...`} aria-label="Buscar documento"
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-4 focus:ring-gray-100" />
        </div>
      )}

      {isLoading ? <div className="p-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin" style={{ color: cor }} /></div>
        : docs.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500"><FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />Nenhum documento publicado em "{item.label}".</div>
        ) : (
          <ul className="grid gap-2">
            {filtrados.map((d) => (
              <li key={d.id} className={`group flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3 hover:shadow-sm transition ${d.publicado === false ? "opacity-60" : ""}`}>
                <span className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${cor}14`, color: cor }}><FileText className="w-5 h-5" /></span>
                <button type="button" onClick={() => setEditando(d)} className="flex-1 min-w-0 text-left">
                  <span className="flex items-center gap-1.5">
                    <span className="font-medium text-gray-900 truncate">{d.titulo}</span>
                    {d.destaque && <Star className="w-3.5 h-3.5 shrink-0 text-amber-500 fill-amber-400" aria-label="Em destaque" />}
                  </span>
                  <span className="block text-xs text-gray-500 truncate">{[d.numero, d.periodo, d.exercicio, d.data_publicacao && `publicado em ${dataBR(d.data_publicacao)}`, d.anexos?.length && `${d.anexos.length} ${d.anexos.length === 1 ? "anexo" : "anexos"}`, SITUACOES_PROJETO[d.situacao_projeto]?.rotulo].filter(Boolean).join(" · ")}</span>
                </button>
                <button type="button" onClick={() => alternar(d, "publicado")} className={`hidden sm:inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${d.publicado === false ? "bg-gray-100 text-gray-600" : "bg-emerald-50 text-emerald-700"}`}>
                  {d.publicado === false ? <><EyeOff className="w-3 h-3" />Rascunho</> : <><Eye className="w-3 h-3" />Publicado</>}
                </button>
                <span className="flex items-center shrink-0">
                  <Button size="icon" variant="ghost" onClick={() => alternar(d, "destaque")} aria-label="Destacar como em vigor"><Star className={d.destaque ? "text-amber-500 fill-amber-400" : "text-gray-400"} /></Button>
                  {(d.arquivo_url || d.link) && <a href={d.arquivo_url || d.link} target="_blank" rel="noopener noreferrer" className="inline-flex p-2 text-gray-400 hover:text-gray-700" aria-label="Abrir arquivo"><ExternalLink className="w-4 h-4" /></a>}
                  <Button size="icon" variant="ghost" onClick={() => setEditando(d)} aria-label="Editar"><Pencil /></Button>
                  <Button size="icon" variant="ghost" onClick={() => excluir(d)} aria-label="Excluir"><Trash2 className="text-red-500" /></Button>
                </span>
              </li>
            ))}
          </ul>
        )}

      <Dialog open={!!editando} onOpenChange={(o) => !o && setEditando(null)}>
        <DialogContent className={`${item.projeto ? "max-w-2xl" : "max-w-lg"} max-h-[90vh] overflow-y-auto`}>
          <DialogHeader><DialogTitle>{editando?.id ? (item.projeto ? "Editar projeto" : "Editar documento") : item.projeto ? "Novo projeto ou programa" : `Novo documento · ${item.label}`}</DialogTitle></DialogHeader>
          {editando && <PublicacaoForm item={item} inicial={editando.id ? editando : undefined} onSalvar={salvar} onCancelar={() => setEditando(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
