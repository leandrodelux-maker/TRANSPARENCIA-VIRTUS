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
import ExportarFuncionariosPDFPremium from "./ExportarFuncionariosPDFPremium";

export default function AdminFuncionarios({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    nome_completo: "",
    setor: "administrativo",
    cargo: "",
    unidade_id: "",
    carga_horaria_semanal: 40,
    tipo_contrato: "efetivo",
    registro_profissional: "",
    ativo: true,
  });

  const queryClient = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list("-created_date"),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Funcionario.create(data),
    onSuccess: async (newFunc, variables) => {
      queryClient.invalidateQueries({ queryKey: ["funcionarios"] });
      toast.success("Funcionário criado!");
      await registrarAuditoria({
        acao: "criar",
        modulo: "funcionarios",
        entidade: "Funcionario",
        registro_id: newFunc.id,
        registro_descricao: variables.nome_completo,
        dados_novos: variables
      });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Funcionario.update(id, data),
    onSuccess: async (updated, { id, data }) => {
      queryClient.invalidateQueries({ queryKey: ["funcionarios"] });
      toast.success("Funcionário atualizado!");
      await registrarAuditoria({
        acao: "editar",
        modulo: "funcionarios",
        entidade: "Funcionario",
        registro_id: id,
        registro_descricao: data.nome_completo,
        dados_anteriores: editingItem,
        dados_novos: data
      });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Funcionario.delete(id),
    onSuccess: async (_, id) => {
      const funcExcluido = items.find(f => f.id === id);
      queryClient.invalidateQueries({ queryKey: ["funcionarios"] });
      toast.success("Funcionário excluído!");
      await registrarAuditoria({
        acao: "excluir",
        modulo: "funcionarios",
        entidade: "Funcionario",
        registro_id: id,
        registro_descricao: funcExcluido?.nome_completo || "Funcionário",
        dados_anteriores: funcExcluido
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
      nome_completo: "",
      setor: "administrativo",
      cargo: "",
      unidade_id: "",
      carga_horaria_semanal: 40,
      tipo_contrato: "efetivo",
      registro_profissional: "",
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
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Funcionários</h2>
        {canEdit && (
          <div className="flex gap-2">
            <ExportarFuncionariosPDFPremium />
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" /> Novo Funcionário
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Editar" : "Novo"} Funcionário</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Nome Completo *</Label>
                    <Input value={formData.nome_completo} onChange={(e) => setFormData({ ...formData, nome_completo: e.target.value })} required />
                  </div>
                  <div>
                    <Label>Setor *</Label>
                    <Select value={formData.setor} onValueChange={(value) => setFormData({ ...formData, setor: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="enfermagem">Enfermagem</SelectItem>
                        <SelectItem value="medico">Médico</SelectItem>
                        <SelectItem value="tecnico_enfermagem">Técnico de Enfermagem</SelectItem>
                        <SelectItem value="farmacia">Farmácia</SelectItem>
                        <SelectItem value="laboratorio">Laboratório</SelectItem>
                        <SelectItem value="acs">ACS</SelectItem>
                        <SelectItem value="ace">ACE</SelectItem>
                        <SelectItem value="administrativo">Administrativo</SelectItem>
                        <SelectItem value="saude_bucal">Saúde Bucal</SelectItem>
                        <SelectItem value="motorista">Motorista</SelectItem>
                        <SelectItem value="guarda">Guarda</SelectItem>
                        <SelectItem value="limpeza">Limpeza</SelectItem>
                        <SelectItem value="manutencao">Manutenção</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Cargo *</Label>
                    <Input value={formData.cargo} onChange={(e) => setFormData({ ...formData, cargo: e.target.value })} required />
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
                    <Label>Carga Horária Semanal *</Label>
                    <Input type="number" value={formData.carga_horaria_semanal} onChange={(e) => setFormData({ ...formData, carga_horaria_semanal: Number(e.target.value) })} required />
                  </div>
                  <div>
                    <Label>Tipo de Contrato *</Label>
                    <Select value={formData.tipo_contrato} onValueChange={(value) => setFormData({ ...formData, tipo_contrato: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="efetivo">Efetivo</SelectItem>
                        <SelectItem value="contrato">Contrato</SelectItem>
                        <SelectItem value="terceirizado">Terceirizado</SelectItem>
                        <SelectItem value="estagiario">Estagiário</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Registro Profissional</Label>
                    <Input value={formData.registro_profissional} onChange={(e) => setFormData({ ...formData, registro_profissional: e.target.value })} placeholder="CRM, COREN, etc" />
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">{editingItem ? "Atualizar" : "Criar"}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          </div>
        )}
      </div>

      <Card>
        <CardContent className="p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Setor</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Carga Horária</TableHead>
                <TableHead>Status</TableHead>
                {canEdit && <TableHead>Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.nome_completo}</TableCell>
                  <TableCell><Badge variant="secondary">{item.setor}</Badge></TableCell>
                  <TableCell>{item.cargo}</TableCell>
                  <TableCell>{item.carga_horaria_semanal}h/sem</TableCell>
                  <TableCell><Badge variant={item.ativo ? "success" : "secondary"}>{item.ativo ? "Ativo" : "Inativo"}</Badge></TableCell>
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