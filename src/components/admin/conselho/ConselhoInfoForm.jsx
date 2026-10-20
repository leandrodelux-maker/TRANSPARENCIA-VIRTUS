import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";

const CAMPOS = [["endereco", "Endereço"], ["telefone", "Telefone"], ["whatsapp", "WhatsApp"], ["email", "E-mail"], ["horario_atendimento", "Horário de atendimento"], ["reunioes", "Reuniões ordinárias (ex: toda 2ª terça, 14h)"], ["lei_criacao", "Lei de criação"]];

export default function ConselhoInfoForm() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data } = useQuery({ queryKey: ["conselho-info"], queryFn: async () => (await base44.entities.ConselhoSaudeInfo.list())[0] || {} });
  const [f, setF] = useState({});
  const [salvando, setSalvando] = useState(false);
  useEffect(() => { if (data) setF(data); }, [data]);

  const salvar = async (e) => {
    e.preventDefault(); setSalvando(true);
    const { id, created_date, updated_date, created_by_id, created_by, ...d } = f;
    id ? await base44.entities.ConselhoSaudeInfo.update(id, d) : await base44.entities.ConselhoSaudeInfo.create(d);
    qc.invalidateQueries({ queryKey: ["conselho-info"] });
    setSalvando(false); toast({ title: "Informações salvas" });
  };

  return (
    <form onSubmit={salvar} className="admin-card p-5 space-y-4">
      <div><Label>Apresentação do Conselho</Label><Textarea rows={4} value={f.sobre || ""} onChange={(e) => setF({ ...f, sobre: e.target.value })} /></div>
      <div className="grid md:grid-cols-2 gap-3">
        {CAMPOS.map(([k, l]) => <div key={k}><Label>{l}</Label><Input value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>)}
      </div>
      <div className="flex justify-end"><Button type="submit" disabled={salvando}>{salvando ? "Salvando..." : "Salvar informações"}</Button></div>
    </form>
  );
}