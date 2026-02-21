import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminFinalidades({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    nome: "",
    ativa: true,
    ordem: 0,
  });

  const queryClient = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["finalidades"],
    queryFn: () => base44.entities.FinalidadeViagem.list("ordem"),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.FinalidadeViagem.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["finalidades"] });
      toast.success("Finalidade criada!");
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.FinalidadeViagem.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["finalidades"] });
      toast.success("Finalidade atualizada!");
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.FinalidadeViagem.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["finalidades"] });
      toast.success("Finalidade excluída!");
    },
  });

  const toggleAtivaMutation = useMutation({
    mutationFn: ({ id, ativa }) => base44.entities.FinalidadeViagem.update(id, { ativa }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["finalidades"] });
      toast.success("Status alterado!");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const resetForm = () => {
    setFormData({
      nome: "",
      ativa: true,
      ordem: 0,
    });
    setEditingItem(null);
    setDialogOpen(false);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData(item);
    setDialogOpen(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Finalidades de Viagem</h2>
          <p className="text-sm text-gray-600">Gerencie as finalidades disponíveis para registro de viagens</p>
        </div>
        {canEdit && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" /> Nova Finalidade
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar" : "Nova"} Finalidade</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Nome da Finalidade *</Label>
                  <Input 
                    value={formData.nome} 
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })} 
                    placeholder="Ex: Transporte Eletivo de Pacientes"
                    required 
                  />
                </div>
                <div>
                  <Label>Ordem de Exibição</Label>
                  <Input 
                    type="number" 
                    value={formData.ordem} 
                    onChange={(e) => setFormData({ ...formData, ordem: Number(e.target.value) })} 
                  />
                  <p className="text-xs text-gray-500 mt-1">Menor número aparece primeiro</p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch 
                    checked={formData.ativa} 
                    onCheckedChange={(checked) => setFormData({ ...formData, ativa: checked })} 
                  />
                  <Label>Ativa (disponível para seleção)</Label>
                </div>
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">
                    {editingItem ? "Atualizar" : "Criar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card>
        <CardContent className="p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ordem</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Status</TableHead>
                {canEdit && <TableHead>Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-gray-500">
                    Nenhuma finalidade cadastrada
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.ordem}</TableCell>
                    <TableCell>{item.nome}</TableCell>
                    <TableCell>
                      {canEdit ? (
                        <Switch
                          checked={item.ativa}
                          onCheckedChange={(checked) => toggleAtivaMutation.mutate({ id: item.id, ativa: checked })}
                        />
                      ) : (
                        <Badge variant={item.ativa ? "success" : "secondary"}>
                          {item.ativa ? "Ativa" : "Inativa"}
                        </Badge>
                      )}
                    </TableCell>
                    {canEdit && (
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="icon" variant="ghost" onClick={() => handleEdit(item)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => { 
                              if (confirm("Deseja excluir esta finalidade?")) 
                                deleteMutation.mutate(item.id); 
                            }}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}