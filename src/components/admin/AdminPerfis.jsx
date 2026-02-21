import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Shield } from "lucide-react";
import { toast } from "sonner";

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

const CORES_PERFIL = [
  { value: "blue", label: "Azul", bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-300" },
  { value: "green", label: "Verde", bg: "bg-green-100", text: "text-green-800", border: "border-green-300" },
  { value: "purple", label: "Roxo", bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-300" },
  { value: "orange", label: "Laranja", bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-300" },
  { value: "pink", label: "Rosa", bg: "bg-pink-100", text: "text-pink-800", border: "border-pink-300" },
  { value: "yellow", label: "Amarelo", bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-300" },
];

export default function AdminPerfis() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPerfil, setEditingPerfil] = useState(null);
  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
    modulos_permitidos: [],
    pode_editar: false,
    cor: "blue",
    ativo: true,
  });

  const queryClient = useQueryClient();

  const { data: perfis = [] } = useQuery({
    queryKey: ["perfis"],
    queryFn: () => base44.entities.PerfilUsuario.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PerfilUsuario.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["perfis"] });
      toast.success("Perfil criado com sucesso!");
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PerfilUsuario.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["perfis"] });
      toast.success("Perfil atualizado!");
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PerfilUsuario.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["perfis"] });
      toast.success("Perfil excluído!");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingPerfil) {
      updateMutation.mutate({ id: editingPerfil.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (perfil) => {
    setEditingPerfil(perfil);
    setFormData({
      nome: perfil.nome,
      descricao: perfil.descricao || "",
      modulos_permitidos: perfil.modulos_permitidos || [],
      pode_editar: perfil.pode_editar || false,
      cor: perfil.cor || "blue",
      ativo: perfil.ativo !== false,
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      nome: "",
      descricao: "",
      modulos_permitidos: [],
      pode_editar: false,
      cor: "blue",
      ativo: true,
    });
    setEditingPerfil(null);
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

  const getCorClass = (cor) => {
    const corObj = CORES_PERFIL.find(c => c.value === cor) || CORES_PERFIL[0];
    return `${corObj.bg} ${corObj.text} ${corObj.border}`;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Perfis de Usuário</h2>
          <p className="text-sm text-gray-600">Crie e gerencie perfis customizados com permissões específicas</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700" onClick={() => setEditingPerfil(null)}>
              <Plus className="w-4 h-4 mr-2" /> Novo Perfil
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPerfil ? "Editar Perfil" : "Novo Perfil"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Nome do Perfil *</Label>
                  <Input
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Ex: Gestor de Frotas, Farmácia"
                    required
                  />
                </div>

                <div className="col-span-2">
                  <Label>Descrição</Label>
                  <Textarea
                    value={formData.descricao}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    placeholder="Descreva o que este perfil pode fazer..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label>Cor de Identificação</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {CORES_PERFIL.map(cor => (
                      <button
                        key={cor.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, cor: cor.value })}
                        className={`p-2 rounded-lg border-2 transition ${
                          formData.cor === cor.value ? `${cor.bg} ${cor.border}` : "bg-gray-50 border-gray-200"
                        }`}
                      >
                        <div className={`h-6 rounded ${cor.bg}`} />
                        <p className="text-xs mt-1">{cor.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-6">
                  <Switch
                    checked={formData.pode_editar}
                    onCheckedChange={(checked) => setFormData({ ...formData, pode_editar: checked })}
                  />
                  <div>
                    <Label>Pode Editar Dados</Label>
                    <p className="text-xs text-gray-500">Se desmarcado, apenas visualização</p>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-base font-semibold mb-3 block">Módulos Permitidos *</Label>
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
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  {editingPerfil ? "Salvar Alterações" : "Criar Perfil"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Perfil</TableHead>
                <TableHead>Módulos</TableHead>
                <TableHead>Permissões</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {perfis.map((perfil) => (
                <TableRow key={perfil.id}>
                  <TableCell>
                    <div>
                      <Badge className={getCorClass(perfil.cor)}>
                        {perfil.nome}
                      </Badge>
                      {perfil.descricao && (
                        <p className="text-xs text-gray-500 mt-1">{perfil.descricao}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {(perfil.modulos_permitidos || []).slice(0, 3).map(mod => (
                        <Badge key={mod} variant="outline" className="text-xs">
                          {MODULOS_SISTEMA.find(m => m.id === mod)?.nome}
                        </Badge>
                      ))}
                      {(perfil.modulos_permitidos || []).length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{perfil.modulos_permitidos.length - 3}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={perfil.pode_editar ? "default" : "secondary"}>
                      {perfil.pode_editar ? "Editar" : "Apenas Visualizar"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={perfil.ativo !== false ? "success" : "secondary"}>
                      {perfil.ativo !== false ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(perfil)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => {
                        if (confirm("Excluir este perfil?")) {
                          deleteMutation.mutate(perfil.id);
                        }
                      }}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}