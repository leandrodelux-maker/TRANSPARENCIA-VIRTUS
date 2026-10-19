import React from "react";
import { Link } from "react-router-dom";
import { CalendarClock, Building2, Pill, Users, FileText, MessageSquare, ArrowRight, ShieldCheck } from "lucide-react";

const ACESSOS = [
  { tab: "escalas", icon: CalendarClock, label: "Escalas e plantões", desc: "Quem está atendendo hoje", cor: "bg-sky-100 text-sky-700" },
  { tab: "unidades", icon: Building2, label: "Unidades de saúde", desc: "Endereços e horários", cor: "bg-emerald-100 text-emerald-700" },
  { tab: "medicamentos", icon: Pill, label: "Medicamentos", desc: "Disponibilidade na farmácia", cor: "bg-rose-100 text-rose-700" },
  { tab: "funcionarios", icon: Users, label: "Profissionais", desc: "Equipe da rede municipal", cor: "bg-violet-100 text-violet-700" },
  { anchor: "transparencia", icon: FileText, label: "Documentos e relatórios", desc: "Informações públicas", cor: "bg-amber-100 text-amber-700" },
  { to: "/Ouvidoria", icon: MessageSquare, label: "Ouvidoria", desc: "Registre sua manifestação", cor: "bg-teal-100 text-teal-700" },
];

const cls = "group flex flex-col gap-3 p-5 bg-white rounded-2xl shadow-lg shadow-black/5 border border-gray-100 hover:-translate-y-1 hover:shadow-xl transition-all text-left focus-visible:ring-2 focus-visible:ring-amber-400";

export default function HeroInstitucional({ onNavigate }) {
  const conteudo = (a) => (
    <>
      <span className={`w-12 h-12 rounded-xl flex items-center justify-center ${a.cor}`}><a.icon className="w-6 h-6" aria-hidden="true" /></span>
      <span>
        <span className="flex items-center justify-between text-base font-semibold text-gray-900">
          {a.label}<ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-700 group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
        </span>
        <span className="block text-sm text-gray-500 mt-0.5">{a.desc}</span>
      </span>
    </>
  );
  return (
    <section className="relative w-screen left-1/2 -translate-x-1/2 -mt-8 mb-2">
      <div className="bg-portal-hero text-white px-4 pt-12 pb-28 md:pt-16 md:pb-32">
        <div className="max-w-7xl mx-auto">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-teal-100">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />Dados públicos da Secretaria Municipal de Saúde
          </span>
          <h1 className="text-3xl md:text-5xl font-bold mt-5 max-w-3xl leading-tight tracking-tight">
            Transparência e informação para <span className="text-amber-300">cuidar melhor de você.</span>
          </h1>
          <p className="text-base md:text-lg text-white/80 mt-5 max-w-2xl leading-relaxed">
            Acompanhe os serviços, escalas, unidades, medicamentos e informações públicas da Secretaria Municipal de Saúde de Moiporá.
          </p>
        </div>
      </div>
      <nav aria-label="Acessos principais" className="max-w-7xl mx-auto px-4 -mt-20 grid grid-cols-2 lg:grid-cols-6 gap-3 md:gap-4">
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