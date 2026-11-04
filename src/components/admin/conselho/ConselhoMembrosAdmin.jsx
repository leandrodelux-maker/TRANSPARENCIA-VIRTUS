import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/admin/ui/Gaveta";
import { Plus, Pencil, Trash2 } from "lucide-react";
import MembroForm from "./MembroForm";
import { SEGMENTOS } from "@/lib/documentos";

export default function ConselhoMembrosAdmin() {
  const qc = useQueryClient();
  const [edit, setEdit] = useState(null);
  const { data } = useQuery({ queryKey: ["conselho-membros-admin"], queryFn: async () => { const r = await base44.entities.ConselheiroSaude.filter({}, { sort: "ordem", limit: 200 }); return Array.isArray(r) ? r : r?.items || []; } });
  const recarregar = () => { qc.invalidateQueries({ queryKey: ["conselho-membros-admin"] }); qc.invalidateQueries({ queryKey: ["conselho-membros"] }); };
  const salvar = async (f) => {
    const { id, created_date, updated_date, created_by_id, created_by, ...d } = f;
    id ? await base44.entities.ConselheiroSaude.update(id, d) : await base44.entities.ConselheiroSaude.create(d);
    setEdit(null); recarregar();
  };
  const excluir = async (m) => { if (confirm(`Remover ${m.nome}?`)) { await base44.entities.ConselheiroSaude.delete(m.id); recarregar(); } };

  return (
    <div>
      <div className="flex justify-end mb-3"><Button onClick={() => setEdit({})}><Plus className="w-4 h-4" />Novo membro</Button></div>
      <div className="admin-card">
        {!data?.length ? <p className="p-8 text-center text-gray-500">Nenhum membro cadastrado.</p> : (
          <table className="w-full">
            <thead><tr><th className="text-left">Nome</th><th className="text-left">Segmento</th><th className="text-left">Tipo</th><th className="text-left">Entidade</th><th className="text-left">Mesa</th><th /></tr></thead>
            <tbody>{data.map((m) => (
              <tr key={m.id} className={`border-t ${m.ativo ? "" : "opacity-50"}`}>
                <td className="font-medium">{m.nome}</td><td>{SEGMENTOS[m.segmento]?.label}</td><td className="capitalize">{m.tipo}</td><td>{m.entidade || "—"}</td><td>{m.cargo_mesa || "—"}</td>
                <td className="text-right whitespace-nowrap"><Button size="icon" variant="ghost" onClick={() => setEdit(m)}><Pencil /></Button><Button size="icon" variant="ghost" onClick={() => excluir(m)}><Trash2 className="text-red-500" /></Button></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-w-lg"><DialogHeader><DialogTitle>{edit?.id ? "Editar membro" : "Novo membro"}</DialogTitle></DialogHeader>
          {edit && <MembroForm inicial={edit.id ? edit : undefined} onSalvar={salvar} onCancelar={() => setEdit(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}