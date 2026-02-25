import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, X, Edit, Clock, AlertCircle, Mail, Phone, Calendar, Shield } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const MODULOS_SISTEMA = [
  { id: "dashboard", nome: "Dashboard" },
  { id: "unidades", nome: "Unidades" },
  { id: "funcionarios", nome: "Funcionários" },
  { id: "veiculos", nome: "Veículos" },
  { id: "viagens", nome: "Viagens" },
  { id: "finalidades", nome: "Finalidades" },
  { id: "manutencoes", nome: "Manutenções" },
  { id: "escalas", nome: "Escalas" },
  { id: "medicamentos", nome: "Medicamentos" },
  { id: "movimentacoes", nome: "Movimentações" },
];

export default function AdminUsuarios({ currentUser }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [approvingUser, setApprovingUser] = useState(null);
  const [formData, setFormData] = useState({
    role: "custom",
    perfil_id: "",
    modulos_permitidos: [],
    pode_editar: false,
    observacoes_admin: "",
  });

  const queryClient = useQueryClient();

  const { data: usuarios = [] } = useQuery({
    queryKey: ["usuarios"],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users.sort((a, b) => {
        if (a.role === "admin" && b.role !== "admin") return -1;
        if (a.role !== "admin" && b.role === "admin") return 1;
        if (a.status_aprovacao === "pendente" && b.status_aprovacao !== "pendente") return -1;
        if (a.status_aprovacao !== "pendente" && b.status_aprovacao === "pendente") return 1;
        return a.full_name?.localeCompare(b.full_name);
      });
    },
  });

  const { data: perfis = [] } = useQuery({
    queryKey: ["perfis"],
    queryFn: () => base44.entities.PerfilUsuario.filter({ ativo: true }),
  });

  const aprovarUserMutation = useMutation({
    mutationFn: async ({ userId, data }) => {
      await base44.entities.User.update(userId, {
        ...data,
        status_aprovacao: "aprovado",
        ativo: true,
        data_aprovacao: new Date().toISOString(),
        aprovado_por: currentUser.email,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast.success("Usuário aprovado com sucesso!");
      setApproveDialogOpen(false);
      setApprovingUser(null);
    },
  });

  const rejeitarUserMutation = useMutation({
    mutationFn: async (userId) => {
      await base44.entities.User.update(userId, {
        status_aprovacao: "rejeitado",
        ativo: false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast.success("Solicitação rejeitada");
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, data }) => {
      return await base44.entities.User.update(userId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast.success("Usuário atualizado!");
      resetForm();
    },
  });

  const handleApprove = (user) => {
    setApprovingUser(user);
    setFormData({
      role: "custom",
      perfil_id: "",
      modulos_permitidos: [],
      pode_editar: false,
      observacoes_admin: "",
    });
    setApproveDialogOpen(true);
  };

  const handleReject = (userId) => {
    if (confirm("Rejeitar esta solicitação de acesso?")) {
      rejeitarUserMutation.mutate(userId);
    }
  };

  const handleSubmitApprove = (e) => {
    e.preventDefault();
    
    let finalModulos = formData.modulos_permitidos;
    if (formData.perfil_id && formData.role === "custom") {
      const perfil = perfis.find(p => p.id === formData.perfil_id);
      if (perfil) {
        finalModulos = perfil.modulos_permitidos;
        formData.pode_editar = perfil.pode_editar;
      }
    }

    aprovarUserMutation.mutate({
      userId: approvingUser.id,
      data: {
        role: formData.role,
        perfil_id: formData.perfil_id,
        modulos_permitidos: finalModulos,
        pode_editar: formData.pode_editar,
        observacoes_admin: formData.observacoes_admin,
      },
    });
  };

  const handleEdit = (user) => {
    if (user.id === currentUser?.id) {
      toast.info("Use a opção 'Meu Perfil' para editar seus próprios dados");
      return;
    }
    setEditingUser(user);
    setFormData({
      role: user.role || "custom",
      perfil_id: user.perfil_id || "",
      modulos_permitidos: user.modulos_permitidos || [],
      pode_editar: user.pode_editar || false,
      observacoes_admin: user.observacoes_admin || "",
    });
    setDialogOpen(true);
  };

  const handleSubmitEdit = (e) => {
    e.preventDefault();
    
    let finalModulos = formData.modulos_permitidos;
    if (formData.perfil_id && formData.role === "custom") {
      const perfil = perfis.find(p => p.id === formData.perfil_id);
      if (perfil) {
        finalModulos = perfil.modulos_permitidos;
        formData.pode_editar = perfil.pode_editar;
      }
    }

    updateUserMutation.mutate({
      userId: editingUser.id,
      data: {
        role: formData.role,
        perfil_id: formData.perfil_id,
        modulos_permitidos: finalModulos,
        pode_editar: formData.pode_editar,
        observacoes_admin: formData.observacoes_admin,
      },
    });
  };

  const toggleUserStatus = async (user) => {
    const novoStatus = !user.ativo;
    try {
      await base44.entities.User.update(user.id, { ativo: novoStatus });
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast.success(novoStatus ? "Usuário ativado!" : "Usuário desativado!");
    } catch (error) {
      toast.error("Erro ao alterar status: " + error.message);
    }
  };

  const resetForm = () => {
    setFormData({
      role: "custom",
      perfil_id: "",
      modulos_permitidos: [],
      pode_editar: false,
      observacoes_admin: "",
    });
    setEditingUser(null);
    setDialogOpen(false);
  };

  const handleModuloToggle = (moduloId) => {
    setFormData(prev => ({
      ...prev,
      modulos_permitidos: prev.modulos_permitidos.includes(moduloId)
        ? prev.modulos_permitidos.filter(m => m !== moduloId)
        : [...prev.modulos_permitidos, moduloId]
    }));
  };

  const usuariosPendentes = usuarios.filter(u => u.status_aprovacao === "pendente");
  const usuariosAtivos = usuarios.filter(u => {
    // Usuários sem status_aprovacao (antigos) são considerados ativos por padrão
    if (!u.status_aprovacao) return u.ativo !== false;
    // Usuários com status aprovado e ativos
    return u.status_aprovacao === "aprovado" && u.ativo !== false;
  });
  const usuariosInativos = usuarios.filter(u => u.ativo === false || u.status_aprovacao === "rejeitado");

  const getPerfilNome = (user) => {
    if (user.role === "admin") return "Administrador Total";
    if (user.perfil_id) {
      const perfil = perfis.find(p => p.id === user.perfil_id);
      return perfil?.nome || "Perfil Customizado";
    }
    return "Perfil Customizado";
  };

  const renderUserRow = (usuario, showActions = true) => (
    <TableRow key={usuario.id} className={!usuario.ativo ? "opacity-50" : ""}>
      <TableCell>
        <div>
          <p className="font-medium">{usuario.full_name}</p>
          {usuario.cargo && <p className="text-xs text-gray-500">{usuario.cargo}</p>}
          {usuario.setor && <p className="text-xs text-gray-400">{usuario.setor}</p>}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1 text-sm">
          <Mail className="w-3 h-3 text-gray-400" />
          {usuario.email}
        </div>
        {usuario.telefone && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Phone className="w-3 h-3" />
            {usuario.telefone}
          </div>
        )}
      </TableCell>
      <TableCell>
        <Badge className={
          usuario.role === "admin" 
            ? "bg-red-100 text-red-800 border-red-300"
            : perfis.find(p => p.id === usuario.perfil_id)
              ? `bg-${perfis.find(p => p.id === usuario.perfil_id)?.cor || 'blue'}-100 text-${perfis.find(p => p.id === usuario.perfil_id)?.cor || 'blue'}-800`
              : "bg-gray-100 text-gray-800"
        }>
          {getPerfilNome(usuario)}
        </Badge>
      </TableCell>
      <TableCell>
        {usuario.status_aprovacao === "pendente" && (
          <Badge className="bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            Pendente
          </Badge>
        )}
        {usuario.status_aprovacao === "aprovado" && (
          <Badge variant={usuario.ativo !== false ? "success" : "secondary"}>
            {usuario.ativo !== false ? "Ativo" : "Inativo"}
          </Badge>
        )}
        {usuario.status_aprovacao === "rejeitado" && (
          <Badge className="bg-red-100 text-red-800">Rejeitado</Badge>
        )}
      </TableCell>
      <TableCell>
        {usuario.role === "admin" ? (
          <Badge className="bg-red-50 text-red-700 border-red-200">Todos</Badge>
        ) : (
          <div className="flex flex-wrap gap-1">
            {(usuario.modulos_permitidos || []).length === 0 ? (
              <span className="text-xs text-gray-400">Nenhum</span>
            ) : (
              <>
                {usuario.modulos_permitidos.slice(0, 2).map(mod => (
                  <Badge key={mod} variant="outline" className="text-xs">
                    {MODULOS_SISTEMA.find(m => m.id === mod)?.nome}
                  </Badge>
                ))}
                {usuario.modulos_permitidos.length > 2 && (
                  <Badge variant="outline" className="text-xs">
                    +{usuario.modulos_permitidos.length - 2}
                  </Badge>
                )}
              </>
            )}
          </div>
        )}
      </TableCell>
      <TableCell>
        {showActions && currentUser?.role === "admin" && usuario.id !== currentUser.id && (
          <div className="flex gap-2 items-center">
            {usuario.status_aprovacao === "pendente" && (
              <>
                <Button size="sm" variant="default" className="bg-green-600 hover:bg-green-700" onClick={() => handleApprove(usuario)}>
                  <Check className="w-4 h-4 mr-1" /> Aprovar
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleReject(usuario.id)}>
                  <X className="w-4 h-4 mr-1" /> Rejeitar
                </Button>
              </>
            )}
            {(usuario.status_aprovacao === "aprovado" || !usuario.status_aprovacao) && (
              <>
                <Button size="icon" variant="ghost" onClick={() => handleEdit(usuario)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Switch
                  checked={usuario.ativo !== false}
                  onCheckedChange={() => toggleUserStatus(usuario)}
                />
              </>
            )}
          </div>
        )}
        {usuario.id === currentUser?.id && (
          <span className="text-xs text-gray-400">Você</span>
        )}
      </TableCell>
    </TableRow>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Gerenciamento de Usuários</h2>
          <p className="text-sm text-gray-600">Aprove solicitações e gerencie permissões</p>
        </div>
      </div>

      {usuariosPendentes.length > 0 && (
        <Card className="mb-6 border-yellow-300 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertCircle className="w-5 h-5" />
              {usuariosPendentes.length} Solicitação(ões) Pendente(s)
            </CardTitle>
          </CardHeader>
        </Card>
      )}

      <Tabs defaultValue="pendentes">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="pendentes">
            Pendentes ({usuariosPendentes.length})
          </TabsTrigger>
          <TabsTrigger value="ativos">
            Ativos ({usuariosAtivos.length})
          </TabsTrigger>
          <TabsTrigger value="inativos">
            Inativos ({usuariosInativos.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pendentes">
          <Card>
            <CardContent className="p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Email/Contato</TableHead>
                    <TableHead>Solicitação</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Motivo</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usuariosPendentes.map((usuario) => (
                    <TableRow key={usuario.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{usuario.full_name}</p>
                          {usuario.cargo && <p className="text-xs text-gray-500">{usuario.cargo}</p>}
                          {usuario.setor && <p className="text-xs text-gray-400">{usuario.setor}</p>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="w-3 h-3 text-gray-400" />
                          {usuario.email}
                        </div>
                        {usuario.telefone && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Phone className="w-3 h-3" />
                            {usuario.telefone}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(usuario.created_date), "dd/MM/yyyy", { locale: ptBR })}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-yellow-100 text-yellow-800">
                          <Clock className="w-3 h-3 mr-1" />
                          Aguardando Aprovação
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm max-w-xs">{usuario.motivo_solicitacao || "-"}</p>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleApprove(usuario)}>
                            <Check className="w-4 h-4 mr-1" /> Aprovar
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleReject(usuario.id)}>
                            <X className="w-4 h-4 mr-1" /> Rejeitar
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {usuariosPendentes.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                        Nenhuma solicitação pendente
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ativos">
          <Card>
            <CardContent className="p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Email/Contato</TableHead>
                    <TableHead>Perfil</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Módulos</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usuariosAtivos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                        Nenhum usuário ativo
                      </TableCell>
                    </TableRow>
                  ) : (
                    usuariosAtivos.map((usuario) => renderUserRow(usuario))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inativos">
          <Card>
            <CardContent className="p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Email/Contato</TableHead>
                    <TableHead>Perfil</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Módulos</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usuariosInativos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                        Nenhum usuário inativo
                      </TableCell>
                    </TableRow>
                  ) : (
                    usuariosInativos.map((usuario) => renderUserRow(usuario))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog Aprovar */}
      <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Aprovar Usuário: {approvingUser?.full_name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitApprove} className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Cargo:</strong> {approvingUser?.cargo}<br />
                <strong>Setor:</strong> {approvingUser?.setor}<br />
                <strong>Motivo:</strong> {approvingUser?.motivo_solicitacao}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Tipo de Acesso</Label>
                <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrador Total</SelectItem>
                    <SelectItem value="custom">Perfil Customizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.role === "custom" && (
                <div className="col-span-2">
                  <Label>Selecionar Perfil</Label>
                  <Select value={formData.perfil_id} onValueChange={(value) => setFormData({ ...formData, perfil_id: value })}>
                    <SelectTrigger><SelectValue placeholder="Escolha um perfil..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>Customizar manualmente</SelectItem>
                      {perfis.map(perfil => (
                        <SelectItem key={perfil.id} value={perfil.id}>
                          {perfil.nome} - {perfil.modulos_permitidos?.length || 0} módulos
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {formData.role === "custom" && !formData.perfil_id && (
                <>
                  <div className="col-span-2">
                    <Label className="text-base font-semibold mb-3 block">Módulos Permitidos</Label>
                    <div className="grid grid-cols-2 gap-3 p-4 bg-gray-50 rounded-lg border">
                      {MODULOS_SISTEMA.map(modulo => (
                        <div key={modulo.id} className="flex items-center gap-2">
                          <Switch
                            checked={formData.modulos_permitidos.includes(modulo.id)}
                            onCheckedChange={() => handleModuloToggle(modulo.id)}
                          />
                          <Label className="cursor-pointer text-sm">{modulo.nome}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-2 flex items-center gap-3">
                    <Switch
                      checked={formData.pode_editar}
                      onCheckedChange={(checked) => setFormData({ ...formData, pode_editar: checked })}
                    />
                    <div>
                      <Label>Pode Editar Dados</Label>
                      <p className="text-xs text-gray-500">Se desmarcado, apenas visualização</p>
                    </div>
                  </div>
                </>
              )}

              <div className="col-span-2">
                <Label>Observações (opcional)</Label>
                <Textarea
                  value={formData.observacoes_admin}
                  onChange={(e) => setFormData({ ...formData, observacoes_admin: e.target.value })}
                  placeholder="Notas sobre este usuário..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setApproveDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-green-600 hover:bg-green-700">
                Aprovar Usuário
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Permissões: {editingUser?.full_name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Tipo de Acesso</Label>
                <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrador Total</SelectItem>
                    <SelectItem value="custom">Perfil Customizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.role === "custom" && (
                <div className="col-span-2">
                  <Label>Selecionar Perfil</Label>
                  <Select value={formData.perfil_id} onValueChange={(value) => setFormData({ ...formData, perfil_id: value })}>
                    <SelectTrigger><SelectValue placeholder="Escolha um perfil..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>Customizar manualmente</SelectItem>
                      {perfis.map(perfil => (
                        <SelectItem key={perfil.id} value={perfil.id}>
                          {perfil.nome} - {perfil.modulos_permitidos?.length || 0} módulos
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {formData.role === "custom" && !formData.perfil_id && (
                <>
                  <div className="col-span-2">
                    <Label className="text-base font-semibold mb-3 block">Módulos Permitidos</Label>
                    <div className="grid grid-cols-2 gap-3 p-4 bg-gray-50 rounded-lg border">
                      {MODULOS_SISTEMA.map(modulo => (
                        <div key={modulo.id} className="flex items-center gap-2">
                          <Switch
                            checked={formData.modulos_permitidos.includes(modulo.id)}
                            onCheckedChange={() => handleModuloToggle(modulo.id)}
                          />
                          <Label className="cursor-pointer text-sm">{modulo.nome}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-2 flex items-center gap-3">
                    <Switch
                      checked={formData.pode_editar}
                      onCheckedChange={(checked) => setFormData({ ...formData, pode_editar: checked })}
                    />
                    <div>
                      <Label>Pode Editar Dados</Label>
                      <p className="text-xs text-gray-500">Se desmarcado, apenas visualização</p>
                    </div>
                  </div>
                </>
              )}

              <div className="col-span-2">
                <Label>Observações</Label>
                <Textarea
                  value={formData.observacoes_admin}
                  onChange={(e) => setFormData({ ...formData, observacoes_admin: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Salvar Alterações
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Pendentes</p>
            <p className="text-2xl font-bold text-yellow-600">{usuariosPendentes.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Ativos</p>
            <p className="text-2xl font-bold text-green-600">{usuariosAtivos.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Administradores</p>
            <p className="text-2xl font-bold text-red-600">
              {usuarios.filter(u => u.role === "admin").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-2xl font-bold">{usuarios.length}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}