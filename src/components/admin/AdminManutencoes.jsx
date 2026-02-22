import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Wrench, History, Pencil, Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { registrarAuditoria } from "../utils/auditoria";

export default function AdminManutencoes({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [historicoVeiculo, setHistoricoVeiculo] = useState(null);
  const [formData, setFormData] = useState({
    veiculo_id: "",
    tipo: "preventiva",
    status: "agendada",
    data_agendada: format(new Date(), "yyyy-MM-dd"),
    data_conclusao: "",
    km_veiculo: 0,
    descricao: "",
    oficina: "",
    valor: 0,
    pecas_trocadas: "",
    observacoes: "",
    funcionario_responsavel_id: "",
  });

  const queryClient = useQueryClient();
  const { data: manutencoes = [] } = useQuery({
    queryKey: ["manutencoes"],
    queryFn: () => base44.entities.ManutencaoVeiculo.list("-data_agendada", 200),
  });

  const { data: veiculos = [] } = useQuery({
    queryKey: ["veiculos"],
    queryFn: () => base44.entities.Veiculo.list(),
  });

  const { data: funcionarios = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ManutencaoVeiculo.create(data),
    onSuccess: async (newMan, variables) => {
      queryClient.invalidateQueries({ queryKey: ["manutencoes"] });
      toast.success("Manutenção registrada!");
      const veiculo = veiculos.find(v => v.id === variables.veiculo_id);
      await registrarAuditoria({
        acao: "criar",
        modulo: "manutencoes",
        entidade: "ManutencaoVeiculo",
        registro_id: newMan.id,
        registro_descricao: `${veiculo?.placa || 'Veículo'} - ${variables.descricao}`,
        dados_novos: variables
      });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ManutencaoVeiculo.update(id, data),
    onSuccess: async (updated, { id, data }) => {
      queryClient.invalidateQueries({ queryKey: ["manutencoes"] });
      toast.success("Manutenção atualizada!");
      const veiculo = veiculos.find(v => v.id === data.veiculo_id);
      await registrarAuditoria({
        acao: "editar",
        modulo: "manutencoes",
        entidade: "ManutencaoVeiculo",
        registro_id: id,
        registro_descricao: `${veiculo?.placa || 'Veículo'} - ${data.descricao}`,
        dados_anteriores: editingItem,
        dados_novos: data
      });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ManutencaoVeiculo.delete(id),
    onSuccess: async (_, id) => {
      const manExcluida = manutencoes.find(m => m.id === id);
      const veiculo = veiculos.find(v => v.id === manExcluida?.veiculo_id);
      queryClient.invalidateQueries({ queryKey: ["manutencoes"] });
      toast.success("Manutenção excluída!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "manutencoes",
        entidade: "ManutencaoVeiculo",
        registro_id: id,
        registro_descricao: manExcluida ? `${veiculo?.placa || 'Veículo'} - ${manExcluida.descricao}` : "Manutenção",
        dados_anteriores: manExcluida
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
      tipo: "preventiva",
      status: "agendada",
      data_agendada: format(new Date(), "yyyy-MM-dd"),
      data_conclusao: "",
      km_veiculo: 0,
      descricao: "",
      oficina: "",
      valor: 0,
      pecas_trocadas: "",
      observacoes: "",
      funcionario_responsavel_id: "",
    });
    setEditingItem(null);
    setDialogOpen(false);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData(item);
    setDialogOpen(true);
  };

  const getVeiculoInfo = (id) => {
    const veiculo = veiculos.find(v => v.id === id);
    return veiculo ? `${veiculo.placa} - ${veiculo.modelo}` : "N/A";
  };

  const getFuncionarioNome = (id) => funcionarios.find(f => f.id === id)?.nome_completo || "N/A";

  const agendadas = manutencoes.filter(m => m.status === "agendada");
  const emAndamento = manutencoes.filter(m => m.status === "em_andamento");
  const concluidas = manutencoes.filter(m => m.status === "concluida");

  const HistoricoVeiculoDialog = () => {
    if (!historicoVeiculo) return null;
    
    const historico = manutencoes.filter(m => m.veiculo_id === historicoVeiculo.id);
    
    return (
      <Dialog open={!!historicoVeiculo} onOpenChange={() => setHistoricoVeiculo(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Histórico: {getVeiculoInfo(historicoVeiculo.id)}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                  <p className="text-sm text-blue-600">Total de Manutenções</p>
                  <p className="text-2xl font-bold text-blue-700">{historico.length}</p>
                </CardContent>
              </Card>
              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-4">
                  <p className="text-sm text-green-600">Preventivas</p>
                  <p className="text-2xl font-bold text-green-700">
                    {historico.filter(h => h.tipo === "preventiva").length}
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-red-50 border-red-200">
                <CardContent className="p-4">
                  <p className="text-sm text-red-600">Corretivas</p>
                  <p className="text-2xl font-bold text-red-700">
                    {historico.filter(h => h.tipo === "corretiva").length}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {historico.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell className="text-sm">
                      {format(new Date(h.data_agendada), "dd/MM/yyyy", { locale: ptBR })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={h.tipo === "preventiva" ? "default" : "destructive"}>
                        {h.tipo}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={h.status === "concluida" ? "success" : "secondary"}>
                        {h.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm max-w-xs truncate">{h.descricao}</TableCell>
                    <TableCell>R$ {h.valor?.toFixed(2) || "0.00"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div>
      <HistoricoVeiculoDialog />

      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Manutenções de Veículos</h2>
          <p className="text-sm text-gray-600">Gerencie manutenções preventivas e corretivas</p>
        </div>
        {canEdit && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" /> Nova Manutenção
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar" : "Registrar"} Manutenção</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Veículo *</Label>
                    <Select value={formData.veiculo_id} onValueChange={(value) => setFormData({ ...formData, veiculo_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {veiculos.map(v => (
                          <SelectItem key={v.id} value={v.id}>
                            {v.placa} - {v.modelo} ({v.tipo})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Tipo *</Label>
                    <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="preventiva">Preventiva</SelectItem>
                        <SelectItem value="corretiva">Corretiva</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Status *</Label>
                    <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="agendada">Agendada</SelectItem>
                        <SelectItem value="em_andamento">Em Andamento</SelectItem>
                        <SelectItem value="concluida">Concluída</SelectItem>
                        <SelectItem value="cancelada">Cancelada</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Data Agendada *</Label>
                    <Input type="date" value={formData.data_agendada} onChange={(e) => setFormData({ ...formData, data_agendada: e.target.value })} required />
                  </div>
                  <div>
                    <Label>Data Conclusão</Label>
                    <Input type="date" value={formData.data_conclusao} onChange={(e) => setFormData({ ...formData, data_conclusao: e.target.value })} />
                  </div>
                  <div>
                    <Label>KM do Veículo</Label>
                    <Input type="number" value={formData.km_veiculo} onChange={(e) => setFormData({ ...formData, km_veiculo: Number(e.target.value) })} />
                  </div>
                  <div>
                    <Label>Valor (R$)</Label>
                    <Input type="number" step="0.01" value={formData.valor} onChange={(e) => setFormData({ ...formData, valor: Number(e.target.value) })} />
                  </div>
                  <div className="col-span-2">
                    <Label>Descrição do Serviço *</Label>
                    <Textarea value={formData.descricao} onChange={(e) => setFormData({ ...formData, descricao: e.target.value })} required />
                  </div>
                  <div>
                    <Label>Oficina/Responsável</Label>
                    <Input value={formData.oficina} onChange={(e) => setFormData({ ...formData, oficina: e.target.value })} />
                  </div>
                  <div>
                    <Label>Responsável pelo Registro</Label>
                    <Select value={formData.funcionario_responsavel_id} onValueChange={(value) => setFormData({ ...formData, funcionario_responsavel_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {funcionarios.map(f => <SelectItem key={f.id} value={f.id}>{f.nome_completo}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2">
                    <Label>Peças Trocadas</Label>
                    <Textarea value={formData.pecas_trocadas} onChange={(e) => setFormData({ ...formData, pecas_trocadas: e.target.value })} placeholder="Liste as peças que foram trocadas" />
                  </div>
                  <div className="col-span-2">
                    <Label>Observações</Label>
                    <Textarea value={formData.observacoes} onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })} />
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">
                    {editingItem ? "Atualizar" : "Registrar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Tabs defaultValue="todas">
        <TabsList>
          <TabsTrigger value="todas">Todas ({manutencoes.length})</TabsTrigger>
          <TabsTrigger value="agendadas">Agendadas ({agendadas.length})</TabsTrigger>
          <TabsTrigger value="andamento">Em Andamento ({emAndamento.length})</TabsTrigger>
          <TabsTrigger value="concluidas">Concluídas ({concluidas.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="todas">
          <Card>
            <CardContent className="p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Veículo</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {manutencoes.map((item) => {
                    const veiculo = veiculos.find(v => v.id === item.veiculo_id);
                    return (
                      <TableRow key={item.id}>
                        <TableCell className="text-sm">
                          {format(new Date(item.data_agendada), "dd/MM/yyyy", { locale: ptBR })}
                        </TableCell>
                        <TableCell className="font-medium">{getVeiculoInfo(item.veiculo_id)}</TableCell>
                        <TableCell>
                          <Badge variant={item.tipo === "preventiva" ? "default" : "destructive"}>
                            {item.tipo}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            item.status === "concluida" ? "success" :
                            item.status === "em_andamento" ? "default" : "secondary"
                          }>
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm max-w-xs truncate">{item.descricao}</TableCell>
                        <TableCell>R$ {item.valor?.toFixed(2) || "0.00"}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => setHistoricoVeiculo(veiculo)}
                              title="Ver histórico"
                            >
                              <History className="w-4 h-4 text-blue-500" />
                            </Button>
                            {canEdit && (
                              <>
                                <Button size="icon" variant="ghost" onClick={() => handleEdit(item)}>
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => { if (confirm("Deseja excluir?")) deleteMutation.mutate(item.id); }}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                              </>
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
        </TabsContent>

        <TabsContent value="agendadas">
          <Card>
            <CardContent className="p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Veículo</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Oficina</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {agendadas.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{format(new Date(item.data_agendada), "dd/MM/yyyy")}</TableCell>
                      <TableCell>{getVeiculoInfo(item.veiculo_id)}</TableCell>
                      <TableCell>
                        <Badge variant={item.tipo === "preventiva" ? "default" : "destructive"}>
                          {item.tipo}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{item.descricao}</TableCell>
                      <TableCell>{item.oficina || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="andamento">
          <Card>
            <CardContent className="p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Veículo</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Oficina</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {emAndamento.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{getVeiculoInfo(item.veiculo_id)}</TableCell>
                      <TableCell>
                        <Badge variant={item.tipo === "preventiva" ? "default" : "destructive"}>
                          {item.tipo}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{item.descricao}</TableCell>
                      <TableCell>{item.oficina || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="concluidas">
          <Card>
            <CardContent className="p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Conclusão</TableHead>
                    <TableHead>Veículo</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {concluidas.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        {item.data_conclusao ? format(new Date(item.data_conclusao), "dd/MM/yyyy") : "-"}
                      </TableCell>
                      <TableCell>{getVeiculoInfo(item.veiculo_id)}</TableCell>
                      <TableCell>
                        <Badge variant={item.tipo === "preventiva" ? "default" : "destructive"}>
                          {item.tipo}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{item.descricao}</TableCell>
                      <TableCell>R$ {item.valor?.toFixed(2) || "0.00"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}