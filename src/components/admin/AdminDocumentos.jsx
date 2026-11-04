import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/admin/ui/Gaveta";
import { Plus, Pencil, Trash2, FileText } from "lucide-react";
import { format, parseISO } from "date-fns";
import DocumentoForm from "./documentos/DocumentoForm";
import { CATEGORIAS_DOC } from "@/lib/documentos";

export default function AdminDocumentos() {
  const qc = useQueryClient();
  const [cat, setCat] = useState("todas");
  const [editando, setEditando] = useState(null);
  const { data } = useQuery({
    queryKey: ["admin-docs", cat],
    queryFn: () => base44.entities.DocumentoPublico.filter(cat === "todas" ? {} : { categoria: cat }, { sort: "-data_publicacao", limit: 200 }),
  });
  const docs = data?.items || [];
  const recarregar = () => qc.invalidateQueries({ queryKey: ["admin-docs"] });

  const salvar = async (f) => {
    const { id, created_date, updated_date, created_by_id, created_by, ...dados } = f;
    id ? await base44.entities.DocumentoPublico.update(id, dados) : await base44.entities.DocumentoPublico.create(dados);
    setEditando(null); recarregar();
  };
  const excluir = async (d) => { if (confirm(`Excluir "${d.titulo}"?`)) { await base44.entities.DocumentoPublico.delete(d.id); recarregar(); } };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div><h2 className="text-2xl font-bold text-gray-900">Documentos e Publicações</h2><p className="text-sm text-gray-500">Documentos, portarias, planos e Conselho de Saúde publicados no portal.</p></div>
        <Button onClick={() => setEditando({})}><Plus className="w-4 h-4" />Novo documento</Button>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {[["todas", "Todas"], ...Object.entries(CATEGORIAS_DOC).map(([k, c]) => [k, c.label])].map(([k, l]) => (
          <Button key={k} size="sm" variant={cat === k ? "default" : "outline"} onClick={() => setCat(k)}>{l}</Button>
        ))}
      </div>
      <div className="admin-card">
        {docs.length === 0 ? <p className="p-8 text-center text-gray-500">Nenhum documento cadastrado.</p> : (
          <table className="w-full">
            <thead><tr><th className="text-left">Título</th><th className="text-left">Categoria</th><th className="text-left">Publicação</th><th className="text-left">Status</th><th /></tr></thead>
            <tbody>{docs.map((d) => (
              <tr key={d.id} className="border-t">
                <td><div className="flex items-center gap-2"><FileText className="w-4 h-4 text-gray-400" /><span className="font-medium">{d.titulo}</span>{d.numero && <span className="text-gray-400">· {d.numero}</span>}</div></td>
                <td>{CATEGORIAS_DOC[d.categoria]?.label}</td>
                <td>{d.data_publicacao ? format(parseISO(d.data_publicacao), "dd/MM/yyyy") : "—"}</td>
                <td>{d.publicado ? "Publicado" : "Rascunho"}</td>
                <td className="text-right whitespace-nowrap">
                  <Button size="icon" variant="ghost" onClick={() => setEditando(d)}><Pencil /></Button>
                  <Button size="icon" variant="ghost" onClick={() => excluir(d)}><Trash2 className="text-red-500" /></Button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      <Dialog open={!!editando} onOpenChange={(o) => !o && setEditando(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editando?.id ? "Editar documento" : "Novo documento"}</DialogTitle></DialogHeader>
          {editando && <DocumentoForm inicial={editando.id ? editando : undefined} onSalvar={salvar} onCancelar={() => setEditando(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}