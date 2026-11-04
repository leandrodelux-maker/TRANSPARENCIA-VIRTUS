import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { CalendarClock, Loader2, Phone } from "lucide-react";

const CONTATOS = [["endereco", "Endereço"], ["telefone", "Telefone"], ["whatsapp", "WhatsApp"], ["email", "E-mail"], ["instagram", "Instagram (@perfil)"], ["horario_atendimento", "Horário de atendimento"], ["reunioes", "Reuniões ordinárias (ex.: toda 2ª terça, 14h)"], ["lei_criacao", "Lei de criação"]];
const META = ["id", "created_date", "updated_date", "created_by_id", "created_by"];

export default function ConselhoInfoForm() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data } = useQuery({ queryKey: ["conselho-info"], queryFn: async () => { const r = await base44.entities.ConselhoSaudeInfo.list(); return (Array.isArray(r) ? r : r?.items || [])[0] || {}; } });
  const [f, setF] = useState({});
  const [salvando, setSalvando] = useState(false);
  useEffect(() => { if (data) setF(data); }, [data]);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const salvar = async (e) => {
    e.preventDefault(); setSalvando(true);
    const d = Object.fromEntries(Object.entries(f).filter(([k]) => !META.includes(k)));
    try {
      f.id ? await base44.entities.ConselhoSaudeInfo.update(f.id, d) : await base44.entities.ConselhoSaudeInfo.create(d);
      qc.invalidateQueries({ queryKey: ["conselho-info"] });
      toast({ title: "Informações salvas", description: "A página do Conselho no portal já foi atualizada." });
    } catch (err) { toast({ title: "Não foi possível salvar", description: err?.message, variant: "destructive" }); }
    finally { setSalvando(false); }
  };

  return (
    <form onSubmit={salvar} className="space-y-5">
      <fieldset className="rounded-2xl border border-gray-100 bg-white p-5 space-y-4">
        <legend className="px-2 text-sm font-semibold text-gray-900 flex items-center gap-2"><CalendarClock className="w-4 h-4" />Próxima reunião</legend>
        <div className="grid md:grid-cols-2 gap-3">
          <div><Label htmlFor="cs-data">Data e hora</Label><Input id="cs-data" type="datetime-local" value={f.proxima_reuniao || ""} onChange={(e) => set("proxima_reuniao", e.target.value)} /></div>
          <div><Label htmlFor="cs-local">Local</Label><Input id="cs-local" value={f.proxima_reuniao_local || ""} onChange={(e) => set("proxima_reuniao_local", e.target.value)} placeholder="Ex.: Auditório da Secretaria de Saúde" /></div>
        </div>
        <div><Label htmlFor="cs-pauta">Pauta</Label><Textarea id="cs-pauta" rows={3} value={f.proxima_reuniao_pauta || ""} onChange={(e) => set("proxima_reuniao_pauta", e.target.value)} placeholder={"1. Aprovação da ata anterior\n2. Apreciação do RDQA do 2º quadrimestre"} /></div>
        <p className="text-xs text-gray-500">O portal mostra a contagem regressiva até a reunião. Depois da data, o cartão some sozinho.</p>
      </fieldset>
      <fieldset className="rounded-2xl border border-gray-100 bg-white p-5 space-y-4">
        <legend className="px-2 text-sm font-semibold text-gray-900 flex items-center gap-2"><Phone className="w-4 h-4" />Apresentação e contatos</legend>
        <div><Label htmlFor="cs-sobre">Apresentação do Conselho</Label><Textarea id="cs-sobre" rows={4} value={f.sobre || ""} onChange={(e) => set("sobre", e.target.value)} /></div>
        <div className="grid md:grid-cols-2 gap-3">
          {CONTATOS.map(([k, l]) => <div key={k}><Label htmlFor={`cs-${k}`}>{l}</Label><Input id={`cs-${k}`} value={f[k] || ""} onChange={(e) => set(k, e.target.value)} /></div>)}
        </div>
      </fieldset>
      <div className="flex justify-end"><Button type="submit" disabled={salvando}>{salvando && <Loader2 className="w-4 h-4 animate-spin" />}Salvar informações</Button></div>
    </form>
  );
}
