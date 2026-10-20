import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Landmark, Phone, Mail, MapPin, Clock, CalendarDays, MessageCircle } from "lucide-react";
import ConselhoMembros from "./ConselhoMembros";
import ConselhoDocumentos from "./ConselhoDocumentos";

export default function ConselhoPublico() {
  const { data: info } = useQuery({ queryKey: ["conselho-info"], queryFn: async () => (await base44.entities.ConselhoSaudeInfo.list())[0] || {} });
  const { data: membros } = useQuery({
    queryKey: ["conselho-membros"],
    queryFn: async () => (await base44.entities.ConselheiroSaude.filter({ ativo: true }, { sort: "ordem", limit: 200 })).items,
  });
  const contatos = [
    [MapPin, info?.endereco], [Phone, info?.telefone], [MessageCircle, info?.whatsapp && `WhatsApp ${info.whatsapp}`],
    [Mail, info?.email], [Clock, info?.horario_atendimento], [CalendarDays, info?.reunioes],
  ].filter(([, v]) => v);

  return (
    <div className="space-y-10">
      <section className="bg-portal-hero text-white rounded-3xl p-6 md:p-10 grid md:grid-cols-[1fr_340px] gap-8">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide bg-white/10 rounded-full px-3 py-1"><Landmark className="w-3.5 h-3.5" />Controle social do SUS</span>
          <h1 className="text-3xl md:text-4xl font-bold mt-4">Conselho Municipal de Saúde</h1>
          <p className="text-white/85 mt-3 leading-relaxed whitespace-pre-line">{info?.sobre || "Órgão colegiado, deliberativo e permanente que fiscaliza e acompanha a política de saúde do município, com participação de usuários, trabalhadores, gestores e prestadores."}</p>
          {info?.lei_criacao && <p className="text-xs text-white/60 mt-3">{info.lei_criacao}</p>}
        </div>
        <div className="bg-white/10 rounded-2xl p-5 space-y-3">
          <p className="font-semibold">Fale com o Conselho</p>
          {contatos.length ? contatos.map(([I, v], i) => (
            <p key={i} className="flex items-start gap-2 text-sm text-white/90"><I className="w-4 h-4 mt-0.5 shrink-0 text-amber-300" />{v}</p>
          )) : <p className="text-sm text-white/70">Contatos ainda não informados.</p>}
        </div>
      </section>
      <section><h2 className="text-xl font-bold text-gray-900 mb-4">Composição do Conselho</h2><ConselhoMembros membros={membros || []} /></section>
      <section><h2 className="text-xl font-bold text-gray-900 mb-4">Documentos do Conselho</h2><ConselhoDocumentos /></section>
    </div>
  );
}