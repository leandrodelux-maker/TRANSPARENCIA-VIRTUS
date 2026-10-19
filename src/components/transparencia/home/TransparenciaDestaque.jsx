import React from "react";
import { Link } from "react-router-dom";
import { Users, Calendar, Building2, Car, Pill, MessageSquare, Accessibility, Info, Clock } from "lucide-react";

const ITENS = [
  { tab: "funcionarios", icon: Users, titulo: "Profissionais", desc: "Quadro de servidores por unidade e categoria." },
  { tab: "escalas", icon: Calendar, titulo: "Escalas e plantões", desc: "Programação prevista dos profissionais." },
  { tab: "unidades", icon: Building2, titulo: "Unidades de saúde", desc: "Endereços, horários e serviços." },
  { tab: "frota", icon: Car, titulo: "Frota", desc: "Veículos da Secretaria e sua situação." },
  { tab: "medicamentos", icon: Pill, titulo: "Medicamentos", desc: "Estoque da Farmácia Básica (Lei 14.654/2023)." },
  { to: "/Ouvidoria", icon: MessageSquare, titulo: "Acesso à Informação", desc: "Pedidos de informação e manifestações (Lei 12.527/2011)." },
  { to: "/Acessibilidade", icon: Accessibility, titulo: "Acessibilidade", desc: "Recursos e compromisso de acessibilidade." },
  { to: "/PontoEletronico", icon: Clock, titulo: "Ponto Eletrônico", desc: "Jornada e frequência dos servidores." },
];

export default function TransparenciaDestaque({ onNavigate }) {
  const card = "flex gap-3 p-4 rounded-xl border border-gray-200 bg-white hover:border-institucional/40 transition-colors text-left w-full focus-visible:ring-2 focus-visible:ring-institucional";
  const inner = (i) => (
    <>
      <i.icon className="w-5 h-5 text-institucional flex-shrink-0 mt-0.5" aria-hidden="true" />
      <span><span className="block text-sm font-semibold text-gray-900">{i.titulo}</span><span className="block text-sm text-gray-600 mt-0.5">{i.desc}</span></span>
    </>
  );
  return (
    <section id="transparencia" aria-labelledby="titulo-transp" className="scroll-mt-40">
      <h2 id="titulo-transp" className="text-xl font-semibold text-gray-900">Transparência</h2>
      <p className="text-sm text-gray-600 mt-1 mb-4">Informações públicas organizadas por assunto.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ITENS.map((i) => i.to
          ? <Link key={i.titulo} to={i.to} className={card}>{inner(i)}</Link>
          : <button key={i.titulo} type="button" onClick={() => onNavigate?.(i.tab)} className={card}>{inner(i)}</button>)}
      </div>
      <p className="flex items-start gap-2 text-xs text-gray-500 mt-4">
        <Info className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
        Contratos, licitações e despesas são publicados no Portal da Transparência oficial do Município, acessível pelo topo desta página.
      </p>
    </section>
  );
}