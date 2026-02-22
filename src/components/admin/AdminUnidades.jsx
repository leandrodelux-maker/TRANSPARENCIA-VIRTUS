import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { registrarAuditoria } from "../utils/auditoria";

export default function AdminUnidades({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUnidade, setEditingUnidade] = useState(null);
  const [formData, setFormData] = useState({
    nome: "",
    tipo: "UBS",
    endereco: "",
    bairro: "",
    telefone: "",
    horario_funcionamento: "",
    servicos_prestados: "",
    ativa: true,
  });

  const queryClient = useQueryClient();

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list("-created_date"),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.UnidadeSaude.create(data),
    onSuccess: async (newUnidade, variables) => {
      queryClient.invalidateQueries({ queryKey: ["unidades"] });
      toast.success("Unidade criada com sucesso!");
      await registrarAuditoria({
        acao: "criar",
        modulo: "unidades",
        entidade: "UnidadeSaude",
        registro_id: newUnidade.id,
        registro_descricao: variables.nome,
        dados_novos: variables
      });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.UnidadeSaude.update(id, data),
    onSuccess: async (updatedUnidade, { id, data }) => {
      queryClient.invalidateQueries({ queryKey: ["unidades"] });
      toast.success("Unidade atualizada com sucesso!");
      await registrarAuditoria({
        acao: "editar",
        modulo: "unidades",
        entidade: "UnidadeSaude",
        registro_id: id,
        registro_descricao: data.nome,
        dados_anteriores: editingUnidade,
        dados_novos: data
      });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.UnidadeSaude.delete(id),
    onSuccess: async (_, id) => {
      const unidadeExcluida = unidades.find(u => u.id === id);
      queryClient.invalidateQueries({ queryKey: ["unidades"] });
      toast.success("Unidade excluída com sucesso!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "unidades",
        entidade: "UnidadeSaude",
        registro_id: id,
        registro_descricao: unidadeExcluida?.nome || "Unidade",
        dados_anteriores: unidadeExcluida
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      servicos_prestados: formData.servicos_prestados
        ? formData.servicos_prestados.split(",").map((s) => s.trim())
        : [],
    };

    if (editingUnidade) {
      updateMutation.mutate({ id: editingUnidade.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const resetForm = () => {
    setFormData({
      nome: "",
      tipo: "UBS",
      endereco: "",
      bairro: "",
      telefone: "",
      horario_funcionamento: "",
      servicos_prestados: "",
      ativa: true,
    });
    setEditingUnidade(null);
    setDialogOpen(false);
  };

  const handleEdit = (unidade) => {
    setEditingUnidade(unidade);
    setFormData({
      ...unidade,
      servicos_prestados: unidade.servicos_prestados?.join(", ") || "",
    });
    setDialogOpen(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Unidades de Saúde</h2>
        {canEdit && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" /> Nova Unidade
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingUnidade ? "Editar Unidade" : "Nova Unidade"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Nome da Unidade *</Label>
                    <Input
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label>Tipo *</Label>
                    <Select
                      value={formData.tipo}
                      onValueChange={(value) => setFormData({ ...formData, tipo: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UBS">UBS</SelectItem>
                        <SelectItem value="USF">USF</SelectItem>
                        <SelectItem value="Hospital">Hospital</SelectItem>
                        <SelectItem value="Policlínica">Policlínica</SelectItem>
                        <SelectItem value="Laboratório">Laboratório</SelectItem>
                        <SelectItem value="Centro de Especialidades">
                          Centro de Especialidades
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Telefone</Label>
                    <Input
                      value={formData.telefone}
                      onChange={(e) =>
                        setFormData({ ...formData, telefone: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-span-2">
                    <Label>Endereço *</Label>
                    <Input
                      value={formData.endereco}
                      onChange={(e) =>
                        setFormData({ ...formData, endereco: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label>Bairro</Label>
                    <Input
                      value={formData.bairro}
                      onChange={(e) =>
                        setFormData({ ...formData, bairro: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <Label>Horário de Funcionamento</Label>
                    <Input
                      value={formData.horario_funcionamento}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          horario_funcionamento: e.target.value,
                        })
                      }
                      placeholder="Ex: Segunda a Sexta, 7h às 17h"
                    />
                  </div>

                  <div className="col-span-2">
                    <Label>Serviços Prestados (separados por vírgula)</Label>
                    <Input
                      value={formData.servicos_prestados}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          servicos_prestados: e.target.value,
                        })
                      }
                      placeholder="Ex: Consulta Médica, Vacinação, Curativos"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancelar
                  </Button>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">
                    {editingUnidade ? "Atualizar" : "Criar"}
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
                <TableHead>Nome</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Endereço</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Status</TableHead>
                {canEdit && <TableHead>Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {unidades.map((unidade) => (
                <TableRow key={unidade.id}>
                  <TableCell className="font-medium">{unidade.nome}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{unidade.tipo}</Badge>
                  </TableCell>
                  <TableCell className="text-sm">{unidade.endereco}</TableCell>
                  <TableCell>{unidade.telefone}</TableCell>
                  <TableCell>
                    <Badge variant={unidade.ativa ? "success" : "secondary"}>
                      {unidade.ativa ? "Ativa" : "Inativa"}
                    </Badge>
                  </TableCell>
                  {canEdit && (
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(unidade)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            if (confirm("Deseja excluir esta unidade?")) {
                              deleteMutation.mutate(unidade.id);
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
        </CardContent>
      </Card>
    </div>
  );
}