import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export const NAV_ITEMS = [
  { label: "Início", tab: "dashboard" },
  { label: "Unidades de Saúde", tab: "unidades" },
  { label: "Escalas e Plantões", tab: "escalas" },
  { label: "Profissionais", tab: "funcionarios" },
  { label: "Medicamentos", tab: "medicamentos" },
  { label: "Transparência", children: [
    { label: "Frota", tab: "frota" },
    { label: "Informações por assunto", tab: "dashboard", hash: "transparencia" },
    { label: "Acesso à Informação", to: "/Ouvidoria" },
  ] },
  { label: "Ouvidoria", to: "/Ouvidoria" },
];

export default function PortalNav({ activeTab, onNavigate, onItem, vertical = false }) {
  const location = useLocation();
  const ativo = (i) => (i.tab ? i.tab === activeTab && location.pathname === "/" : location.pathname === i.to);
  const cls = (a) => `px-3 min-h-[44px] rounded-lg text-sm font-medium inline-flex items-center gap-1 transition-colors focus-visible:ring-2 focus-visible:ring-institucional ${
    a ? "text-institucional bg-institucional-soft" : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"} ${vertical ? "w-full" : "whitespace-nowrap"}`;

  const ir = (i) => {
    if (i.tab && onNavigate) {
      onNavigate(i.tab);
      if (i.hash) setTimeout(() => document.getElementById(i.hash)?.scrollIntoView({ behavior: "smooth" }), 100);
    }
    onItem?.();
  };
  const render = (i) => i.to
    ? <Link key={i.label} to={i.to} className={cls(ativo(i))} onClick={onItem}>{i.label}</Link>
    : onNavigate
      ? <button key={i.label} type="button" className={cls(ativo(i))} onClick={() => ir(i)} aria-current={ativo(i) ? "page" : undefined}>{i.label}</button>
      : <Link key={i.label} to={i.tab === "dashboard" ? "/" : `/?tab=${i.tab}`} className={cls(false)} onClick={onItem}>{i.label}</Link>;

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
        <DropdownMenuTrigger className={cls(item.children.some(ativo))}>
          {item.label}<ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-60">
          {item.children.map((c) => (
            <DropdownMenuItem key={c.label} asChild className="min-h-[40px] cursor-pointer">
              {c.to ? <Link to={c.to}>{c.label}</Link> : <button type="button" className="w-full" onClick={() => ir(c)}>{c.label}</button>}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  });
}