import React from "react";
import { Link } from "react-router-dom";
import { Users, Calendar, Building2, Car, Pill, MessageSquare, ShieldCheck, Info, Clock, ArrowRight, FileBarChart } from "lucide-react";

const ITENS = [
  { tab: "funcionarios", icon: Users, titulo: "Profissionais", desc: "Quadro de servidores por unidade e categoria.", cor: "bg-sky-100 text-sky-700" },
  { tab: "escalas", icon: Calendar, titulo: "Escalas e plantões", desc: "Programação prevista dos profissionais.", cor: "bg-violet-100 text-violet-700" },
  { tab: "unidades", icon: Building2, titulo: "Unidades de saúde", desc: "Endereços, horários e serviços.", cor: "bg-emerald-100 text-emerald-700" },
  { tab: "frota", icon: Car, titulo: "Frota", desc: "Veículos da Secretaria e sua situação.", cor: "bg-orange-100 text-orange-700" },
  { tab: "medicamentos", icon: Pill, titulo: "Medicamentos", desc: "Estoque da Farmácia Básica (Lei 14.654/2023).", cor: "bg-rose-100 text-rose-700" },
  { to: "/Ouvidoria", icon: MessageSquare, titulo: "Acesso à Informação", desc: "Pedidos de informação e manifestações (Lei 12.527/2011).", cor: "bg-amber-100 text-amber-700" },
  { href: "https://visa.virtusgov.com.br/", icon: ShieldCheck, titulo: "Vigilância Sanitária", desc: "Serviços, licenciamento e fiscalização sanitária.", cor: "bg-teal-100 text-teal-700" },
  { to: "/PontoEletronico", icon: Clock, titulo: "Ponto Eletrônico", desc: "Jornada e frequência dos servidores.", cor: "bg-indigo-100 text-indigo-700" },
];

export default function TransparenciaDestaque({ onNavigate }) {
  const card = "group flex flex-col gap-3 p-5 rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-institucional/30 transition-all text-left w-full h-full focus-visible:ring-2 focus-visible:ring-institucional";
  const inner = (i) => (
    <>
      <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${i.cor}`}>
        <i.icon className="w-6 h-6" aria-hidden="true" />
      </span>
      <span className="flex-1">
        <span className="block text-base font-semibold text-gray-900">{i.titulo}</span>
        <span className="block text-sm text-gray-600 mt-1">{i.desc}</span>
      </span>
      <span className="inline-flex items-center gap-1 text-sm font-medium text-institucional">
        Acessar <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </>
  );
  return (
    <section id="transparencia" aria-labelledby="titulo-transp" className="scroll-mt-40 rounded-3xl bg-institucional-soft p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-institucional text-white"><FileBarChart className="w-5 h-5" aria-hidden="true" /></span>
        <div>
          <h2 id="titulo-transp" className="text-2xl font-bold text-gray-900">Transparência</h2>
          <p className="text-sm text-gray-600">Informações públicas organizadas por assunto.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ITENS.map((i) => i.href
          ? <a key={i.titulo} href={i.href} target="_blank" rel="noopener noreferrer" className={card}>{inner(i)}</a>
          : i.to
          ? <Link key={i.titulo} to={i.to} className={card}>{inner(i)}</Link>
          : <button key={i.titulo} type="button" onClick={() => onNavigate?.(i.tab)} className={card}>{inner(i)}</button>)}
      </div>
      <p className="flex items-start gap-2 text-xs text-gray-600 mt-5">
        <Info className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
        Contratos, licitações e despesas são publicados no Portal da Transparência oficial do Município, acessível pelo topo desta página.
      </p>
    </section>
  );
}