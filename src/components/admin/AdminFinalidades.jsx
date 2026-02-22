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
import { Plus, Pencil, Trash2, GripVertical, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { registrarAuditoria } from "../utils/auditoria";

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
    onSuccess: async (newItem, variables) => {
      queryClient.invalidateQueries({ queryKey: ["finalidades"] });
      toast.success("Finalidade criada!");
      await registrarAuditoria({
        acao: "criar",
        modulo: "finalidades",
        entidade: "FinalidadeViagem",
        registro_id: newItem.id,
        registro_descricao: variables.nome,
        dados_novos: variables
      });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.FinalidadeViagem.update(id, data),
    onSuccess: async (updated, { id, data }) => {
      queryClient.invalidateQueries({ queryKey: ["finalidades"] });
      toast.success("Finalidade atualizada!");
      await registrarAuditoria({
        acao: "editar",
        modulo: "finalidades",
        entidade: "FinalidadeViagem",
        registro_id: id,
        registro_descricao: data.nome,
        dados_anteriores: editingItem,
        dados_novos: data
      });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.FinalidadeViagem.delete(id),
    onSuccess: async (_, id) => {
      const itemExcluido = items.find(f => f.id === id);
      queryClient.invalidateQueries({ queryKey: ["finalidades"] });
      toast.success("Finalidade excluída!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "finalidades",
        entidade: "FinalidadeViagem",
        registro_id: id,
        registro_descricao: itemExcluido?.nome || "Finalidade",
        dados_anteriores: itemExcluido
      });
    },
  });

  const toggleAtivaMutation = useMutation({
    mutationFn: ({ id, ativa }) => base44.entities.FinalidadeViagem.update(id, { ativa }),
    onSuccess: async (updated, { id, ativa }) => {
      queryClient.invalidateQueries({ queryKey: ["finalidades"] });
      toast.success(ativa ? "Finalidade ativada!" : "Finalidade desativada!");
      const item = items.find(f => f.id === id);
      await registrarAuditoria({
        acao: ativa ? "ativar" : "desativar",
        modulo: "finalidades",
        entidade: "FinalidadeViagem",
        registro_id: id,
        registro_descricao: item?.nome || "Finalidade",
        dados_anteriores: item,
        dados_novos: { ...item, ativa }
      });
    },
  });

  const reordenarMutation = useMutation({
    mutationFn: async ({ id, novaOrdem }) => {
      return base44.entities.FinalidadeViagem.update(id, { ordem: novaOrdem });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["finalidades"] });
      toast.success("Ordem atualizada!");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: formData });
    } else {
      const novaOrdem = items.length > 0 ? Math.max(...items.map(i => i.ordem || 0)) + 1 : 0;
      createMutation.mutate({ ...formData, ordem: novaOrdem });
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

  const moverItem = (index, direcao) => {
    if (
      (direcao === "cima" && index === 0) ||
      (direcao === "baixo" && index === items.length - 1)
    ) {
      return;
    }

    const novoIndex = direcao === "cima" ? index - 1 : index + 1;
    const itemAtual = items[index];
    const itemTroca = items[novoIndex];

    // Trocar as ordens
    reordenarMutation.mutate({ id: itemAtual.id, novaOrdem: itemTroca.ordem });
    reordenarMutation.mutate({ id: itemTroca.id, novaOrdem: itemAtual.ordem });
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
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar" : "Nova"} Finalidade</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Nome da Finalidade *</Label>
                  <Input
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    required
                    placeholder="Ex: Transporte de Paciente, Abastecimento, Manutenção..."
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.ativa}
                    onCheckedChange={(checked) => setFormData({ ...formData, ativa: checked })}
                  />
                  <Label>Finalidade ativa</Label>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancelar
                  </Button>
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
          {items.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg mb-2">Nenhuma finalidade cadastrada</p>
              <p className="text-sm">Comece criando a primeira finalidade de viagem</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Ordem</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Status</TableHead>
                  {canEdit && <TableHead className="w-32">Ações</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {canEdit ? (
                        <div className="flex items-center gap-1">
                          <GripVertical className="w-4 h-4 text-gray-400" />
                          <div className="flex flex-col gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-5 w-5"
                              onClick={() => moverItem(index, "cima")}
                              disabled={index === 0}
                            >
                              <ArrowUp className="w-3 h-3" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-5 w-5"
                              onClick={() => moverItem(index, "baixo")}
                              disabled={index === items.length - 1}
                            >
                              <ArrowDown className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-500">{index + 1}</span>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{item.nome}</TableCell>
                    <TableCell>
                      {canEdit ? (
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={item.ativa}
                            onCheckedChange={(checked) => 
                              toggleAtivaMutation.mutate({ id: item.id, ativa: checked })
                            }
                          />
                          <Badge variant={item.ativa ? "success" : "secondary"}>
                            {item.ativa ? "Ativa" : "Inativa"}
                          </Badge>
                        </div>
                      ) : (
                        <Badge variant={item.ativa ? "success" : "secondary"}>
                          {item.ativa ? "Ativa" : "Inativa"}
                        </Badge>
                      )}
                    </TableCell>
                    {canEdit && (
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEdit(item)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              if (confirm("Deseja excluir esta finalidade?")) {
                                deleteMutation.mutate(item.id);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}