import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { registrarAuditoria } from "../utils/auditoria";

export default function AdminVeiculos({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    placa: "",
    modelo: "",
    ano: new Date().getFullYear(),
    tipo: "carro",
    unidade_vinculada_id: "",
    km_atual: 0,
    status: "ativo",
    data_vencimento_licenciamento: "",
    data_vencimento_seguro: "",
    observacoes: "",
  });

  const queryClient = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["veiculos"],
    queryFn: () => base44.entities.Veiculo.list("-created_date"),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Veiculo.create(data),
    onSuccess: async (newVeiculo, variables) => {
      queryClient.invalidateQueries({ queryKey: ["veiculos"] });
      toast.success("Veículo criado!");
      await registrarAuditoria({
        acao: "criar",
        modulo: "veiculos",
        entidade: "Veiculo",
        registro_id: newVeiculo.id,
        registro_descricao: `${variables.placa} - ${variables.modelo}`,
        dados_novos: variables
      });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Veiculo.update(id, data),
    onSuccess: async (updated, { id, data }) => {
      queryClient.invalidateQueries({ queryKey: ["veiculos"] });
      toast.success("Veículo atualizado!");
      await registrarAuditoria({
        acao: "editar",
        modulo: "veiculos",
        entidade: "Veiculo",
        registro_id: id,
        registro_descricao: `${data.placa} - ${data.modelo}`,
        dados_anteriores: editingItem,
        dados_novos: data
      });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Veiculo.delete(id),
    onSuccess: async (_, id) => {
      const veiculoExcluido = items.find(v => v.id === id);
      queryClient.invalidateQueries({ queryKey: ["veiculos"] });
      toast.success("Veículo excluído!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "veiculos",
        entidade: "Veiculo",
        registro_id: id,
        registro_descricao: veiculoExcluido ? `${veiculoExcluido.placa} - ${veiculoExcluido.modelo}` : "Veículo",
        dados_anteriores: veiculoExcluido
      });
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
      placa: "",
      modelo: "",
      ano: new Date().getFullYear(),
      tipo: "carro",
      unidade_vinculada_id: "",
      km_atual: 0,
      status: "ativo",
      data_vencimento_licenciamento: "",
      data_vencimento_seguro: "",
      observacoes: "",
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
        <h2 className="text-2xl font-bold">Veículos</h2>
        {canEdit && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" /> Novo Veículo
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar" : "Novo"} Veículo</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Placa *</Label>
                    <Input value={formData.placa} onChange={(e) => setFormData({ ...formData, placa: e.target.value })} required />
                  </div>
                  <div>
                    <Label>Modelo *</Label>
                    <Input value={formData.modelo} onChange={(e) => setFormData({ ...formData, modelo: e.target.value })} required />
                  </div>
                  <div>
                    <Label>Ano</Label>
                    <Input type="number" value={formData.ano} onChange={(e) => setFormData({ ...formData, ano: Number(e.target.value) })} />
                  </div>
                  <div>
                    <Label>Tipo *</Label>
                    <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ambulancia">Ambulância</SelectItem>
                        <SelectItem value="carro">Carro</SelectItem>
                        <SelectItem value="van">Van</SelectItem>
                        <SelectItem value="moto">Moto</SelectItem>
                        <SelectItem value="caminhonete">Caminhonete</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Unidade Vinculada</Label>
                    <Select value={formData.unidade_vinculada_id} onValueChange={(value) => setFormData({ ...formData, unidade_vinculada_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>KM Atual</Label>
                    <Input type="number" value={formData.km_atual} onChange={(e) => setFormData({ ...formData, km_atual: Number(e.target.value) })} />
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ativo">Ativo</SelectItem>
                        <SelectItem value="manutencao">Manutenção</SelectItem>
                        <SelectItem value="inativo">Inativo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Vencimento Licenciamento</Label>
                    <Input type="date" value={formData.data_vencimento_licenciamento} onChange={(e) => setFormData({ ...formData, data_vencimento_licenciamento: e.target.value })} />
                  </div>
                  <div>
                    <Label>Vencimento Seguro</Label>
                    <Input type="date" value={formData.data_vencimento_seguro} onChange={(e) => setFormData({ ...formData, data_vencimento_seguro: e.target.value })} />
                  </div>
                  <div className="col-span-2">
                    <Label>Observações</Label>
                    <Input value={formData.observacoes} onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })} />
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">{editingItem ? "Atualizar" : "Criar"}</Button>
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
                <TableHead>Placa</TableHead>
                <TableHead>Modelo</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Ano</TableHead>
                <TableHead>KM Atual</TableHead>
                <TableHead>Status</TableHead>
                {canEdit && <TableHead>Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.placa}</TableCell>
                  <TableCell>{item.modelo}</TableCell>
                  <TableCell><Badge variant="secondary">{item.tipo}</Badge></TableCell>
                  <TableCell>{item.ano}</TableCell>
                  <TableCell>{item.km_atual?.toLocaleString() || 0} km</TableCell>
                  <TableCell><Badge variant={item.status === "ativo" ? "success" : "secondary"}>{item.status}</Badge></TableCell>
                  {canEdit && (
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="icon" variant="ghost" onClick={() => handleEdit(item)}><Pencil className="w-4 h-4" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => { if (confirm("Deseja excluir?")) deleteMutation.mutate(item.id); }}><Trash2 className="w-4 h-4 text-red-500" /></Button>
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