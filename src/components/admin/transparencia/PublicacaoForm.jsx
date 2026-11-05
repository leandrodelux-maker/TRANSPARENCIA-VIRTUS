import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, X } from "lucide-react";
import AnexosEditor, { DadosProjeto } from "./AnexosEditor";
import { anosDisponiveis } from "@/lib/transparenciaFMS";

export default function PublicacaoForm({ item, inicial, onSalvar, onCancelar }) {
  const [f, setF] = useState(inicial || { item: item.slug, titulo: "", publicado: true, exercicio: new Date().getFullYear() });
  const [enviando, setEnviando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [enviandoAnexo, setEnviandoAnexo] = useState(false);
  const temConteudo = f.arquivo_url || f.link || f.descricao || (f.anexos || []).length > 0;
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const upload = async (file) => {
    setEnviando(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setF((p) => ({ ...p, arquivo_url: file_url, arquivo_nome: file.name, titulo: p.titulo || file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ") }));
    } finally { setEnviando(false); }
  };

  const enviar = async (e) => {
    e.preventDefault();
    setSalvando(true);
    try {
      await onSalvar({ ...f, item: item.slug, exercicio: f.exercicio ? Number(f.exercicio) : null,
        valor_total: f.valor_total === "" || f.valor_total == null ? null : Number(f.valor_total),
        anexos: (f.anexos || []).filter((a) => a.arquivo_url || a.link).map((a) => ({ ...a, titulo: a.titulo || a.arquivo_nome || "Anexo" })) });
    } finally { setSalvando(false); }
  };

  return (
    <form className="space-y-4" onSubmit={enviar}>
      <div className="flex items-center gap-3 rounded-2xl bg-white border border-gray-100 p-3">
        <span className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: item.tema?.color || "#0b4f5f" }}>{item.tema?.icon ? <item.tema.icon className="w-5 h-5" /> : <Upload className="w-5 h-5" />}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wide text-gray-500">Vai aparecer no portal em</p>
          <p className="text-sm font-semibold text-gray-900 truncate">Transparência › {item.tema?.menu || "Portal"} › {item.curto || item.label}</p>
        </div>
        <a href={`/?tab=transparencia&item=${item.slug}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-institucional hover:underline shrink-0">Ver página</a>
      </div>
      <div>
        <Label>{item.projeto ? "Documento principal do projeto" : "Arquivo"}</Label>
        <div className="mt-1 flex items-center gap-2">
          <label className="flex-1 flex items-center gap-2 border border-dashed rounded-lg p-3 cursor-pointer text-sm text-gray-600 hover:bg-gray-50">
            {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span className="truncate">{f.arquivo_nome || (f.arquivo_url ? "Arquivo anexado" : "Selecionar arquivo (PDF, planilha ou imagem)")}</span>
            <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.odt,.ods,image/*" className="hidden" onChange={(e) => e.target.files[0] && upload(e.target.files[0])} />
          </label>
          {f.arquivo_url && <Button type="button" size="icon" variant="ghost" onClick={() => setF((p) => ({ ...p, arquivo_url: null, arquivo_nome: null }))} aria-label="Remover arquivo"><X className="w-4 h-4" /></Button>}
        </div>
      </div>
      <div><Label htmlFor="pub-titulo">Título *</Label><Input id="pub-titulo" required value={f.titulo} onChange={(e) => set("titulo", e.target.value)} placeholder={`Ex.: ${item.label} 2026`} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label htmlFor="pub-numero">Número</Label><Input id="pub-numero" value={f.numero || ""} onChange={(e) => set("numero", e.target.value)} placeholder="Ex.: 012/2026" /></div>
        <div><Label htmlFor="pub-periodo">Período de referência</Label><Input id="pub-periodo" value={f.periodo || ""} onChange={(e) => set("periodo", e.target.value)} placeholder="Ex.: 2026-2029, 1º quadrimestre" /></div>
        <div>
          <Label htmlFor="pub-ano">Ano</Label>
          <select id="pub-ano" value={f.exercicio || ""} onChange={(e) => set("exercicio", e.target.value)} className="w-full h-10 border rounded-md px-3 text-sm bg-white">
            <option value="">—</option>
            {anosDisponiveis(2010).map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div><Label htmlFor="pub-data">Data de publicação</Label><Input id="pub-data" type="date" value={f.data_publicacao || ""} onChange={(e) => set("data_publicacao", e.target.value)} /></div>
      </div>
      <div><Label htmlFor="pub-desc">Resumo / ementa</Label><Textarea id="pub-desc" value={f.descricao || ""} onChange={(e) => set("descricao", e.target.value)} /></div>
      {item.projeto && <DadosProjeto f={f} set={set} />}
      <AnexosEditor anexos={f.anexos || []} onChange={(a) => set("anexos", a)} projeto={!!item.projeto} cor={item.tema?.color} onEnviando={setEnviandoAnexo} />
      <div><Label htmlFor="pub-link">Link externo (opcional)</Label><Input id="pub-link" type="url" value={f.link || ""} onChange={(e) => set("link", e.target.value)} placeholder="https://" /></div>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.publicado !== false} onChange={(e) => set("publicado", e.target.checked)} />Publicado no portal</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!f.destaque} onChange={(e) => set("destaque", e.target.checked)} />Destacar como "em vigor"</label>
      </div>
      <div className="sticky bottom-0 -mx-5 sm:-mx-7 -mb-5 sm:-mb-7 px-5 sm:px-7 py-4 bg-white/95 backdrop-blur border-t flex items-center justify-end gap-2">
        {!temConteudo && <span className="mr-auto text-xs text-gray-500">Anexe um arquivo, um link ou escreva um resumo.</span>}
        <Button type="button" variant="outline" onClick={onCancelar}>Cancelar</Button>
        <Button type="submit" disabled={enviando || enviandoAnexo || salvando || !temConteudo}>{salvando && <Loader2 className="w-4 h-4 animate-spin" />}{f.publicado === false ? "Salvar rascunho" : "Publicar"}</Button>
      </div>
    </form>
  );
}
