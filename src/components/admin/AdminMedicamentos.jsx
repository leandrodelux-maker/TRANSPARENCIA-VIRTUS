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
import { format } from "date-fns";
import PainelResumoMedicamentos from "./PainelResumoMedicamentos";
import ExportarMedicamentosPDFPremium from "./ExportarMedicamentosPDFPremium";
import { registrarAuditoria } from "../utils/auditoria";

export default function AdminMedicamentos({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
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

  return (
    <div>
      <PainelResumoMedicamentos onRepor={canEdit ? handleEdit : undefined} />
      
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Medicamentos</h2>
        <div className="flex gap-2">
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
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label>Nome *</Label>
                      <Input value={formData.nome} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} required />
                    </div>
                    <div>
                      <Label>Princípio Ativo</Label>
                      <Input value={formData.principio_ativo} onChange={(e) => setFormData({ ...formData, principio_ativo: e.target.value })} />
                    </div>
                    <div>
                      <Label>Dosagem</Label>
                      <Input value={formData.dosagem} onChange={(e) => setFormData({ ...formData, dosagem: e.target.value })} placeholder="Ex: 500mg" />
                    </div>
                    <div>
                      <Label>Forma Farmacêutica *</Label>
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
                    </div>
                    <div>
                      <Label>Unidade de Medida *</Label>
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
                    </div>
                    <div>
                      <Label>Estoque Atual</Label>
                      <Input type="number" value={formData.estoque_atual} onChange={(e) => setFormData({ ...formData, estoque_atual: Number(e.target.value) })} />
                    </div>
                    <div>
                      <Label>Estoque Mínimo</Label>
                      <Input type="number" value={formData.estoque_minimo} onChange={(e) => setFormData({ ...formData, estoque_minimo: Number(e.target.value) })} />
                    </div>
                    <div>
                      <Label>Lote</Label>
                      <Input value={formData.lote} onChange={(e) => setFormData({ ...formData, lote: e.target.value })} />
                    </div>
                    <div>
                      <Label>Validade</Label>
                      <Input type="date" value={formData.validade} onChange={(e) => setFormData({ ...formData, validade: e.target.value })} />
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
      </div>

      <Card>
        <CardContent className="p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Dosagem</TableHead>
                <TableHead>Forma</TableHead>
                <TableHead>Estoque</TableHead>
                <TableHead>Lote</TableHead>
                <TableHead>Validade</TableHead>
                {canEdit && <TableHead>Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.nome}</TableCell>
                  <TableCell>{item.dosagem}</TableCell>
                  <TableCell><Badge variant="secondary">{item.forma_farmaceutica}</Badge></TableCell>
                  <TableCell>
                    <Badge variant={item.estoque_atual === 0 ? "destructive" : item.estoque_atual <= (item.estoque_minimo || 0) ? "warning" : "success"}>
                      {item.estoque_atual} {item.unidade_medida}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.lote || "-"}</TableCell>
                  <TableCell>{item.validade ? format(new Date(item.validade), "dd/MM/yyyy") : "-"}</TableCell>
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