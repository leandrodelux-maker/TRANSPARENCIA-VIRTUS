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
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export default function AdminMovimentacoes({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    medicamento_id: "",
    tipo_movimentacao: "entrada",
    quantidade: 0,
    data_movimentacao: format(new Date(), "yyyy-MM-dd"),
    unidade_id: "",
    funcionario_responsavel_id: "",
    numero_atendimentos: 0,
    observacoes: "",
    nota_fiscal: "",
    fornecedor: "",
  });

  const queryClient = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["movimentacoes"],
    queryFn: () => base44.entities.MovimentacaoMedicamento.list("-data_movimentacao", 200),
  });

  const { data: medicamentos = [] } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.list("nome"),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const { data: funcionarios = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const movimentacao = await base44.entities.MovimentacaoMedicamento.create(data);
      
      // Atualizar estoque do medicamento
      const medicamento = medicamentos.find(m => m.id === data.medicamento_id);
      if (medicamento) {
        let novoEstoque = medicamento.estoque_atual || 0;
        if (data.tipo_movimentacao === "entrada") {
          novoEstoque += data.quantidade;
        } else {
          novoEstoque -= data.quantidade;
        }
        await base44.entities.Medicamento.update(data.medicamento_id, { estoque_atual: novoEstoque });
      }
      
      return movimentacao;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movimentacoes"] });
      queryClient.invalidateQueries({ queryKey: ["medicamentos"] });
      toast.success("Movimentação registrada!");
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (item) => {
      await base44.entities.MovimentacaoMedicamento.delete(item.id);
      
      // Reverter estoque
      const medicamento = medicamentos.find(m => m.id === item.medicamento_id);
      if (medicamento) {
        let novoEstoque = medicamento.estoque_atual || 0;
        if (item.tipo_movimentacao === "entrada") {
          novoEstoque -= item.quantidade;
        } else {
          novoEstoque += item.quantidade;
        }
        await base44.entities.Medicamento.update(item.medicamento_id, { estoque_atual: novoEstoque });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movimentacoes"] });
      queryClient.invalidateQueries({ queryKey: ["medicamentos"] });
      toast.success("Movimentação excluída!");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const resetForm = () => {
    setFormData({
      medicamento_id: "",
      tipo_movimentacao: "entrada",
      quantidade: 0,
      data_movimentacao: format(new Date(), "yyyy-MM-dd"),
      unidade_id: "",
      funcionario_responsavel_id: "",
      numero_atendimentos: 0,
      observacoes: "",
      nota_fiscal: "",
      fornecedor: "",
    });
    setDialogOpen(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Movimentações de Medicamentos</h2>
        {canEdit && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" /> Nova Movimentação
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Nova Movimentação</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Medicamento *</Label>
                    <Select value={formData.medicamento_id} onValueChange={(value) => setFormData({ ...formData, medicamento_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {medicamentos.map(m => <SelectItem key={m.id} value={m.id}>{m.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Tipo *</Label>
                    <Select value={formData.tipo_movimentacao} onValueChange={(value) => setFormData({ ...formData, tipo_movimentacao: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entrada">Entrada</SelectItem>
                        <SelectItem value="saida">Saída</SelectItem>
                        <SelectItem value="dispensacao">Dispensação</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Quantidade *</Label>
                    <Input type="number" value={formData.quantidade} onChange={(e) => setFormData({ ...formData, quantidade: Number(e.target.value) })} required />
                  </div>
                  <div>
                    <Label>Data *</Label>
                    <Input type="date" value={formData.data_movimentacao} onChange={(e) => setFormData({ ...formData, data_movimentacao: e.target.value })} required />
                  </div>
                  <div>
                    <Label>Unidade</Label>
                    <Select value={formData.unidade_id} onValueChange={(value) => setFormData({ ...formData, unidade_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Responsável</Label>
                    <Select value={formData.funcionario_responsavel_id} onValueChange={(value) => setFormData({ ...formData, funcionario_responsavel_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {funcionarios.map(f => <SelectItem key={f.id} value={f.id}>{f.nome_completo}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.tipo_movimentacao === "dispensacao" && (
                    <div>
                      <Label>Número de Atendimentos</Label>
                      <Input type="number" value={formData.numero_atendimentos} onChange={(e) => setFormData({ ...formData, numero_atendimentos: Number(e.target.value) })} />
                    </div>
                  )}

                  {formData.tipo_movimentacao === "entrada" && (
                    <>
                      <div>
                        <Label>Fornecedor</Label>
                        <Input value={formData.fornecedor} onChange={(e) => setFormData({ ...formData, fornecedor: e.target.value })} />
                      </div>
                      <div>
                        <Label>Nota Fiscal</Label>
                        <Input value={formData.nota_fiscal} onChange={(e) => setFormData({ ...formData, nota_fiscal: e.target.value })} />
                      </div>
                    </>
                  )}

                  <div className="col-span-2">
                    <Label>Observações</Label>
                    <Input value={formData.observacoes} onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })} />
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">Registrar</Button>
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
                <TableHead>Data</TableHead>
                <TableHead>Medicamento</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Quantidade</TableHead>
                <TableHead>Atendimentos</TableHead>
                <TableHead>Fornecedor/NF</TableHead>
                {canEdit && <TableHead>Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{format(new Date(item.data_movimentacao), "dd/MM/yyyy")}</TableCell>
                  <TableCell className="text-sm">{medicamentos.find(m => m.id === item.medicamento_id)?.nome || "N/A"}</TableCell>
                  <TableCell>
                    <Badge variant={item.tipo_movimentacao === "entrada" ? "success" : "default"}>
                      {item.tipo_movimentacao}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{item.quantidade}</TableCell>
                  <TableCell>{item.numero_atendimentos || "-"}</TableCell>
                  <TableCell className="text-sm">
                    {item.fornecedor && <div>{item.fornecedor}</div>}
                    {item.nota_fiscal && <div className="text-xs text-gray-500">NF: {item.nota_fiscal}</div>}
                    {!item.fornecedor && !item.nota_fiscal && "-"}
                  </TableCell>
                  {canEdit && (
                    <TableCell>
                      <Button size="icon" variant="ghost" onClick={() => { if (confirm("Deseja excluir? O estoque será revertido.")) deleteMutation.mutate(item); }}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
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