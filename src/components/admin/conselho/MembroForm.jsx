import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { SEGMENTOS } from "@/lib/documentos";

const sel = "w-full h-10 border rounded-md px-3 text-sm";

export default function MembroForm({ inicial, onSalvar, onCancelar }) {
  const [f, setF] = useState(inicial || { segmento: "usuarios", tipo: "titular", ativo: true, ordem: 0 });
  const [enviando, setEnviando] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const foto = async (file) => {
    setEnviando(true);
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
    set("foto_url", file_url); setEnviando(false);
  };
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); onSalvar(f); }}>
      <div><Label>Nome *</Label><Input required value={f.nome || ""} onChange={(e) => set("nome", e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Segmento</Label><select className={sel} value={f.segmento} onChange={(e) => set("segmento", e.target.value)}>{Object.entries(SEGMENTOS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}</select></div>
        <div><Label>Tipo</Label><select className={sel} value={f.tipo} onChange={(e) => set("tipo", e.target.value)}><option value="titular">Titular</option><option value="suplente">Suplente</option></select></div>
      </div>
      <div><Label>Entidade representada</Label><Input value={f.entidade || ""} onChange={(e) => set("entidade", e.target.value)} /></div>
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2"><Label>Cargo na mesa diretora</Label><Input value={f.cargo_mesa || ""} onChange={(e) => set("cargo_mesa", e.target.value)} placeholder="Ex: Presidente" /></div>
        <div><Label>Ordem</Label><Input type="number" value={f.ordem ?? 0} onChange={(e) => set("ordem", Number(e.target.value))} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Mandato</Label><Input value={f.mandato || ""} onChange={(e) => set("mandato", e.target.value)} placeholder="2025-2027" /></div>
        <div><Label>Foto</Label><label className="flex items-center gap-2 h-10 border rounded-md px-3 text-sm cursor-pointer text-gray-600">{enviando && <Loader2 className="w-4 h-4 animate-spin" />}{f.foto_url ? "Foto anexada" : "Selecionar"}<input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files[0] && foto(e.target.files[0])} /></label></div>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.ativo} onChange={(e) => set("ativo", e.target.checked)} />Membro ativo</label>
      <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={onCancelar}>Cancelar</Button><Button type="submit" disabled={enviando}>Salvar</Button></div>
    </form>
  );
}