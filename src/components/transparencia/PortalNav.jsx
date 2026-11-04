import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Home, Building2, CalendarClock, Users, Pill, FileBarChart, MessageSquare, ShieldCheck } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export const NAV_ITEMS = [
  { label: "Início", tab: "dashboard", icon: Home },
  { label: "Unidades de Saúde", tab: "unidades", icon: Building2 },
  { label: "Escalas e Plantões", tab: "escalas", icon: CalendarClock },
  { label: "Profissionais", tab: "funcionarios", icon: Users },
  { label: "Medicamentos", tab: "medicamentos", icon: Pill },
  { label: "Vigilância Sanitária", href: "https://visa.virtusgov.com.br/", icon: ShieldCheck },
  { label: "Transparência", icon: FileBarChart, children: [
    { label: "Portal da Transparência (FMS)", tab: "transparencia" },
    { label: "Receitas e Despesas do FMS", tab: "transparencia", item: "receitas" },
    { label: "Licitações e Contratos", tab: "transparencia", tema: "licitacoes-e-contratos" },
    { label: "Documentos: Leis, Portarias, POPs, Normas, Projetos e Laudos", tab: "transparencia", tema: "documentos" },
    { label: "Conselho de Saúde", tab: "transparencia", item: "conselho" },
    { label: "Planos de Saúde", tab: "planos" },
    { label: "Outros documentos", tab: "documentos" },
    { label: "Frota de veículos", tab: "frota" },
    { label: "Informações por assunto", tab: "dashboard", hash: "transparencia" },
    { label: "Acesso à Informação", to: "/Ouvidoria" },
  ] },
  { label: "Ouvidoria", to: "/Ouvidoria", icon: MessageSquare },
];

export default function PortalNav({ activeTab, onNavigate, onItem, vertical = false }) {
  const location = useLocation();
  const ativo = (i) => (i.tab ? i.tab === activeTab && !i.item && !i.tema && location.pathname === "/" : location.pathname === i.to);
  const destino = (i) => {
    if (i.tab === "dashboard") return "/";
    const q = new URLSearchParams({ tab: i.tab, ...(i.item ? { item: i.item } : {}), ...(i.tema ? { tema: i.tema } : {}) });
    return `/?${q}`;
  };
  const cls = (a) => vertical
    ? `w-full px-3 min-h-[48px] rounded-xl text-sm font-medium inline-flex items-center gap-3 ${a ? "bg-institucional text-white" : "text-gray-700 hover:bg-gray-100"}`
    : `px-3.5 h-10 rounded-full text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap transition-all focus-visible:ring-2 focus-visible:ring-white ${
        a ? "bg-white text-institucional shadow-md" : "text-white/85 hover:text-white hover:bg-white/10"}`;

  const ir = (i) => {
    if (i.tab && onNavigate) {
      onNavigate(i.tab, i.item ? { item: i.item } : i.tema ? { tema: i.tema } : {});
      if (i.hash) setTimeout(() => document.getElementById(i.hash)?.scrollIntoView({ behavior: "smooth" }), 150);
    }
    onItem?.();
  };
  const conteudo = (i) => <>{i.icon && <i.icon className="w-4 h-4" aria-hidden="true" />}{i.label}</>;
  const render = (i) => i.href
    ? <a key={i.label} href={i.href} target="_blank" rel="noopener noreferrer" className={cls(false)} onClick={onItem}>{conteudo(i)}</a>
    : i.to
    ? <Link key={i.label} to={i.to} className={cls(ativo(i))} onClick={onItem}>{conteudo(i)}</Link>
    : onNavigate
      ? <button key={i.label} type="button" className={cls(ativo(i))} onClick={() => ir(i)} aria-current={ativo(i) ? "page" : undefined}>{conteudo(i)}</button>
      : <Link key={i.label} to={destino(i)} className={cls(false)} onClick={onItem}>{conteudo(i)}</Link>;

  return NAV_ITEMS.map((item) => {
    if (!item.children) return render(item);
    if (vertical) return (
      <div key={item.label} className="pt-2">
        <p className="px-3 text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">{item.label}</p>
        {item.children.map(render)}
      </div>
    );
    return (
      <DropdownMenu key={item.label}>
        <DropdownMenuTrigger className={cls(item.children.some((c) => !c.hash && ativo(c)))}>
          {conteudo(item)}<ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64 rounded-xl p-1.5">
          {item.children.map((c) => (
            <DropdownMenuItem key={c.label} asChild className="min-h-[42px] cursor-pointer rounded-lg">
              {c.to ? <Link to={c.to}>{c.label}</Link>
                : onNavigate ? <button type="button" className="w-full" onClick={() => ir(c)}>{c.label}</button>
                : <Link to={destino(c)}>{c.label}</Link>}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  });
}