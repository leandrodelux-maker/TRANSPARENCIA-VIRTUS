import React, { useState } from "react";
import { ArrowRight, Building2, Car } from "lucide-react";
import RelatoriosUnidades from "../relatorios/RelatoriosUnidades";
import RelatoriosFrotas from "../relatorios/RelatoriosFrotas";
import PageHeader from "./ui/PageHeader";

const MODULOS = [
  { id: "unidades", rotulo: "Rede de saúde", desc: "Unidades, profissionais, escalas e atendimentos.", icone: Building2, cor: "#1C93CF", acesso: "unidades", Componente: RelatoriosUnidades },
  { id: "frotas", rotulo: "Frota", desc: "Viagens, quilometragem, combustível e manutenções.", icone: Car, cor: "#EA580C", acesso: "veiculos", Componente: RelatoriosFrotas },
];

export default function AdminRelatorios({ user, hasAccess }) {
  const disponiveis = MODULOS.filter((m) => hasAccess(m.acesso));
  const [ativo, setAtivo] = useState(disponiveis[0]?.id);
  const modulo = disponiveis.find((m) => m.id === ativo);

  return (
    <div className="space-y-6">
      <PageHeader title="Relatórios" description="Análises em gráficos, com exportação em PDF e planilha." />
      <div className="grid sm:grid-cols-2 gap-3">
        {disponiveis.map((m) => {
          const sel = m.id === ativo;
          return (
            <button key={m.id} type="button" onClick={() => setAtivo(m.id)} aria-pressed={sel}
              className={`group relative text-left rounded-3xl p-5 border transition overflow-hidden flex items-center gap-4 ${sel ? "text-white border-transparent shadow-lg" : "bg-white border-gray-100 hover:shadow-md"}`}
              style={sel ? { background: `linear-gradient(135deg, ${m.cor}, color-mix(in srgb, ${m.cor} 60%, #0b1f1a))` } : undefined}>
              <m.icone className={`absolute -right-4 -bottom-6 w-28 h-28 ${sel ? "opacity-15" : "opacity-[0.06]"}`} aria-hidden="true" />
              <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${sel ? "bg-white/20" : ""}`} style={sel ? undefined : { backgroundColor: `${m.cor}14`, color: m.cor }}><m.icone className="w-6 h-6" /></span>
              <span className="flex-1">
                <span className={`block text-lg font-bold ${sel ? "" : "text-gray-900"}`}>{m.rotulo}</span>
                <span className={`block text-sm ${sel ? "text-white/85" : "text-gray-500"}`}>{m.desc}</span>
              </span>
              {!sel && <ArrowRight className="w-5 h-5 text-gray-300 group-hover:translate-x-0.5 transition" />}
            </button>
          );
        })}
      </div>
      {modulo ? <modulo.Componente userEmail={user?.email} /> : <p className="text-center text-gray-500 py-16">Seu perfil não tem acesso a relatórios.</p>}
    </div>
  );
}
