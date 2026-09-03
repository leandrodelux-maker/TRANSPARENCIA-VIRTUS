import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
          base44.auth.redirectToLogin(window.location.pathname);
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
        base44.auth.redirectToLogin(window.location.pathname);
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
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-700 shrink-0">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base font-bold text-gray-900 leading-tight truncate">
                  Painel Administrativo
                </h1>
                <p className="text-xs text-gray-500 leading-tight truncate">
                  Secretaria de Saúde de Moiporá
                </p>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-gray-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-800 font-semibold text-sm shrink-0">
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

      <div className="max-w-7xl mx-auto px-6 py-8">
        <PerfilUsuario user={user} open={perfilOpen} onClose={() => setPerfilOpen(false)} />
        
        <PesquisaGlobal 
          isOpen={pesquisaOpen}
          onClose={() => setPesquisaOpen(false)}
          onNavigate={(tab) => setActiveTab(tab)}
        />
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="mb-8 bg-white rounded-lg shadow-sm border p-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
              {/* Pesquisa Global */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPesquisaOpen(true)}
                className="flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Pesquisar
              </Button>

              {/* Dashboard */}
              {hasAccess("dashboard") && (
                <Button
                  variant={activeTab === "dashboard" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab("dashboard")}
                  className="flex items-center gap-2"
                >
                  <Bell className="w-4 h-4" />
                  Dashboard
                </Button>
              )}

              {/* Relatórios */}
              {(hasAccess("unidades") || hasAccess("veiculos") || hasAccess("medicamentos")) && (
                <Button
                  variant={activeTab === "relatorios" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab("relatorios")}
                  className="flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Relatórios
                </Button>
              )}

              {/* Gestão de Unidades */}
              {(hasAccess("unidades") || hasAccess("funcionarios") || hasAccess("escalas")) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="flex items-center gap-1">
                      <Building2 className="w-4 h-4" />
                      Gestão de Unidades
                      <ChevronDown className="w-3 h-3" />
                    </Button>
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
                    <Button variant="ghost" size="sm" className="flex items-center gap-1">
                      <Car className="w-4 h-4" />
                      Gestão de Frotas
                      <ChevronDown className="w-3 h-3" />
                    </Button>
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
                    <Button variant="ghost" size="sm" className="flex items-center gap-1 relative">
                      <Pill className="w-4 h-4" />
                      Gestão Farmacêutica
                      <ChevronDown className="w-3 h-3" />
                      {alertasFarmacia > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                          {alertasFarmacia}
                        </span>
                      )}
                    </Button>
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
              <Button
                variant={activeTab === "ouvidoria" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("ouvidoria")}
                className="flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                Ouvidoria
              </Button>

              {/* Admin */}
              {user?.role === "admin" && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="flex items-center gap-1">
                      <Shield className="w-4 h-4" />
                      Admin
                      <ChevronDown className="w-3 h-3" />
                    </Button>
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
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              </div>
            </div>
          </div>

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