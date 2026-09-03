import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, History, TrendingDown, TrendingUp, Settings, Search } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import HistoricoMedicamento from "./HistoricoMedicamento";
import StatusBadge from "./ui/StatusBadge";
import PageHeader from "./ui/PageHeader";

export default function AdminMovimentacoes({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tipoMovimentacao, setTipoMovimentacao] = useState("entrada");
  const [search, setSearch] = useState("");
  const [medicamentoHistorico, setMedicamentoHistorico] = useState(null);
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
    lote_entrada: "",
    validade_entrada: "",
    justificativa_ajuste: "",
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
      tipo_movimentacao: tipoMovimentacao,
      quantidade: 0,
      data_movimentacao: format(new Date(), "yyyy-MM-dd"),
      unidade_id: "",
      funcionario_responsavel_id: "",
      numero_atendimentos: 0,
      observacoes: "",
      nota_fiscal: "",
      fornecedor: "",
      lote_entrada: "",
      validade_entrada: "",
      justificativa_ajuste: "",
    });
    setDialogOpen(false);
  };

  return (
    <div>
      <HistoricoMedicamento
        medicamento={medicamentoHistorico}
        open={!!medicamentoHistorico}
        onClose={() => setMedicamentoHistorico(null)}
      />

      <PageHeader title="Movimentações de Medicamentos" description="Entradas, saídas, dispensações e ajustes de estoque.">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Buscar movimentação..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-56"
          />
        </div>
        {canEdit && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" /> Nova Movimentação
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Registrar Movimentação de Estoque</DialogTitle>
              </DialogHeader>
              
              <Tabs value={tipoMovimentacao} onValueChange={(v) => { setTipoMovimentacao(v); setFormData({ ...formData, tipo_movimentacao: v }); }}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="entrada" className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" /> Entrada
                  </TabsTrigger>
                  <TabsTrigger value="saida" className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4" /> Saída
                  </TabsTrigger>
                  <TabsTrigger value="dispensacao" className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4" /> Dispensação
                  </TabsTrigger>
                  <TabsTrigger value="ajuste" className="flex items-center gap-2">
                    <Settings className="w-4 h-4" /> Ajuste
                  </TabsTrigger>
                </TabsList>

                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label>Medicamento *</Label>
                      <Select value={formData.medicamento_id} onValueChange={(value) => setFormData({ ...formData, medicamento_id: value })}>
                        <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                        <SelectContent>
                          {medicamentos.map(m => (
                            <SelectItem key={m.id} value={m.id}>
                              {m.nome} - Estoque: {m.estoque_atual} {m.unidade_medida}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Quantidade *</Label>
                      <Input type="number" min="0" value={formData.quantidade} onChange={(e) => setFormData({ ...formData, quantidade: Number(e.target.value) })} required />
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
                  </div>

                  <TabsContent value="entrada" className="space-y-4 mt-0">
                    <div className="grid grid-cols-2 gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="col-span-2">
                        <Label className="text-green-800">Informações da Entrada</Label>
                      </div>
                      <div>
                        <Label>Fornecedor *</Label>
                        <Input value={formData.fornecedor} onChange={(e) => setFormData({ ...formData, fornecedor: e.target.value })} required={tipoMovimentacao === "entrada"} />
                      </div>
                      <div>
                        <Label>Nota Fiscal</Label>
                        <Input value={formData.nota_fiscal} onChange={(e) => setFormData({ ...formData, nota_fiscal: e.target.value })} />
                      </div>
                      <div>
                        <Label>Lote *</Label>
                        <Input value={formData.lote_entrada} onChange={(e) => setFormData({ ...formData, lote_entrada: e.target.value })} required={tipoMovimentacao === "entrada"} placeholder="Número do lote" />
                      </div>
                      <div>
                        <Label>Validade *</Label>
                        <Input type="date" value={formData.validade_entrada} onChange={(e) => setFormData({ ...formData, validade_entrada: e.target.value })} required={tipoMovimentacao === "entrada"} />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="saida" className="space-y-4 mt-0">
                    <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                      <Label className="text-red-800">Observações da Saída</Label>
                      <Textarea 
                        value={formData.observacoes} 
                        onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })} 
                        placeholder="Motivo da saída, destino, etc."
                        className="mt-2"
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="dispensacao" className="space-y-4 mt-0">
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                          <Label className="text-blue-800">Informações da Dispensação</Label>
                        </div>
                        <div>
                          <Label>Número de Atendimentos</Label>
                          <Input type="number" min="0" value={formData.numero_atendimentos} onChange={(e) => setFormData({ ...formData, numero_atendimentos: Number(e.target.value) })} />
                        </div>
                        <div>
                          <Label>Observações</Label>
                          <Input value={formData.observacoes} onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })} />
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="ajuste" className="space-y-4 mt-0">
                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <Label className="text-yellow-800">Justificativa do Ajuste *</Label>
                      <Textarea 
                        value={formData.justificativa_ajuste} 
                        onChange={(e) => setFormData({ ...formData, justificativa_ajuste: e.target.value })} 
                        placeholder="Descreva o motivo do ajuste manual (perda, vencimento, erro de contagem, etc.)"
                        className="mt-2"
                        required={tipoMovimentacao === "ajuste"}
                      />
                      <p className="text-xs text-yellow-700 mt-2">
                        * Ajustes manuais devem ser justificados adequadamente para auditoria
                      </p>
                    </div>
                  </TabsContent>

                  <div className="flex justify-end gap-3 border-t pt-4">
                    <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
                    <Button type="submit" className="bg-green-600 hover:bg-green-700">Registrar Movimentação</Button>
                  </div>
                </form>
              </Tabs>
            </DialogContent>
          </Dialog>
        )}
      </PageHeader>

      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 border-b">
                <TableHead className="font-semibold text-gray-600">Data</TableHead>
                <TableHead className="font-semibold text-gray-600">Medicamento</TableHead>
                <TableHead className="font-semibold text-gray-600">Tipo</TableHead>
                <TableHead className="font-semibold text-gray-600">Quantidade</TableHead>
                <TableHead className="font-semibold text-gray-600">Responsável</TableHead>
                <TableHead className="font-semibold text-gray-600">Detalhes</TableHead>
                <TableHead className="font-semibold text-gray-600 text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items
                .filter(item => {
                  if (!search) return true;
                  const med = medicamentos.find(m => m.id === item.medicamento_id);
                  return med?.nome?.toLowerCase().includes(search.toLowerCase()) ||
                    item.tipo_movimentacao?.toLowerCase().includes(search.toLowerCase());
                })
                .map((item) => {
                const med = medicamentos.find(m => m.id === item.medicamento_id);
                return (
                  <TableRow key={item.id} className="hover:bg-gray-50">
                    <TableCell className="text-sm text-gray-600">{format(new Date(item.data_movimentacao), "dd/MM/yyyy")}</TableCell>
                    <TableCell className="font-medium text-gray-900">{med?.nome || "N/A"}</TableCell>
                    <TableCell>
                      <StatusBadge status={
                        item.tipo_movimentacao === "entrada" ? "success" :
                        item.tipo_movimentacao === "dispensacao" ? "info" :
                        item.tipo_movimentacao === "saida" ? "danger" : "warning"
                      }>
                        {item.tipo_movimentacao}
                      </StatusBadge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {item.tipo_movimentacao === "entrada" ? "+" : "-"}{item.quantidade}
                    </TableCell>
                    <TableCell className="text-sm">
                      {funcionarios.find(f => f.id === item.funcionario_responsavel_id)?.nome_completo || "-"}
                    </TableCell>
                    <TableCell className="text-sm max-w-xs">
                      {item.fornecedor && <div><strong>Fornecedor:</strong> {item.fornecedor}</div>}
                      {item.lote_entrada && <div><strong>Lote:</strong> {item.lote_entrada}</div>}
                      {item.justificativa_ajuste && <div className="text-yellow-700"><strong>Ajuste:</strong> {item.justificativa_ajuste}</div>}
                      {item.numero_atendimentos > 0 && <div>{item.numero_atendimentos} atendimentos</div>}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 justify-end">
                        <Button 
                          size="icon" 
                          variant="ghost"
                          onClick={() => setMedicamentoHistorico(med)}
                          title="Ver histórico"
                        >
                          <History className="w-4 h-4 text-blue-500" />
                        </Button>
                        {canEdit && (
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => { if (confirm("Deseja excluir? O estoque será revertido.")) deleteMutation.mutate(item); }}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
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