import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Search, PackageX, AlertTriangle, PackageCheck } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import PainelResumoMedicamentos from "./PainelResumoMedicamentos";
import ExportarMedicamentosPDFPremium from "./ExportarMedicamentosPDFPremium";
import { registrarAuditoria } from "../utils/auditoria";
import FormSection from "./ui/FormSection";
import FormField from "./ui/FormField";
import StatusBadge from "./ui/StatusBadge";
import PageHeader from "./ui/PageHeader";

export default function AdminMedicamentos({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({
    nome: "",
    principio_ativo: "",
    dosagem: "",
    forma_farmaceutica: "comprimido",
    unidade_medida: "comprimido",
    estoque_atual: 0,
    estoque_minimo: 10,
    lote: "",
    validade: "",
    ativo: true,
  });

  const queryClient = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.list("nome"),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Medicamento.create(data),
    onSuccess: async (newMed, variables) => {
      queryClient.invalidateQueries({ queryKey: ["medicamentos"] });
      toast.success("Medicamento criado!");
      await registrarAuditoria({
        acao: "criar",
        modulo: "medicamentos",
        entidade: "Medicamento",
        registro_id: newMed.id,
        registro_descricao: variables.nome,
        dados_novos: variables
      });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Medicamento.update(id, data),
    onSuccess: async (updated, { id, data }) => {
      queryClient.invalidateQueries({ queryKey: ["medicamentos"] });
      toast.success("Medicamento atualizado!");
      await registrarAuditoria({
        acao: "editar",
        modulo: "medicamentos",
        entidade: "Medicamento",
        registro_id: id,
        registro_descricao: data.nome,
        dados_anteriores: editingItem,
        dados_novos: data
      });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Medicamento.delete(id),
    onSuccess: async (_, id) => {
      const medExcluido = items.find(m => m.id === id);
      queryClient.invalidateQueries({ queryKey: ["medicamentos"] });
      toast.success("Medicamento excluído!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "medicamentos",
        entidade: "Medicamento",
        registro_id: id,
        registro_descricao: medExcluido?.nome || "Medicamento",
        dados_anteriores: medExcluido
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
      nome: "",
      principio_ativo: "",
      dosagem: "",
      forma_farmaceutica: "comprimido",
      unidade_medida: "comprimido",
      estoque_atual: 0,
      estoque_minimo: 10,
      lote: "",
      validade: "",
      ativo: true,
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
    item.nome?.toLowerCase().includes(search.toLowerCase()) ||
    item.principio_ativo?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PainelResumoMedicamentos onRepor={canEdit ? handleEdit : undefined} />

      <PageHeader title="Medicamentos" description="Controle de medicamentos, estoque e validade.">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Buscar medicamento..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-56"
          />
        </div>
        <ExportarMedicamentosPDFPremium />
        {canEdit && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" /> Novo Medicamento
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar" : "Novo"} Medicamento</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <FormSection title="Identificação do Medicamento" description="Dados cadastrais e classificação">
                  <FormField label="Nome" required className="sm:col-span-2">
                    <Input value={formData.nome} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} required />
                  </FormField>
                  <FormField label="Princípio Ativo">
                    <Input value={formData.principio_ativo} onChange={(e) => setFormData({ ...formData, principio_ativo: e.target.value })} />
                  </FormField>
                  <FormField label="Dosagem" hint="Ex: 500mg, 10ml">
                    <Input value={formData.dosagem} onChange={(e) => setFormData({ ...formData, dosagem: e.target.value })} placeholder="Ex: 500mg" />
                  </FormField>
                  <FormField label="Forma Farmacêutica" required>
                    <Select value={formData.forma_farmaceutica} onValueChange={(value) => setFormData({ ...formData, forma_farmaceutica: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="comprimido">Comprimido</SelectItem>
                        <SelectItem value="capsula">Cápsula</SelectItem>
                        <SelectItem value="xarope">Xarope</SelectItem>
                        <SelectItem value="solucao">Solução</SelectItem>
                        <SelectItem value="pomada">Pomada</SelectItem>
                        <SelectItem value="creme">Creme</SelectItem>
                        <SelectItem value="injetavel">Injetável</SelectItem>
                        <SelectItem value="supositorio">Supositório</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>
                  <FormField label="Unidade de Medida" required>
                    <Select value={formData.unidade_medida} onValueChange={(value) => setFormData({ ...formData, unidade_medida: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="comprimido">Comprimido</SelectItem>
                        <SelectItem value="capsula">Cápsula</SelectItem>
                        <SelectItem value="frasco">Frasco</SelectItem>
                        <SelectItem value="bisnaga">Bisnaga</SelectItem>
                        <SelectItem value="ampola">Ampola</SelectItem>
                        <SelectItem value="unidade">Unidade</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>
                </FormSection>

                <FormSection title="Controle de Estoque" description="Quantidades, lote e validade">
                  <FormField label="Estoque Atual">
                    <Input type="number" value={formData.estoque_atual} onChange={(e) => setFormData({ ...formData, estoque_atual: Number(e.target.value) })} />
                  </FormField>
                  <FormField label="Estoque Mínimo" hint="Alerta de estoque baixo">
                    <Input type="number" value={formData.estoque_minimo} onChange={(e) => setFormData({ ...formData, estoque_minimo: Number(e.target.value) })} />
                  </FormField>
                  <FormField label="Lote">
                    <Input value={formData.lote} onChange={(e) => setFormData({ ...formData, lote: e.target.value })} />
                  </FormField>
                  <FormField label="Validade">
                    <Input type="date" value={formData.validade} onChange={(e) => setFormData({ ...formData, validade: e.target.value })} />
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
                <TableHead className="font-semibold text-gray-600">Nome</TableHead>
                <TableHead className="font-semibold text-gray-600">Dosagem</TableHead>
                <TableHead className="font-semibold text-gray-600">Forma</TableHead>
                <TableHead className="font-semibold text-gray-600">Estoque</TableHead>
                <TableHead className="font-semibold text-gray-600">Lote</TableHead>
                <TableHead className="font-semibold text-gray-600">Validade</TableHead>
                {canEdit && <TableHead className="font-semibold text-gray-600 text-right">Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => {
                const estoqueZerado = item.estoque_atual === 0;
                const estoqueBaixo = item.estoque_atual > 0 && item.estoque_atual <= (item.estoque_minimo || 0);
                return (
                  <TableRow key={item.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium text-gray-900">{item.nome}</TableCell>
                    <TableCell className="text-gray-600">{item.dosagem || "-"}</TableCell>
                    <TableCell><StatusBadge status="neutral">{item.forma_farmaceutica}</StatusBadge></TableCell>
                    <TableCell>
                      <StatusBadge
                        status={estoqueZerado ? "danger" : estoqueBaixo ? "warning" : "success"}
                        icon={estoqueZerado ? PackageX : estoqueBaixo ? AlertTriangle : PackageCheck}
                      >
                        {item.estoque_atual} {item.unidade_medida}
                      </StatusBadge>
                    </TableCell>
                    <TableCell className="text-gray-600">{item.lote || "-"}</TableCell>
                    <TableCell className="text-gray-600">{item.validade ? format(new Date(item.validade), "dd/MM/yyyy") : "-"}</TableCell>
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