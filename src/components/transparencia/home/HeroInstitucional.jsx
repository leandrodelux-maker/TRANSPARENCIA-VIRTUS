import React from "react";
import { Link } from "react-router-dom";
import { Calendar, Building2, Pill, Users, FileText, MessageSquare, ArrowRight } from "lucide-react";

const ACESSOS = [
  { tab: "escalas", icon: Calendar, label: "Consultar escalas e plantões" },
  { tab: "unidades", icon: Building2, label: "Encontrar unidades de saúde" },
  { tab: "medicamentos", icon: Pill, label: "Consultar medicamentos disponíveis" },
  { tab: "funcionarios", icon: Users, label: "Ver profissionais da rede municipal" },
  { anchor: "transparencia", icon: FileText, label: "Acessar documentos e relatórios" },
  { to: "/Ouvidoria", icon: MessageSquare, label: "Registrar manifestação na Ouvidoria" },
];

const cls = "group flex items-center gap-3 p-4 min-h-[64px] bg-white rounded-xl border border-gray-200 hover:border-institucional/40 hover:shadow-sm transition-all text-left focus-visible:ring-2 focus-visible:ring-institucional";

export default function HeroInstitucional({ onNavigate }) {
  const conteudo = (a) => (
    <>
      <span className="p-2.5 rounded-lg bg-institucional-soft text-institucional flex-shrink-0"><a.icon className="w-5 h-5" aria-hidden="true" /></span>
      <span className="text-sm font-medium text-gray-800 flex-1">{a.label}</span>
      <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-institucional transition-colors" aria-hidden="true" />
    </>
  );
  return (
    <section className="bg-white rounded-2xl border border-gray-200 px-5 py-8 md:px-10 md:py-12">
      <p className="text-sm font-medium text-institucional mb-3">Secretaria Municipal de Saúde de Moiporá</p>
      <h1 className="text-3xl md:text-[2.5rem] md:leading-tight font-semibold text-gray-900 max-w-3xl tracking-tight">
        Transparência e informação para cuidar melhor de você.
      </h1>
      <p className="text-base md:text-lg text-gray-600 mt-4 max-w-3xl leading-relaxed">
        Acompanhe os serviços, escalas, unidades, medicamentos e informações públicas da Secretaria Municipal de Saúde de Moiporá.
      </p>
      <nav aria-label="Acessos principais" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-8">
        {ACESSOS.map((a) => a.to ? (
          <Link key={a.label} to={a.to} className={cls}>{conteudo(a)}</Link>
        ) : a.anchor ? (
          <a key={a.label} href={`#${a.anchor}`} className={cls}>{conteudo(a)}</a>
        ) : (
          <button key={a.label} type="button" onClick={() => onNavigate?.(a.tab)} className={cls}>{conteudo(a)}</button>
        ))}
      </nav>
    </section>
  );
}