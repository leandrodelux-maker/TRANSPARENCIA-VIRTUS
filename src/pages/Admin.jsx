import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Activity, BarChart3, Bell, Building2, CalendarDays, Car, ChevronRight, ClipboardList, ExternalLink, FileSearch, FileText,
  Globe, Landmark, Layers, Library, LogOut, MapPin, Menu, MessageSquare, PanelLeftClose, PanelLeftOpen, Pill, Search, Settings,
  Shield, ShieldCheck, User, Users, UsersRound, Wrench, ArrowLeftRight, LayoutDashboard,
} from "lucide-react";
import Dashboard from "../components/admin/Dashboard";
import AdminUnidades from "../components/admin/AdminUnidades";
import AdminFuncionarios from "../components/admin/AdminFuncionarios";
import AdminVeiculos from "../components/admin/AdminVeiculos";
import AdminViagens from "../components/admin/AdminViagens";
import AdminEscalas from "../components/admin/AdminEscalas";
import AdminMedicamentos from "../components/admin/AdminMedicamentos";
import AdminMovimentacoes from "../components/admin/AdminMovimentacoes";
import ConsultaMedicamentos from "../components/admin/ConsultaMedicamentos";
import AdminFinalidades from "../components/admin/AdminFinalidades";
import AdminManutencoes from "../components/admin/AdminManutencoes";
import AdminUsuarios from "../components/admin/AdminUsuarios";
import AdminPerfis from "../components/admin/AdminPerfis";
import AdminAuditoria from "../components/admin/AdminAuditoria";
import AdminRelatorios from "../components/admin/AdminRelatorios";
import RelatoriosMedicamentos from "../components/admin/RelatoriosMedicamentos";
import AdminConfiguracaoTransparencia from "../components/admin/AdminConfiguracaoTransparencia";
import PerfilUsuario from "../components/admin/PerfilUsuario";
import AdminOuvidoria from "../components/admin/AdminOuvidoria";
import AdminPaginas from "../components/admin/AdminPaginas";
import AdminDocumentosSaude from "@/components/admin/AdminDocumentosSaude";
import AdminConselho from "@/components/admin/AdminConselho";
import AdminTransparenciaFMS from "@/components/admin/AdminTransparenciaFMS";
import CalendarioIntegrado from "../components/admin/calendario/CalendarioIntegrado";
import PesquisaGlobal from "../components/transparencia/PesquisaGlobal";
import { TODOS_ITENS } from "@/lib/transparenciaCatalogo";

const lista = (p) => (Array.isArray(p) ? p : p?.items || []);
const ler = (k, padrao) => { try { return localStorage.getItem(k) ?? padrao; } catch { return padrao; } };
const gravar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };

// Grupos e módulos do painel. `acesso` recebe o helper de permissão; `badge` é a chave do contador.
const GRUPOS = [
  { id: "geral", rotulo: "Visão geral", modulos: [
    { id: "dashboard", rotulo: "Painel de controle", icon: LayoutDashboard, desc: "Resumo da rede municipal de saúde.", acesso: (h) => h("dashboard") },
    { id: "calendario", rotulo: "Calendário", icon: CalendarDays, desc: "Escalas e viagens num só calendário.", acesso: (h) => h("escalas") || h("viagens") },
    { id: "relatorios", rotulo: "Relatórios", icon: BarChart3, desc: "Relatórios gerenciais em PDF e planilha.", acesso: (h) => h("unidades") || h("veiculos") || h("medicamentos") },
  ] },
  { id: "rede", rotulo: "Rede de saúde", modulos: [
    { id: "unidades", rotulo: "Unidades", icon: Building2, desc: "Unidades de saúde, endereços e horários.", acesso: (h) => h("unidades") },
    { id: "funcionarios", rotulo: "Funcionários", icon: Users, desc: "Profissionais da rede e suas lotações.", acesso: (h) => h("funcionarios") },
    { id: "escalas", rotulo: "Escalas e plantões", icon: ClipboardList, desc: "Escalas mensais e plantões das unidades.", acesso: (h) => h("escalas") },
  ] },
  { id: "farmacia", rotulo: "Farmácia", modulos: [
    { id: "medicamentos", rotulo: "Medicamentos", icon: Pill, desc: "Cadastro e estoque da Farmácia Básica.", acesso: (h) => h("medicamentos"), badge: "farmacia" },
    { id: "movimentacoes", rotulo: "Movimentações", icon: ArrowLeftRight, desc: "Entradas, saídas e dispensações.", acesso: (h) => h("movimentacoes") },
    { id: "consulta-medicamentos", rotulo: "Consulta rápida", icon: FileSearch, desc: "Busca de medicamentos e disponibilidade.", acesso: (h) => h("medicamentos") },
    { id: "relatorios-medicamentos", rotulo: "Relatórios da farmácia", icon: BarChart3, desc: "Consumo, vencimentos e estoque.", acesso: (h) => h("medicamentos") },
  ] },
  { id: "frota", rotulo: "Frota", modulos: [
    { id: "veiculos", rotulo: "Veículos", icon: Car, desc: "Frota da Secretaria de Saúde.", acesso: (h) => h("veiculos") },
    { id: "viagens", rotulo: "Viagens", icon: MapPin, desc: "Agenda de viagens e transporte de pacientes.", acesso: (h) => h("viagens") },
    { id: "finalidades", rotulo: "Finalidades", icon: Layers, desc: "Motivos de viagem.", acesso: (h) => h("finalidades") },
    { id: "manutencoes", rotulo: "Manutenções", icon: Wrench, desc: "Revisões, consertos e custos da frota.", acesso: (h) => h("manutencoes") },
  ] },
  { id: "portal", rotulo: "Portal e transparência", modulos: [
    { id: "transparencia-fms", rotulo: "Transparência FMS", icon: Landmark, desc: "Receitas, despesas, licitações, contratos, servidores e planos.", acesso: (h, admin) => admin },
    { id: "documentos", rotulo: "Documentos da Saúde", icon: Library, desc: "Leis, portarias, POPs, normas e protocolos, projetos e laudos.", acesso: (h, admin) => admin },
    { id: "conselho", rotulo: "Conselho de Saúde", icon: UsersRound, desc: "Membros, reuniões, contatos e documentos do Conselho.", acesso: (h, admin) => admin },
    { id: "paginas", rotulo: "Páginas do site", icon: Globe, desc: "Páginas de conteúdo do portal.", acesso: (h, admin) => admin },
    { id: "config-transparencia", rotulo: "Aparência do portal", icon: Settings, desc: "Logo, cores, títulos e botões do portal.", acesso: (h, admin) => admin },
  ] },
  { id: "atendimento", rotulo: "Atendimento", modulos: [
    { id: "ouvidoria", rotulo: "Ouvidoria", icon: MessageSquare, desc: "Manifestações e pedidos de informação.", acesso: () => true, badge: "ouvidoria" },
  ] },
  { id: "admin", rotulo: "Administração", modulos: [
    { id: "usuarios", rotulo: "Usuários", icon: Users, desc: "Acessos, aprovações e convites.", acesso: (h, admin) => admin },
    { id: "perfis", rotulo: "Perfis de acesso", icon: ShieldCheck, desc: "Módulos liberados para cada perfil.", acesso: (h, admin) => admin },
    { id: "auditoria", rotulo: "Auditoria", icon: Activity, desc: "Quem fez o quê, e quando.", acesso: (h, admin) => admin },
  ] },
];

const saudacao = () => { const h = new Date().getHours(); return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };

function Marca({ recolhido }) {
  return (
    <div className={`flex items-center gap-3 ${recolhido ? "justify-center" : ""}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 shadow-lg shrink-0"><Shield className="h-5 w-5 text-gray-900" /></span>
      {!recolhido && (
        <span className="min-w-0">
          <span className="block text-[15px] font-bold text-white leading-tight truncate">Painel Administrativo</span>
          <span className="block text-xs text-teal-200 leading-tight truncate">Secretaria de Saúde de Moiporá</span>
        </span>
      )}
    </div>
  );
}

function Navegacao({ grupos, aba, ir, contadores, recolhido }) {
  return (
    <nav className="space-y-5" aria-label="Módulos do painel">
      {grupos.map((g) => (
        <div key={g.id}>
          {recolhido ? <div className="mx-auto mb-2 h-px w-6 bg-white/15" aria-hidden="true" />
            : <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-200/70">{g.rotulo}</p>}
          <ul className="space-y-0.5">
            {g.modulos.map((m) => {
              const ativo = aba === m.id;
              const n = m.badge ? contadores[m.badge] : 0;
              return (
                <li key={m.id}>
                  <button type="button" onClick={() => ir(m.id)} aria-current={ativo ? "page" : undefined} title={recolhido ? m.rotulo : undefined}
                    className={`group relative w-full flex items-center gap-3 rounded-xl text-sm transition ${recolhido ? "justify-center h-11" : "px-3 h-10"} ${
                      ativo ? "bg-white text-institucional font-semibold shadow-lg shadow-black/20" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>
                    <m.icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                    {!recolhido && <span className="flex-1 min-w-0 truncate text-left">{m.rotulo}</span>}
                    {n > 0 && (recolhido
                      ? <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-amber-400" aria-label={`${n} pendências`} />
                      : <span className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center ${ativo ? "bg-amber-400 text-gray-900" : "bg-amber-400/90 text-gray-900"}`}>{n}</span>)}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default function Admin() {
  const [user, setUser] = useState(null);
  const [params, setParams] = useSearchParams();
  const [perfilOpen, setPerfilOpen] = useState(false);
  const [pesquisaOpen, setPesquisaOpen] = useState(false);
  const [comandoOpen, setComandoOpen] = useState(false);
  const [menuMovel, setMenuMovel] = useState(false);
  const [recolhido, setRecolhido] = useState(() => ler("admin-menu-recolhido", "0") === "1");
  const aba = params.get("aba") || "dashboard";
  const itemTransparencia = params.get("item") || undefined;

  const { data: medicamentos = [] } = useQuery({ queryKey: ["medicamentos"], queryFn: () => base44.entities.Medicamento.filter({ ativo: true }), enabled: !!user });
  const { data: manifestacoes = [] } = useQuery({
    queryKey: ["manifestacoes-pendentes"], enabled: !!user, staleTime: 60 * 1000,
    queryFn: async () => lista(await base44.entities.Manifestacao.filter({ status: "pendente" }, { limit: 200 })).filter(Boolean),
  });
  const contadores = useMemo(() => ({
    farmacia: lista(medicamentos).filter((m) => m.estoque_atual === 0 || (m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0))).length,
    ouvidoria: manifestacoes.length,
  }), [medicamentos, manifestacoes]);

  useEffect(() => {
    (async () => {
      try {
        if (!(await base44.auth.isAuthenticated())) { window.location.href = "/login"; return; }
        const atual = await base44.auth.me();
        if (atual.status_aprovacao === "rejeitado" || atual.status_aprovacao === "pendente") { window.location.href = "/"; return; }
        setUser(atual);
      } catch { window.location.href = "/login"; }
    })();
  }, []);

  useEffect(() => {
    const atalho = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setComandoOpen((v) => !v); } };
    window.addEventListener("keydown", atalho);
    return () => window.removeEventListener("keydown", atalho);
  }, []);

  const admin = user?.role === "admin";
  const hasAccess = (modulo) => !!user && (admin || (user.modulos_permitidos || []).includes(modulo));
  const canEdit = !!user && (admin || user.pode_editar === true);
  const grupos = useMemo(
    () => GRUPOS.map((g) => ({ ...g, modulos: g.modulos.filter((m) => m.acesso(hasAccess, admin)) })).filter((g) => g.modulos.length),
    [user],  
  );
  const modulos = grupos.flatMap((g) => g.modulos.map((m) => ({ ...m, grupo: g })));
  const atual = modulos.find((m) => m.id === aba) || modulos[0];

  const ir = (id, extra = {}) => {
    setParams(id === "dashboard" && !Object.keys(extra).length ? {} : { aba: id, ...extra });
    setMenuMovel(false);
    window.scrollTo({ top: 0 });
  };
  const alternarMenu = () => setRecolhido((v) => { gravar("admin-menu-recolhido", v ? "0" : "1"); return !v; });

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-3 text-gray-500"><span className="w-10 h-10 rounded-full border-4 border-institucional/20 border-t-institucional animate-spin" />Carregando o painel...</div>
      </div>
    );
  }
  if (user.ativo === false) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
        <Card className="p-8 text-center max-w-md">
          <Shield className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Conta inativa</h2>
          <p className="text-gray-600">Sua conta foi desativada. Entre em contato com o administrador.</p>
        </Card>
      </div>
    );
  }

  const conteudo = {
    dashboard: () => <Dashboard />,
    calendario: () => <CalendarioIntegrado />,
    relatorios: () => <AdminRelatorios user={user} hasAccess={hasAccess} />,
    unidades: () => <AdminUnidades canEdit={canEdit} />,
    funcionarios: () => <AdminFuncionarios canEdit={canEdit} />,
    escalas: () => <AdminEscalas canEdit={canEdit} />,
    medicamentos: () => <AdminMedicamentos canEdit={canEdit} />,
    movimentacoes: () => <AdminMovimentacoes canEdit={canEdit} />,
    "consulta-medicamentos": () => <ConsultaMedicamentos />,
    "relatorios-medicamentos": () => <RelatoriosMedicamentos />,
    veiculos: () => <AdminVeiculos canEdit={canEdit} />,
    viagens: () => <AdminViagens canEdit={canEdit} />,
    finalidades: () => <AdminFinalidades canEdit={canEdit} />,
    manutencoes: () => <AdminManutencoes canEdit={canEdit} />,
    "transparencia-fms": () => <AdminTransparenciaFMS inicial={itemTransparencia} onIrPara={(tab) => ir(tab)} />,
    documentos: () => <AdminDocumentosSaude />,
    conselho: () => <AdminConselho />,
    paginas: () => <AdminPaginas canEdit />,
    "config-transparencia": () => <AdminConfiguracaoTransparencia />,
    ouvidoria: () => <AdminOuvidoria canEdit={canEdit} />,
    usuarios: () => <AdminUsuarios currentUser={user} />,
    perfis: () => <AdminPerfis />,
    auditoria: () => <AdminAuditoria />,
  };
  const primeiroNome = (user.full_name || "").split(" ")[0];

  const lateral = (rec) => (
    <div className="h-full flex flex-col bg-portal-hero">
      <div className={`h-[72px] flex items-center border-b border-white/10 ${rec ? "justify-center px-2" : "px-5"}`}><Marca recolhido={rec} /></div>
      <div className={`py-4 ${rec ? "px-2" : "px-3"}`}>
        <button type="button" onClick={() => setComandoOpen(true)} title={rec ? "Ir para... (Ctrl+K)" : undefined}
          className={`w-full flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white/80 text-sm transition ${rec ? "justify-center h-11" : "px-3 h-10"}`}>
          <Search className="w-4 h-4 shrink-0" />
          {!rec && <><span className="flex-1 text-left">Ir para...</span><kbd className="text-[10px] font-semibold bg-white/10 rounded px-1.5 py-0.5">Ctrl K</kbd></>}
        </button>
      </div>
      <div className={`flex-1 overflow-y-auto pb-4 ${rec ? "px-2" : "px-3"}`}>
        <Navegacao grupos={grupos} aba={atual?.id} ir={ir} contadores={contadores} recolhido={rec} />
      </div>
      <div className={`border-t border-white/10 p-3 ${rec ? "flex justify-center" : ""}`}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={`flex items-center gap-3 rounded-xl hover:bg-white/10 transition ${rec ? "p-1" : "w-full p-2"}`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-gray-900 font-bold text-sm shrink-0">{user.full_name?.charAt(0)?.toUpperCase() || "U"}</span>
              {!rec && (
                <span className="flex-1 min-w-0 text-left">
                  <span className="block text-sm font-semibold text-white truncate">{user.full_name}</span>
                  <span className="block text-xs text-teal-200 truncate">{admin ? "Administrador" : "Usuário"}</span>
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-52">
            <DropdownMenuItem onClick={() => setPerfilOpen(true)}><User className="w-4 h-4 mr-2" />Meu perfil</DropdownMenuItem>
            <DropdownMenuItem asChild><a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink className="w-4 h-4 mr-2" />Ver o portal</a></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => base44.auth.logout()}><LogOut className="w-4 h-4 mr-2" />Sair</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      <aside className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-[width] duration-200 ${recolhido ? "w-[76px]" : "w-72"}`}>{lateral(recolhido)}</aside>

      <Sheet open={menuMovel} onOpenChange={setMenuMovel}>
        <SheetContent side="left" className="p-0 w-[300px] border-0 [&>button:first-child]:text-white">
          <SheetTitle className="sr-only">Menu do painel</SheetTitle>
          <SheetDescription className="sr-only">Módulos do painel administrativo</SheetDescription>
          {lateral(false)}
        </SheetContent>
      </Sheet>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-40 h-[72px] bg-white/85 backdrop-blur border-b border-gray-200 flex items-center gap-3 px-4 sm:px-6">
          <button type="button" className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-xl hover:bg-gray-100" onClick={() => setMenuMovel(true)} aria-label="Abrir menu"><Menu className="w-5 h-5" /></button>
          <button type="button" className="hidden lg:inline-flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100" onClick={alternarMenu} aria-label={recolhido ? "Expandir menu" : "Recolher menu"}>
            {recolhido ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
          </button>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 text-xs text-gray-500 truncate">{atual?.grupo.rotulo}<ChevronRight className="w-3 h-3" />{atual?.rotulo}</p>
            <p className="text-base font-bold text-gray-900 truncate">{atual?.id === "dashboard" ? `${saudacao()}, ${primeiroNome}` : atual?.rotulo}</p>
          </div>
          <button type="button" onClick={() => setPesquisaOpen(true)} className="hidden md:inline-flex items-center gap-2 h-10 px-3 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
            <FileSearch className="w-4 h-4" />Pesquisar nos dados
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="relative h-10 w-10 inline-flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-600" aria-label="Pendências">
                <Bell className="w-5 h-5" />
                {contadores.farmacia + contadores.ouvidoria > 0 && <span className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold inline-flex items-center justify-center">{contadores.farmacia + contadores.ouvidoria}</span>}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 p-2">
              <p className="px-2 py-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">Pendências</p>
              {contadores.farmacia + contadores.ouvidoria === 0 && <p className="px-2 py-3 text-sm text-gray-500">Tudo em dia por aqui.</p>}
              {contadores.farmacia > 0 && hasAccess("medicamentos") && (
                <DropdownMenuItem onClick={() => ir("medicamentos")} className="gap-3 py-2.5"><Pill className="w-4 h-4 text-amber-600" /><span className="flex-1">{contadores.farmacia} medicamentos com estoque baixo ou zerado</span></DropdownMenuItem>
              )}
              {contadores.ouvidoria > 0 && (
                <DropdownMenuItem onClick={() => ir("ouvidoria")} className="gap-3 py-2.5"><MessageSquare className="w-4 h-4 text-sky-600" /><span className="flex-1">{contadores.ouvidoria} manifestações aguardando resposta</span></DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <a href="/" target="_blank" rel="noopener noreferrer" className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-institucional text-white text-sm font-semibold hover:opacity-90">
            <ExternalLink className="w-4 h-4" />Ver portal
          </a>
        </header>

        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
          {atual ? <div key={atual.id}>{conteudo[atual.id]?.()}</div> : <p className="text-center text-gray-500 py-20">Seu usuário ainda não tem módulos liberados.</p>}
        </main>
      </div>

      <PerfilUsuario user={user} open={perfilOpen} onClose={() => setPerfilOpen(false)} />
      <PesquisaGlobal isOpen={pesquisaOpen} onClose={() => setPesquisaOpen(false)} onNavigate={(tab) => ir(tab)} />

      <CommandDialog open={comandoOpen} onOpenChange={setComandoOpen}>
        <CommandInput placeholder="Ir para um módulo ou item da transparência..." />
        <CommandList>
          <CommandEmpty>Nada encontrado.</CommandEmpty>
          {grupos.map((g) => (
            <CommandGroup key={g.id} heading={g.rotulo}>
              {g.modulos.map((m) => (
                <CommandItem key={m.id} value={`${m.rotulo} ${m.desc} ${g.rotulo}`} onSelect={() => { setComandoOpen(false); ir(m.id); }}>
                  <m.icon className="mr-2" /><span className="flex-1">{m.rotulo}</span><span className="text-xs text-gray-400 hidden sm:inline">{m.desc}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
          {admin && (
            <CommandGroup heading="Publicar na transparência">
              {TODOS_ITENS.filter((i) => i.tipo === "dados" || i.tipo === "documentos").map((i) => (
                <CommandItem key={i.slug} value={`publicar ${i.label} ${i.tema.label} ${i.keywords || ""}`} onSelect={() => { setComandoOpen(false); ir("transparencia-fms", { item: i.slug }); }}>
                  <FileText className="mr-2" style={{ color: i.tema.color }} /><span className="flex-1">{i.label}</span><span className="text-xs text-gray-400">{i.tema.menu}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          <CommandGroup heading="Ações">
            <CommandItem value="pesquisar dados pesquisa global" onSelect={() => { setComandoOpen(false); setPesquisaOpen(true); }}><FileSearch className="mr-2" />Pesquisar nos dados</CommandItem>
            <CommandItem value="ver portal site público" onSelect={() => { setComandoOpen(false); window.open("/", "_blank"); }}><ExternalLink className="mr-2" />Abrir o portal público</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}
