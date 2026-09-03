import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Search, Car, Wrench, Ban } from "lucide-react";
import { toast } from "sonner";
import { registrarAuditoria } from "../utils/auditoria";
import FormSection from "./ui/FormSection";
import FormField from "./ui/FormField";
import StatusBadge from "./ui/StatusBadge";
import PageHeader from "./ui/PageHeader";

const tipoLabels = {
  ambulancia: "Ambulância",
  carro: "Carro",
  van: "Van",
  moto: "Moto",
  caminhonete: "Caminhonete",
};

const statusConfig = {
  ativo: { label: "Ativo", status: "success", icon: Car },
  manutencao: { label: "Em Manutenção", status: "warning", icon: Wrench },
  inativo: { label: "Inativo", status: "neutral", icon: Ban },
};

export default function AdminVeiculos({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [search, setSearch] = useState("");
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

  const filteredItems = items.filter(item =>
    !search ||
    item.placa?.toLowerCase().includes(search.toLowerCase()) ||
    item.modelo?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Veículos" description="Gestão da frota, situação e documentação dos veículos.">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Buscar por placa ou modelo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-56"
          />
        </div>
        {canEdit && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" /> Novo Veículo
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar" : "Novo"} Veículo</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <FormSection title="Identificação do Veículo" description="Dados principais do veículo">
                  <FormField label="Placa" required>
                    <Input value={formData.placa} onChange={(e) => setFormData({ ...formData, placa: e.target.value })} required />
                  </FormField>
                  <FormField label="Modelo" required>
                    <Input value={formData.modelo} onChange={(e) => setFormData({ ...formData, modelo: e.target.value })} required />
                  </FormField>
                  <FormField label="Ano">
                    <Input type="number" value={formData.ano} onChange={(e) => setFormData({ ...formData, ano: Number(e.target.value) })} />
                  </FormField>
                  <FormField label="Tipo" required>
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
                  </FormField>
                </FormSection>

                <FormSection title="Informações Operacionais" description="Lotação e situação atual">
                  <FormField label="Unidade Vinculada">
                    <Select value={formData.unidade_vinculada_id} onValueChange={(value) => setFormData({ ...formData, unidade_vinculada_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </FormField>
                  <FormField label="KM Atual">
                    <Input type="number" value={formData.km_atual} onChange={(e) => setFormData({ ...formData, km_atual: Number(e.target.value) })} />
                  </FormField>
                  <FormField label="Status">
                    <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ativo">Ativo</SelectItem>
                        <SelectItem value="manutencao">Manutenção</SelectItem>
                        <SelectItem value="inativo">Inativo</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>
                </FormSection>

                <FormSection title="Documentação" description="Vencimentos e observações">
                  <FormField label="Vencimento Licenciamento">
                    <Input type="date" value={formData.data_vencimento_licenciamento} onChange={(e) => setFormData({ ...formData, data_vencimento_licenciamento: e.target.value })} />
                  </FormField>
                  <FormField label="Vencimento Seguro">
                    <Input type="date" value={formData.data_vencimento_seguro} onChange={(e) => setFormData({ ...formData, data_vencimento_seguro: e.target.value })} />
                  </FormField>
                  <FormField label="Observações" className="sm:col-span-2">
                    <Input value={formData.observacoes} onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })} />
                  </FormField>
                </FormSection>

                <div className="flex justify-end gap-3 pt-4 border-t">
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
              <TableRow className="bg-gray-50 border-b">
                <TableHead className="font-semibold text-gray-600">Placa</TableHead>
                <TableHead className="font-semibold text-gray-600">Modelo</TableHead>
                <TableHead className="font-semibold text-gray-600">Tipo</TableHead>
                <TableHead className="font-semibold text-gray-600">Ano</TableHead>
                <TableHead className="font-semibold text-gray-600">KM Atual</TableHead>
                <TableHead className="font-semibold text-gray-600">Situação</TableHead>
                {canEdit && <TableHead className="font-semibold text-gray-600 text-right">Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => {
                const cfg = statusConfig[item.status] || statusConfig.ativo;
                return (
                  <TableRow key={item.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium text-gray-900">{item.placa}</TableCell>
                    <TableCell className="text-gray-600">{item.modelo}</TableCell>
                    <TableCell><StatusBadge status="info">{tipoLabels[item.tipo] || item.tipo}</StatusBadge></TableCell>
                    <TableCell className="text-gray-600">{item.ano}</TableCell>
                    <TableCell className="text-gray-600">{item.km_atual?.toLocaleString() || 0} km</TableCell>
                    <TableCell>
                      <StatusBadge status={cfg.status} icon={cfg.icon}>
                        {cfg.label}
                      </StatusBadge>
                    </TableCell>
                    {canEdit && (
                      <TableCell>
                        <div className="flex gap-1 justify-end">
                          <Button size="icon" variant="ghost" onClick={() => handleEdit(item)}><Pencil className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => { if (confirm("Deseja excluir?")) deleteMutation.mutate(item.id); }}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}