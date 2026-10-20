import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Upload } from "lucide-react";
import { CATEGORIAS_DOC, SUBCATEGORIAS_CONSELHO } from "@/lib/documentos";

export default function DocumentoForm({ inicial, onSalvar, onCancelar }) {
  const [f, setF] = useState(inicial || { categoria: "documentos", titulo: "", publicado: true });
  const [enviando, setEnviando] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const upload = async (file) => {
    setEnviando(true);
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
    setF((p) => ({ ...p, arquivo_url: file_url, arquivo_nome: file.name }));
    setEnviando(false);
  };

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSalvar(f.categoria === "conselho" ? { ...f, subcategoria: f.subcategoria || "atas" } : f); }}>
      <div><Label>Categoria</Label>
        <select value={f.categoria} onChange={(e) => set("categoria", e.target.value)} className="w-full h-10 border rounded-md px-3 text-sm">
          {Object.entries(CATEGORIAS_DOC).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}
        </select>
      </div>
      {f.categoria === "conselho" && (
        <div><Label>Tipo de documento do Conselho</Label>
          <select value={f.subcategoria || "atas"} onChange={(e) => set("subcategoria", e.target.value)} className="w-full h-10 border rounded-md px-3 text-sm">
            {Object.entries(SUBCATEGORIAS_CONSELHO).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
      )}
      <div><Label>Título *</Label><Input required value={f.titulo} onChange={(e) => set("titulo", e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Número</Label><Input value={f.numero || ""} onChange={(e) => set("numero", e.target.value)} placeholder="Ex: 012/2026" /></div>
        <div><Label>Data de publicação</Label><Input type="date" value={f.data_publicacao || ""} onChange={(e) => set("data_publicacao", e.target.value)} /></div>
      </div>
      <div><Label>Resumo / ementa</Label><Textarea value={f.descricao || ""} onChange={(e) => set("descricao", e.target.value)} /></div>
      <div><Label>Arquivo</Label>
        <label className="flex items-center gap-2 border border-dashed rounded-lg p-3 cursor-pointer text-sm text-gray-600 hover:bg-gray-50">
          {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {f.arquivo_nome || (f.arquivo_url ? "Arquivo anexado" : "Selecionar arquivo (PDF)")}
          <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,image/*" className="hidden" onChange={(e) => e.target.files[0] && upload(e.target.files[0])} />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.publicado} onChange={(e) => set("publicado", e.target.checked)} />Publicado no portal</label>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancelar}>Cancelar</Button>
        <Button type="submit" disabled={enviando}>Salvar</Button>
      </div>
    </form>
  );
}