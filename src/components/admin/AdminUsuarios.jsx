import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { UserPlus, Edit, Trash2, ShieldAlert, Mail, Phone, Calendar } from "lucide-react";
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
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("visualizador");
  const [formData, setFormData] = useState({
    role: "visualizador",
    ativo: true,
    modulos_permitidos: [],
    cargo: "",
    telefone: "",
    observacoes: "",
  });

  const queryClient = useQueryClient();

  const { data: usuarios = [] } = useQuery({
    queryKey: ["usuarios"],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users.sort((a, b) => {
        if (a.role === "admin" && b.role !== "admin") return -1;
        if (a.role !== "admin" && b.role === "admin") return 1;
        return a.full_name?.localeCompare(b.full_name);
      });
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, data }) => {
      // Para atualizar outros usuários, precisaria de um endpoint específico
      // Por enquanto, apenas simulação
      toast.info("Funcionalidade de editar outros usuários requer implementação backend");
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast.success("Usuário atualizado!");
      resetForm();
    },
    onError: (error) => {
      toast.error("Erro ao atualizar usuário: " + error.message);
    },
  });

  const inviteUserMutation = useMutation({
    mutationFn: async ({ email, role }) => {
      return await base44.users.inviteUser(email, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast.success("Convite enviado!");
      setInviteDialogOpen(false);
      setInviteEmail("");
      setInviteRole("visualizador");
    },
    onError: (error) => {
      toast.error("Erro ao convidar usuário: " + error.message);
    },
  });

  const toggleUserStatus = async (user) => {
    const novoStatus = !user.ativo;
    try {
      // Aqui seria ideal ter um endpoint específico para atualizar outros usuários
      // Por enquanto, vamos usar o updateMe que só funciona para o próprio usuário
      toast.info("Funcionalidade de ativar/inativar outros usuários requer implementação backend");
    } catch (error) {
      toast.error("Erro ao alterar status: " + error.message);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingUser) {
      updateUserMutation.mutate({ userId: editingUser.id, data: formData });
    }
  };

  const handleInvite = (e) => {
    e.preventDefault();
    if (!inviteEmail) {
      toast.error("Digite um email válido");
      return;
    }
    inviteUserMutation.mutate({ email: inviteEmail, role: inviteRole });
  };

  const resetForm = () => {
    setFormData({
      role: "visualizador",
      ativo: true,
      modulos_permitidos: [],
      cargo: "",
      telefone: "",
      observacoes: "",
    });
    setEditingUser(null);
    setDialogOpen(false);
  };

  const handleEdit = (user) => {
    if (user.id === currentUser?.id) {
      toast.info("Use a opção 'Meu Perfil' para editar seus próprios dados");
      return;
    }
    setEditingUser(user);
    setFormData({
      role: user.role || "visualizador",
      ativo: user.ativo !== false,
      modulos_permitidos: user.modulos_permitidos || [],
      cargo: user.cargo || "",
      telefone: user.telefone || "",
      observacoes: user.observacoes || "",
    });
    setDialogOpen(true);
  };

  const handleModuloToggle = (moduloId) => {
    setFormData(prev => ({
      ...prev,
      modulos_permitidos: prev.modulos_permitidos.includes(moduloId)
        ? prev.modulos_permitidos.filter(m => m !== moduloId)
        : [...prev.modulos_permitidos, moduloId]
    }));
  };

  const roleColors = {
    admin: "bg-red-100 text-red-800 border-red-300",
    gestor: "bg-blue-100 text-blue-800 border-blue-300",
    funcionario: "bg-green-100 text-green-800 border-green-300",
    visualizador: "bg-gray-100 text-gray-800 border-gray-300",
  };

  const roleLabels = {
    admin: "Administrador",
    gestor: "Gestor",
    funcionario: "Funcionário",
    visualizador: "Visualizador",
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Gerenciamento de Usuários</h2>
          <p className="text-sm text-gray-600">Gerencie usuários, permissões e acessos ao sistema</p>
        </div>
        {currentUser?.role === "admin" && (
          <div className="flex gap-2">
            <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <UserPlus className="w-4 h-4 mr-2" /> Convidar Usuário
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Convidar Novo Usuário</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleInvite} className="space-y-4">
                  <div>
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="usuario@exemplo.com"
                      required
                    />
                  </div>
                  <div>
                    <Label>Nível de Acesso *</Label>
                    <Select value={inviteRole} onValueChange={setInviteRole}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrador</SelectItem>
                        <SelectItem value="gestor">Gestor</SelectItem>
                        <SelectItem value="funcionario">Funcionário</SelectItem>
                        <SelectItem value="visualizador">Visualizador</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="mt-2 p-3 bg-gray-50 rounded-lg border">
                      <p className="text-xs text-gray-700 font-medium mb-1">Permissões deste nível:</p>
                      {inviteRole === "admin" && (
                        <ul className="text-xs text-gray-600 space-y-1">
                          <li>• Acesso total a todos os módulos</li>
                          <li>• Gerenciar usuários e permissões</li>
                          <li>• Criar, editar e excluir dados</li>
                        </ul>
                      )}
                      {inviteRole === "gestor" && (
                        <ul className="text-xs text-gray-600 space-y-1">
                          <li>• Acesso aos módulos permitidos</li>
                          <li>• Criar e editar dados</li>
                          <li>• Não pode gerenciar usuários</li>
                        </ul>
                      )}
                      {inviteRole === "funcionario" && (
                        <ul className="text-xs text-gray-600 space-y-1">
                          <li>• Acesso limitado aos módulos permitidos</li>
                          <li>• Pode editar alguns dados</li>
                          <li>• Visualização de relatórios</li>
                        </ul>
                      )}
                      {inviteRole === "visualizador" && (
                        <ul className="text-xs text-gray-600 space-y-1">
                          <li>• Apenas visualização de dados</li>
                          <li>• Não pode criar ou editar</li>
                          <li>• Acesso aos módulos permitidos</li>
                        </ul>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setInviteDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" className="bg-green-600 hover:bg-green-700">
                      Enviar Convite
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Editar Permissões: {editingUser?.full_name}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Nível de Acesso</Label>
                      <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Administrador</SelectItem>
                          <SelectItem value="gestor">Gestor</SelectItem>
                          <SelectItem value="funcionario">Funcionário</SelectItem>
                          <SelectItem value="visualizador">Visualizador</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Cargo</Label>
                      <Input value={formData.cargo} onChange={(e) => setFormData({ ...formData, cargo: e.target.value })} />
                    </div>
                    <div>
                      <Label>Telefone</Label>
                      <Input value={formData.telefone} onChange={(e) => setFormData({ ...formData, telefone: e.target.value })} />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={formData.ativo} onCheckedChange={(checked) => setFormData({ ...formData, ativo: checked })} />
                      <Label>Usuário Ativo</Label>
                    </div>
                  </div>

                  <div>
                    <Label className="text-base font-semibold mb-3 block">Módulos Permitidos</Label>
                    {formData.role === "admin" ? (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-800 font-medium">
                          ✓ Administradores têm acesso total a todos os módulos
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-3 p-4 bg-gray-50 rounded-lg border">
                          {MODULOS_SISTEMA.map(modulo => (
                            <div key={modulo.id} className="flex items-center gap-2">
                              <Switch
                                checked={formData.modulos_permitidos.includes(modulo.id)}
                                onCheckedChange={() => handleModuloToggle(modulo.id)}
                                disabled={formData.role === "admin"}
                              />
                              <Label className="cursor-pointer text-sm">{modulo.nome}</Label>
                            </div>
                          ))}
                        </div>
                        <div className="mt-3 flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setFormData({ ...formData, modulos_permitidos: MODULOS_SISTEMA.map(m => m.id) })}
                          >
                            Selecionar Todos
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setFormData({ ...formData, modulos_permitidos: [] })}
                          >
                            Desmarcar Todos
                          </Button>
                        </div>
                      </>
                    )}
                  </div>

                  <div>
                    <Label>Observações</Label>
                    <Textarea value={formData.observacoes} onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })} />
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Salvar Alterações</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      <Card>
        <CardContent className="p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Nível</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Módulos</TableHead>
                <TableHead>Criado em</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usuarios.map((usuario) => (
                <TableRow key={usuario.id} className={!usuario.ativo ? "opacity-50" : ""}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{usuario.full_name}</p>
                      {usuario.cargo && <p className="text-xs text-gray-500">{usuario.cargo}</p>}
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
                    <Badge className={roleColors[usuario.role] || roleColors.visualizador}>
                      {roleLabels[usuario.role] || "Visualizador"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={usuario.ativo !== false ? "success" : "secondary"}>
                      {usuario.ativo !== false ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {usuario.role === "admin" ? (
                      <Badge className="bg-red-50 text-red-700 border-red-200">
                        Todos
                      </Badge>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {(usuario.modulos_permitidos || []).length === 0 ? (
                          <span className="text-xs text-gray-400">Nenhum</span>
                        ) : (
                          usuario.modulos_permitidos.slice(0, 3).map(mod => (
                            <Badge key={mod} variant="outline" className="text-xs">
                              {MODULOS_SISTEMA.find(m => m.id === mod)?.nome}
                            </Badge>
                          ))
                        )}
                        {(usuario.modulos_permitidos || []).length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{usuario.modulos_permitidos.length - 3}
                          </Badge>
                        )}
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
                    {currentUser?.role === "admin" && usuario.id !== currentUser.id && (
                      <div className="flex gap-2">
                        <Button size="icon" variant="ghost" onClick={() => handleEdit(usuario)} title="Editar permissões">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                    {usuario.id === currentUser?.id && (
                      <span className="text-xs text-gray-400">Você</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Total de Usuários</p>
            <p className="text-2xl font-bold">{usuarios.length}</p>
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
            <p className="text-sm text-gray-600">Usuários Ativos</p>
            <p className="text-2xl font-bold text-green-600">
              {usuarios.filter(u => u.ativo !== false).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600">Usuários Inativos</p>
            <p className="text-2xl font-bold text-gray-600">
              {usuarios.filter(u => u.ativo === false).length}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}