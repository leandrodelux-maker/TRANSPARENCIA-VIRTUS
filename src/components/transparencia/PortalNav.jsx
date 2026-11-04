import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Home, Building2, CalendarClock, Users, Pill, FileBarChart, MessageSquare, ShieldCheck, Car } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { TEMAS } from "@/lib/transparenciaCatalogo";

export const NAV_ITEMS = [
  { label: "Início", tab: "dashboard", icon: Home },
  { label: "Unidades de Saúde", tab: "unidades", icon: Building2 },
  { label: "Escalas e Plantões", tab: "escalas", icon: CalendarClock },
  { label: "Profissionais", tab: "funcionarios", icon: Users },
  { label: "Medicamentos", tab: "medicamentos", icon: Pill },
  { label: "Vigilância Sanitária", href: "https://visa.virtusgov.com.br/", icon: ShieldCheck },
  { label: "Transparência", icon: FileBarChart, children: [
    { label: "Portal da Transparência", tab: "transparencia", destaque: true },
    ...TEMAS.map((t) => ({ label: t.label, tab: "transparencia", tema: t.id, cor: t.color, icone: t.icon })),
    { label: "Profissionais da Saúde", tab: "funcionarios", icone: Users, cor: "#1C93CF" },
    { label: "Frota da Saúde", tab: "frota", icone: Car, cor: "#EA580C" },
    { label: "Acesso à Informação (e-SIC)", to: "/Ouvidoria", icone: MessageSquare, cor: "#0b4f5f" },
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
        <DropdownMenuContent align="start" className="w-80 rounded-2xl p-2">
          {item.children.map((c, n) => {
            const rotulo = (
              <span className="flex items-center gap-3 w-full text-left">
                {c.icone
                  ? <span className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: c.cor }}><c.icone className="w-4 h-4" aria-hidden="true" /></span>
                  : <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-amber-400 text-gray-900 shrink-0"><FileBarChart className="w-4 h-4" aria-hidden="true" /></span>}
                <span className={`flex-1 text-sm ${c.destaque ? "font-bold" : "font-medium"}`}>{c.label}</span>
              </span>
            );
            return (
              <React.Fragment key={c.label}>
                {n === 1 && <DropdownMenuSeparator />}
                <DropdownMenuItem asChild className="min-h-[44px] cursor-pointer rounded-xl">
                  {c.to ? <Link to={c.to}>{rotulo}</Link>
                    : onNavigate ? <button type="button" className="w-full" onClick={() => ir(c)}>{rotulo}</button>
                    : <Link to={destino(c)}>{rotulo}</Link>}
                </DropdownMenuItem>
              </React.Fragment>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  });
}