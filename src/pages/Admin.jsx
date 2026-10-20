import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Building2, Users, Car, Calendar, Pill, Shield, Bell, Activity, MapPin, Package, User, LogOut, FileText, ChevronDown, Settings, MessageSquare, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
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
import AdminDocumentos from "@/components/admin/AdminDocumentos";
import AdminConselho from "@/components/admin/AdminConselho";
import CalendarioIntegrado from "../components/admin/calendario/CalendarioIntegrado";
import PesquisaGlobal from "../components/transparencia/PesquisaGlobal";

export default function Admin() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [perfilOpen, setPerfilOpen] = useState(false);
  const [pesquisaOpen, setPesquisaOpen] = useState(false);

  const { data: medicamentos = [] } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.filter({ ativo: true }),
  });

  const alertasFarmacia = React.useMemo(() => {
    const estoqueZerado = medicamentos.filter(m => m.estoque_atual === 0).length;
    const estoqueBaixo = medicamentos.filter(
      m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0)
    ).length;
    return estoqueZerado + estoqueBaixo;
  }, [medicamentos]);

  useEffect(() => {
    async function loadUser() {
      try {
        const isAuthenticated = await base44.auth.isAuthenticated();
        if (!isAuthenticated) {
          window.location.href = "/login";
          return;
        }

        const currentUser = await base44.auth.me();
        
        // Verificar se o usuário tem status_aprovacao = "aprovado" OU se não tem esse campo (usuários antigos)
        if (currentUser.status_aprovacao === "rejeitado" || currentUser.status_aprovacao === "pendente") {
          window.location.href = "/";
          return;
        }

        // Verificar se está ativo
        if (currentUser.ativo === false) {
          setUser(currentUser);
          return;
        }

        setUser(currentUser);
      } catch (error) {
        window.location.href = "/login";
      }
    }
    loadUser();
  }, []);

  const hasAccess = (modulo) => {
    if (!user) return false;
    if (user.role === "admin") return true;
    
    const modulosPermitidos = user.modulos_permitidos || [];
    return modulosPermitidos.includes(modulo);
  };

  const canEdit = () => {
    if (!user) return false;
    return user.role === "admin" || user.pode_editar === true;
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Carregando...</p>
      </div>
    );
  }

  if (user.ativo === false) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <Shield className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Conta Inativa</h2>
          <p className="text-gray-600">
            Sua conta foi desativada. Entre em contato com o administrador.
          </p>
        </Card>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-portal-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 shadow-lg shrink-0">
                <Shield className="h-5 w-5 text-gray-900" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-bold text-white leading-tight truncate">
                  Painel Administrativo
                </h1>
                <p className="text-xs text-teal-200 leading-tight truncate">
                  Secretaria de Saúde de Moiporá
                </p>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 rounded-full pl-1.5 pr-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/15 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white [&_p]:!text-white [&_p+p]:!text-teal-200">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-gray-900 font-bold text-sm shrink-0">
                    {user.full_name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      {user.full_name}
                    </p>
                    <p className="text-xs text-gray-500 leading-tight">
                      {user.role === "admin" ? "Administrador" : "Usuário"}
                    </p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => setPerfilOpen(true)}>
                  <User className="w-4 h-4 mr-2" />
                  Meu Perfil
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => base44.auth.logout()}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="bg-portal-hero h-14" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <PerfilUsuario user={user} open={perfilOpen} onClose={() => setPerfilOpen(false)} />
        
        <PesquisaGlobal 
          isOpen={pesquisaOpen}
          onClose={() => setPesquisaOpen(false)}
          onNavigate={(tab) => setActiveTab(tab)}
        />
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <nav className="-mt-14 mb-8 bg-white rounded-2xl border border-gray-100 shadow-xl shadow-black/5 p-2 relative z-40 overflow-x-auto" aria-label="Navegação principal">
            <div className="flex flex-wrap items-center gap-0.5 min-w-min">
              {/* Pesquisa Global */}
              <button
                onClick={() => setPesquisaOpen(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-1 shrink-0"
                aria-label="Pesquisar"
              >
                <Search className="w-4 h-4" />
                <span className="hidden lg:inline">Pesquisar</span>
              </button>

              <div className="w-px h-6 bg-gray-200 mx-1 hidden sm:block" />

              {/* Dashboard */}
              {hasAccess("dashboard") && (
                <button
                  onClick={() => setActiveTab("dashboard")}
                  className={`flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors ${
                    activeTab === "dashboard"
                      ? "bg-institucional text-white font-medium shadow-md"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-1 shrink-0"
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </button>
              )}

              {/* Relatórios */}
              {(hasAccess("unidades") || hasAccess("veiculos") || hasAccess("medicamentos")) && (
                <button
                  onClick={() => setActiveTab("relatorios")}
                  className={`flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors ${
                    activeTab === "relatorios"
                      ? "bg-institucional text-white font-medium shadow-md"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-1 shrink-0"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Relatórios</span>
                </button>
              )}

              {(hasAccess("escalas") || hasAccess("viagens")) && (
                <button
                  onClick={() => setActiveTab("calendario")}
                  className={`flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors shrink-0 ${
                    activeTab === "calendario" ? "bg-institucional text-white font-medium shadow-md" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span className="hidden sm:inline">Calendário</span>
                </button>
              )}

              {/* Gestão de Unidades */}
              {(hasAccess("unidades") || hasAccess("funcionarios") || hasAccess("escalas")) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className={`flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors ${
                      ["unidades", "funcionarios", "escalas"].includes(activeTab)
                        ? "bg-institucional text-white font-medium shadow-md"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-1 shrink-0"
                    }`}>
                      <Building2 className="w-4 h-4" />
                      <span className="hidden sm:inline">Unidades</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {hasAccess("unidades") && (
                      <DropdownMenuItem onClick={() => setActiveTab("unidades")}>
                        <Building2 className="w-4 h-4 mr-2" />
                        Unidades
                      </DropdownMenuItem>
                    )}
                    {hasAccess("funcionarios") && (
                      <DropdownMenuItem onClick={() => setActiveTab("funcionarios")}>
                        <Users className="w-4 h-4 mr-2" />
                        Funcionários
                      </DropdownMenuItem>
                    )}
                    {hasAccess("escalas") && (
                      <DropdownMenuItem onClick={() => setActiveTab("escalas")}>
                        <Calendar className="w-4 h-4 mr-2" />
                        Escalas
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* Gestão de Frotas */}
              {(hasAccess("veiculos") || hasAccess("viagens") || hasAccess("finalidades") || hasAccess("manutencoes")) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className={`flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors ${
                      ["veiculos", "viagens", "finalidades", "manutencoes"].includes(activeTab)
                        ? "bg-institucional text-white font-medium shadow-md"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-1 shrink-0"
                    }`}>
                      <Car className="w-4 h-4" />
                      <span className="hidden sm:inline">Frotas</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {hasAccess("veiculos") && (
                      <DropdownMenuItem onClick={() => setActiveTab("veiculos")}>
                        <Car className="w-4 h-4 mr-2" />
                        Veículos
                      </DropdownMenuItem>
                    )}
                    {hasAccess("viagens") && (
                      <DropdownMenuItem onClick={() => setActiveTab("viagens")}>
                        <MapPin className="w-4 h-4 mr-2" />
                        Viagens
                      </DropdownMenuItem>
                    )}
                    {hasAccess("finalidades") && (
                      <DropdownMenuItem onClick={() => setActiveTab("finalidades")}>
                        <FileText className="w-4 h-4 mr-2" />
                        Finalidades
                      </DropdownMenuItem>
                    )}
                    {hasAccess("manutencoes") && (
                      <DropdownMenuItem onClick={() => setActiveTab("manutencoes")}>
                        <Activity className="w-4 h-4 mr-2" />
                        Manutenções
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* Gestão Farmacêutica */}
              {(hasAccess("medicamentos") || hasAccess("movimentacoes")) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className={`flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors relative ${
                      ["medicamentos", "movimentacoes", "consulta-medicamentos", "relatorios-medicamentos"].includes(activeTab)
                        ? "bg-institucional text-white font-medium shadow-md"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-1 shrink-0"
                    }`}>
                      <Pill className="w-4 h-4" />
                      <span className="hidden sm:inline">Farmácia</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                      {alertasFarmacia > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-semibold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                          {alertasFarmacia}
                        </span>
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {hasAccess("medicamentos") && (
                      <DropdownMenuItem onClick={() => setActiveTab("medicamentos")}>
                        <Pill className="w-4 h-4 mr-2" />
                        Medicamentos
                      </DropdownMenuItem>
                    )}
                    {hasAccess("movimentacoes") && (
                      <DropdownMenuItem onClick={() => setActiveTab("movimentacoes")}>
                        <Package className="w-4 h-4 mr-2" />
                        Movimentações
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => setActiveTab("consulta-medicamentos")}>
                      <Search className="w-4 h-4 mr-2" />
                      Consulta Medicamentos
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setActiveTab("relatorios-medicamentos")}>
                      <FileText className="w-4 h-4 mr-2" />
                      Relatórios Medicamentos
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* Ouvidoria */}
              <button
                onClick={() => setActiveTab("ouvidoria")}
                className={`flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors ${
                  activeTab === "ouvidoria"
                    ? "bg-institucional text-white font-medium shadow-md"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-1 shrink-0"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span className="hidden sm:inline">Ouvidoria</span>
              </button>

              {/* Admin */}
              {user?.role === "admin" && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className={`flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors ${
                      ["usuarios", "perfis", "auditoria", "config-transparencia", "paginas", "documentos", "conselho"].includes(activeTab)
                        ? "bg-institucional text-white font-medium shadow-md"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-1 shrink-0"
                    }`}>
                      <Shield className="w-4 h-4" />
                      <span className="hidden sm:inline">Admin</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setActiveTab("usuarios")}>
                      <Users className="w-4 h-4 mr-2" />
                      Usuários
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setActiveTab("perfis")}>
                      <Shield className="w-4 h-4 mr-2" />
                      Perfis
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setActiveTab("auditoria")}>
                      <FileText className="w-4 h-4 mr-2" />
                      Auditoria
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setActiveTab("config-transparencia")}>
                      <Settings className="w-4 h-4 mr-2" />
                      Config. Transparência
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setActiveTab("paginas")}>
                      <FileText className="w-4 h-4 mr-2" />
                      Páginas CMS
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setActiveTab("documentos")}>
                      <FileText className="w-4 h-4 mr-2" />
                      Documentos e Publicações
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setActiveTab("conselho")}>
                      <Users className="w-4 h-4 mr-2" />
                      Conselho de Saúde
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </nav>

          {hasAccess("dashboard") && (
            <TabsContent value="dashboard">
              <Dashboard />
            </TabsContent>
          )}

          {hasAccess("unidades") && (
            <TabsContent value="unidades">
              <AdminUnidades canEdit={canEdit()} />
            </TabsContent>
          )}

          {hasAccess("funcionarios") && (
            <TabsContent value="funcionarios">
              <AdminFuncionarios canEdit={canEdit()} />
            </TabsContent>
          )}

          {hasAccess("veiculos") && (
            <TabsContent value="veiculos">
              <AdminVeiculos canEdit={canEdit()} />
            </TabsContent>
          )}

          {hasAccess("viagens") && (
            <TabsContent value="viagens">
              <AdminViagens canEdit={canEdit()} />
            </TabsContent>
          )}

          {(hasAccess("escalas") || hasAccess("viagens")) && (
            <TabsContent value="calendario">
              <CalendarioIntegrado />
            </TabsContent>
          )}

          {hasAccess("finalidades") && (
            <TabsContent value="finalidades">
              <AdminFinalidades canEdit={canEdit()} />
            </TabsContent>
          )}

          {hasAccess("manutencoes") && (
            <TabsContent value="manutencoes">
              <AdminManutencoes canEdit={canEdit()} />
            </TabsContent>
          )}

          {user?.role === "admin" && (
            <>
              <TabsContent value="perfis">
                <AdminPerfis />
              </TabsContent>
              <TabsContent value="usuarios">
                <AdminUsuarios currentUser={user} />
              </TabsContent>
              <TabsContent value="auditoria">
                <AdminAuditoria />
              </TabsContent>
              <TabsContent value="config-transparencia">
                <AdminConfiguracaoTransparencia />
              </TabsContent>
              <TabsContent value="paginas">
                <AdminPaginas canEdit={true} />
              </TabsContent>
              <TabsContent value="documentos">
                <AdminDocumentos />
              </TabsContent>
              <TabsContent value="conselho">
                <AdminConselho />
              </TabsContent>
            </>
          )}

          {hasAccess("escalas") && (
            <TabsContent value="escalas">
              <AdminEscalas canEdit={canEdit()} />
            </TabsContent>
          )}

          {hasAccess("medicamentos") && (
            <TabsContent value="medicamentos">
              <AdminMedicamentos canEdit={canEdit()} />
            </TabsContent>
          )}

          {hasAccess("movimentacoes") && (
            <TabsContent value="movimentacoes">
              <AdminMovimentacoes canEdit={canEdit()} />
            </TabsContent>
          )}

          <TabsContent value="consulta-medicamentos">
            <ConsultaMedicamentos />
          </TabsContent>

          <TabsContent value="relatorios-medicamentos">
            <RelatoriosMedicamentos />
          </TabsContent>

          {(hasAccess("unidades") || hasAccess("veiculos") || hasAccess("medicamentos")) && (
            <TabsContent value="relatorios">
              <AdminRelatorios user={user} hasAccess={hasAccess} />
            </TabsContent>
          )}

          <TabsContent value="ouvidoria">
            <AdminOuvidoria canEdit={canEdit()} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}