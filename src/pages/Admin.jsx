import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Users, Car, Calendar, Pill, Shield, Bell, Activity, MapPin, Package, User, LogOut, FileText } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import Dashboard from "../components/admin/Dashboard";
import AdminUnidades from "../components/admin/AdminUnidades";
import AdminFuncionarios from "../components/admin/AdminFuncionarios";
import AdminVeiculos from "../components/admin/AdminVeiculos";
import AdminViagens from "../components/admin/AdminViagens";
import AdminEscalas from "../components/admin/AdminEscalas";
import AdminMedicamentos from "../components/admin/AdminMedicamentos";
import AdminMovimentacoes from "../components/admin/AdminMovimentacoes";
import AdminFinalidades from "../components/admin/AdminFinalidades";
import AdminManutencoes from "../components/admin/AdminManutencoes";
import AdminUsuarios from "../components/admin/AdminUsuarios";
import AdminPerfis from "../components/admin/AdminPerfis";
import AdminAuditoria from "../components/admin/AdminAuditoria";
import PerfilUsuario from "../components/admin/PerfilUsuario";

export default function Admin() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [perfilOpen, setPerfilOpen] = useState(false);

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
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (error) {
        window.location.href = "/";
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

  if (!["admin", "custom"].includes(user.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Acesso Negado</h2>
          <p className="text-gray-600">
            Você não tem permissão para acessar esta área.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-800 text-white py-6 shadow-lg">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Painel Administrativo</h1>
              <p className="text-green-200 mt-1">
                Secretaria de Saúde de Moiporá
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm text-green-200">Bem-vindo(a),</p>
                <p className="font-semibold">{user.full_name}</p>
                <p className="text-xs text-green-300">
                  {user.role === "admin" ? "Administrador" : "Usuário"}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  onClick={() => setPerfilOpen(true)}
                >
                  <User className="w-4 h-4 mr-2" />
                  Meu Perfil
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  onClick={() => base44.auth.logout()}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <PerfilUsuario user={user} open={perfilOpen} onClose={() => setPerfilOpen(false)} />
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-13 mb-8">
            <TabsTrigger
              value="dashboard"
              disabled={!hasAccess("dashboard")}
              className="flex items-center gap-2"
            >
              <Bell className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger
              value="unidades"
              disabled={!hasAccess("unidades")}
              className="flex items-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              <span className="hidden sm:inline">Unidades</span>
            </TabsTrigger>
            <TabsTrigger
              value="funcionarios"
              disabled={!hasAccess("funcionarios")}
              className="flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Funcionários</span>
            </TabsTrigger>
            <TabsTrigger
              value="veiculos"
              disabled={!hasAccess("veiculos")}
              className="flex items-center gap-2"
            >
              <Car className="w-4 h-4" />
              <span className="hidden sm:inline">Veículos</span>
            </TabsTrigger>
            <TabsTrigger
              value="viagens"
              disabled={!hasAccess("viagens")}
              className="flex items-center gap-2"
            >
              <Car className="w-4 h-4" />
              <span className="hidden sm:inline">Viagens</span>
            </TabsTrigger>
            <TabsTrigger
              value="finalidades"
              disabled={!hasAccess("finalidades")}
              className="flex items-center gap-2"
            >
              <Car className="w-4 h-4" />
              <span className="hidden sm:inline">Finalidades</span>
            </TabsTrigger>
            <TabsTrigger
              value="manutencoes"
              disabled={!hasAccess("manutencoes")}
              className="flex items-center gap-2"
            >
              <Car className="w-4 h-4" />
              <span className="hidden sm:inline">Manutenções</span>
            </TabsTrigger>
            <TabsTrigger
              value="perfis"
              disabled={user?.role !== "admin"}
              className="flex items-center gap-2"
            >
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">Perfis</span>
            </TabsTrigger>
            <TabsTrigger
              value="usuarios"
              disabled={user?.role !== "admin"}
              className="flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Usuários</span>
            </TabsTrigger>
            <TabsTrigger
              value="auditoria"
              disabled={user?.role !== "admin"}
              className="flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Auditoria</span>
            </TabsTrigger>
            <TabsTrigger
              value="escalas"
              disabled={!hasAccess("escalas")}
              className="flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span className="hidden sm:inline">Escalas</span>
            </TabsTrigger>
            <TabsTrigger
              value="medicamentos"
              disabled={!hasAccess("medicamentos")}
              className="flex items-center gap-2 relative"
            >
              <Pill className="w-4 h-4" />
              <span className="hidden sm:inline">Medicamentos</span>
              {alertasFarmacia > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {alertasFarmacia}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="movimentacoes"
              disabled={!hasAccess("movimentacoes")}
              className="flex items-center gap-2"
            >
              <Pill className="w-4 h-4" />
              <span className="hidden sm:inline">Movimentações</span>
            </TabsTrigger>
          </TabsList>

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
        </Tabs>
      </div>
    </div>
  );
}