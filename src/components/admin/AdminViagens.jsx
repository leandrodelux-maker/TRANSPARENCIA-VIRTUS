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
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { registrarAuditoria } from "../utils/auditoria";
import PageHeader from "./ui/PageHeader";

export default function AdminViagens({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    veiculo_id: "",
    motorista_id: "",
    data: format(new Date(), "yyyy-MM-dd"),
    km_inicial: 0,
    km_final: 0,
    litros_abastecidos: 0,
    valor_abastecimento: 0,
    destino: "",
    finalidade: "",
    observacoes: "",
  });

  const queryClient = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["viagens"],
    queryFn: () => base44.entities.ViagemVeiculo.list("-data", 100),
  });

  const { data: veiculos = [] } = useQuery({
    queryKey: ["veiculos"],
    queryFn: () => base44.entities.Veiculo.list(),
  });

  const { data: funcionarios = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.filter({ setor: "motorista" }),
  });

  const { data: finalidades = [] } = useQuery({
    queryKey: ["finalidades"],
    queryFn: () => base44.entities.FinalidadeViagem.filter({ ativa: true }, "ordem"),
  });

  const createMutation = useMutation({
    mutationFn: (data) => {
      const km_rodados = data.km_final - data.km_inicial;
      return base44.entities.ViagemVeiculo.create({ ...data, km_rodados });
    },
    onSuccess: async (newViagem, variables) => {
      queryClient.invalidateQueries({ queryKey: ["viagens"] });
      toast.success("Viagem registrada!");
      const veiculo = veiculos.find(v => v.id === variables.veiculo_id);
      await registrarAuditoria({
        acao: "criar",
        modulo: "viagens",
        entidade: "ViagemVeiculo",
        registro_id: newViagem.id,
        registro_descricao: `${veiculo?.placa || 'Veículo'} - ${variables.destino}`,
        dados_novos: variables
      });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => {
      const km_rodados = data.km_final - data.km_inicial;
      return base44.entities.ViagemVeiculo.update(id, { ...data, km_rodados });
    },
    onSuccess: async (updated, { id, data }) => {
      queryClient.invalidateQueries({ queryKey: ["viagens"] });
      toast.success("Viagem atualizada!");
      const veiculo = veiculos.find(v => v.id === data.veiculo_id);
      await registrarAuditoria({
        acao: "editar",
        modulo: "viagens",
        entidade: "ViagemVeiculo",
        registro_id: id,
        registro_descricao: `${veiculo?.placa || 'Veículo'} - ${data.destino}`,
        dados_anteriores: editingItem,
        dados_novos: data
      });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ViagemVeiculo.delete(id),
    onSuccess: async (_, id) => {
      const viagemExcluida = items.find(v => v.id === id);
      const veiculo = veiculos.find(v => v.id === viagemExcluida?.veiculo_id);
      queryClient.invalidateQueries({ queryKey: ["viagens"] });
      toast.success("Viagem excluída!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "viagens",
        entidade: "ViagemVeiculo",
        registro_id: id,
        registro_descricao: viagemExcluida ? `${veiculo?.placa || 'Veículo'} - ${viagemExcluida.destino}` : "Viagem",
        dados_anteriores: viagemExcluida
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
      veiculo_id: "",
      motorista_id: "",
      data: format(new Date(), "yyyy-MM-dd"),
      km_inicial: 0,
      km_final: 0,
      litros_abastecidos: 0,
      valor_abastecimento: 0,
      destino: "",
      finalidade: "",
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
      <PageHeader title="Registro de Viagens" description="Controle de viagens e abastecimentos da frota municipal.">
        {canEdit && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" /> Nova Viagem
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar" : "Nova"} Viagem</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Veículo *</Label>
                    <Select value={formData.veiculo_id} onValueChange={(value) => setFormData({ ...formData, veiculo_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {veiculos.map(v => <SelectItem key={v.id} value={v.id}>{v.placa} - {v.modelo}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Motorista *</Label>
                    <Select value={formData.motorista_id} onValueChange={(value) => setFormData({ ...formData, motorista_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {funcionarios.map(f => <SelectItem key={f.id} value={f.id}>{f.nome_completo}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Data *</Label>
                    <Input type="date" value={formData.data} onChange={(e) => setFormData({ ...formData, data: e.target.value })} required />
                  </div>
                  <div>
                    <Label>KM Inicial *</Label>
                    <Input type="number" value={formData.km_inicial} onChange={(e) => setFormData({ ...formData, km_inicial: Number(e.target.value) })} required />
                  </div>
                  <div>
                    <Label>KM Final *</Label>
                    <Input type="number" value={formData.km_final} onChange={(e) => setFormData({ ...formData, km_final: Number(e.target.value) })} required />
                  </div>
                  <div>
                    <Label>Litros Abastecidos</Label>
                    <Input type="number" step="0.01" value={formData.litros_abastecidos} onChange={(e) => setFormData({ ...formData, litros_abastecidos: Number(e.target.value) })} />
                  </div>
                  <div>
                    <Label>Valor Abastecimento (R$)</Label>
                    <Input type="number" step="0.01" value={formData.valor_abastecimento} onChange={(e) => setFormData({ ...formData, valor_abastecimento: Number(e.target.value) })} />
                  </div>
                  <div>
                    <Label>Destino</Label>
                    <Input value={formData.destino} onChange={(e) => setFormData({ ...formData, destino: e.target.value })} />
                  </div>
                  <div className="col-span-2">
                    <Label>Finalidade</Label>
                    <Select value={formData.finalidade} onValueChange={(value) => setFormData({ ...formData, finalidade: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione a finalidade" /></SelectTrigger>
                      <SelectContent>
                        {finalidades.map(f => (
                          <SelectItem key={f.id} value={f.nome}>{f.nome}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
      </PageHeader>

      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Veículo</TableHead>
                <TableHead>Motorista</TableHead>
                <TableHead>Destino</TableHead>
                <TableHead>KM Rodados</TableHead>
                <TableHead>Combustível</TableHead>
                {canEdit && <TableHead>Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{format(new Date(item.data), "dd/MM/yyyy")}</TableCell>
                  <TableCell className="text-sm">{veiculos.find(v => v.id === item.veiculo_id)?.placa || "N/A"}</TableCell>
                  <TableCell className="text-sm">{funcionarios.find(f => f.id === item.motorista_id)?.nome_completo || "N/A"}</TableCell>
                  <TableCell>{item.destino}</TableCell>
                  <TableCell className="font-medium">{item.km_rodados} km</TableCell>
                  <TableCell>{item.litros_abastecidos}L / R$ {item.valor_abastecimento?.toFixed(2)}</TableCell>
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