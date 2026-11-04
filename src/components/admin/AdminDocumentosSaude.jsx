import React, { useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { Archive, Eye } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import PageHeader from "./ui/PageHeader";
import PainelDocumentos from "./transparencia/PainelDocumentos";
import AdminDocumentos from "./AdminDocumentos";
import { findTema } from "@/lib/transparenciaCatalogo";

const lista = (p) => (Array.isArray(p) ? p : p?.items || []);

// Biblioteca de documentos da saúde (tema "Documentos" do portal): Leis, Portarias, POPs, Normas e Protocolos, Projetos e Laudos.
// A aba "Documentos antigos" mantém o cadastro anterior (entidade DocumentoPublico).
export default function AdminDocumentosSaude() {
  const tema = findTema("documentos");
  const itens = tema.items.map((i) => ({ ...i, tema }));
  const [aba, setAba] = useState(itens[0].slug);
  const contagens = useQueries({
    queries: itens.map((i) => ({
      queryKey: ["publicacoes-admin", i.slug],
      queryFn: async () => lista(await base44.entities.PublicacaoSaude.filter({ item: i.slug }, { sort: "-data_publicacao", limit: 500 })),
    })),
  });
  const item = itens.find((i) => i.slug === aba);
  const link = item ? `/?tab=transparencia&item=${item.slug}` : "/?tab=transparencia&tema=documentos";

  return (
    <div>
      <PageHeader title="Documentos da Saúde" description="Leis, portarias, POPs, normas e protocolos, projetos e laudos publicados na Biblioteca da Saúde do portal. Arraste os arquivos para publicar.">
        <Button variant="outline" asChild><a href={link} target="_blank" rel="noopener noreferrer"><Eye className="w-4 h-4" />Ver no portal</a></Button>
      </PageHeader>

      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2 mb-6">
        {itens.map((i, n) => {
          const sel = aba === i.slug;
          const qtd = contagens[n].data?.length;
          return (
            <button key={i.slug} type="button" onClick={() => setAba(i.slug)} aria-pressed={sel}
              className={`relative text-left rounded-2xl p-4 border transition overflow-hidden ${sel ? "text-white border-transparent shadow-lg" : "bg-white border-gray-100 hover:shadow-md"}`}
              style={sel ? { background: `linear-gradient(135deg, ${tema.color}, color-mix(in srgb, ${tema.color} 60%, #0b1f1a))` } : undefined}>
              <span className={`block text-2xl font-bold tabular-nums ${sel ? "" : "text-gray-900"}`}>{qtd ?? "…"}</span>
              <span className={`block text-sm font-semibold ${sel ? "text-white" : "text-gray-700"}`}>{i.curto || i.label}</span>
              {!sel && <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: tema.color }} aria-hidden="true" />}
            </button>
          );
        })}
        <button type="button" onClick={() => setAba("antigos")} aria-pressed={aba === "antigos"}
          className={`text-left rounded-2xl p-4 border transition ${aba === "antigos" ? "bg-gray-900 text-white border-transparent" : "bg-white border-gray-100 hover:shadow-md"}`}>
          <Archive className={`w-6 h-6 ${aba === "antigos" ? "" : "text-gray-400"}`} />
          <span className={`block text-sm font-semibold mt-1 ${aba === "antigos" ? "" : "text-gray-700"}`}>Documentos antigos</span>
        </button>
      </div>

      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        {item ? (
          <>
            <header className="mb-4">
              <h3 className="text-xl font-bold text-gray-900">{item.label}</h3>
              <p className="text-sm text-gray-500">{item.desc}</p>
            </header>
            <PainelDocumentos key={item.slug} item={item} />
          </>
        ) : <AdminDocumentos />}
      </section>
    </div>
  );
}
