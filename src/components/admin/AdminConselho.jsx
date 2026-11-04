import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, Eye, FileText, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import PageHeader from "./ui/PageHeader";
import ConselhoInfoForm from "./conselho/ConselhoInfoForm";
import ConselhoMembrosAdmin from "./conselho/ConselhoMembrosAdmin";
import PainelDocumentos from "./transparencia/PainelDocumentos";
import { findTema } from "@/lib/transparenciaCatalogo";

const lista = (p) => (Array.isArray(p) ? p : p?.items || []);

// Tudo o que aparece na página do Conselho no portal: membros, reuniões e contatos, e os documentos
// (atas, resoluções, pareceres, relatórios, convocações, regimento e conferências).
export default function AdminConselho({ embutido = false }) {
  const tema = findTema("conselho-saude");
  const itens = tema.items.filter((i) => i.tipo === "documentos").map((i) => ({ ...i, tema }));
  const [aba, setAba] = useState("documentos");
  const [itemDoc, setItemDoc] = useState(itens[0].slug);
  const { data: membros = [] } = useQuery({ queryKey: ["conselho-membros-admin"], queryFn: async () => lista(await base44.entities.ConselheiroSaude.filter({}, { sort: "ordem", limit: 200 })) });
  const { data: info = {} } = useQuery({ queryKey: ["conselho-info"], queryFn: async () => lista(await base44.entities.ConselhoSaudeInfo.list())[0] || {} });
  const item = itens.find((i) => i.slug === itemDoc);

  const abas = [
    { id: "documentos", rotulo: "Documentos", icon: FileText },
    { id: "membros", rotulo: "Membros", icon: Users, n: membros.filter((m) => m.ativo !== false).length },
    { id: "info", rotulo: "Reuniões e contatos", icon: CalendarClock },
  ];

  return (
    <div>
      {!embutido && (
        <PageHeader title="Conselho Municipal de Saúde" description="Membros, próxima reunião, contatos e documentos publicados na página do Conselho no portal.">
          <Button variant="outline" asChild><a href="/?tab=transparencia&item=conselho" target="_blank" rel="noopener noreferrer"><Eye className="w-4 h-4" />Ver no portal</a></Button>
        </PageHeader>
      )}
      {info.proxima_reuniao && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl px-4 py-3 text-sm text-white" style={{ backgroundColor: tema.color }}>
          <CalendarClock className="w-4 h-4 shrink-0" />Próxima reunião publicada:
          <strong>{new Date(info.proxima_reuniao).toLocaleString("pt-BR", info.proxima_reuniao.length > 10 ? { dateStyle: "full", timeStyle: "short" } : { dateStyle: "full" })}</strong>
        </div>
      )}
      <div role="tablist" className="flex gap-1 border-b border-gray-200 mb-5 overflow-x-auto">
        {abas.map((a) => (
          <button key={a.id} type="button" role="tab" aria-selected={aba === a.id} onClick={() => setAba(a.id)}
            className={`relative shrink-0 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold ${aba === a.id ? "text-gray-900" : "text-gray-500 hover:text-gray-900"}`}>
            <a.icon className="w-4 h-4" />{a.rotulo}{a.n != null && <span className="text-[11px] font-bold bg-gray-100 text-gray-600 rounded-full px-1.5">{a.n}</span>}
            {aba === a.id && <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-full" style={{ backgroundColor: tema.color }} />}
          </button>
        ))}
      </div>

      {aba === "membros" && <ConselhoMembrosAdmin />}
      {aba === "info" && <ConselhoInfoForm />}
      {aba === "documentos" && (
        <div className="grid md:grid-cols-[220px_1fr] gap-5 items-start">
          <nav className="flex md:flex-col gap-1 overflow-x-auto" aria-label="Tipo de documento do Conselho">
            {itens.map((i) => (
              <button key={i.slug} type="button" onClick={() => setItemDoc(i.slug)} aria-current={itemDoc === i.slug ? "page" : undefined}
                className={`shrink-0 text-left px-3 py-2 rounded-lg text-sm font-medium transition ${itemDoc === i.slug ? "text-white" : "text-gray-700 hover:bg-gray-100"}`}
                style={itemDoc === i.slug ? { backgroundColor: tema.color } : undefined}>
                {i.curto || i.label}
              </button>
            ))}
          </nav>
          <div className="min-w-0">
            <p className="text-sm text-gray-500 mb-3">{item.desc}</p>
            <PainelDocumentos key={item.slug} item={item} />
          </div>
        </div>
      )}
    </div>
  );
}
