import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Search, Building2 } from "lucide-react";
import { toast } from "sonner";
import { registrarAuditoria } from "../utils/auditoria";
import FormSection from "./ui/FormSection";
import FormField from "./ui/FormField";
import StatusBadge from "./ui/StatusBadge";
import PageHeader from "./ui/PageHeader";

export default function AdminUnidades({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUnidade, setEditingUnidade] = useState(null);
  const [search, setSearch] = useState("");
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

  const filteredUnidades = unidades.filter(u =>
    !search ||
    u.nome?.toLowerCase().includes(search.toLowerCase()) ||
    u.tipo?.toLowerCase().includes(search.toLowerCase()) ||
    u.bairro?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Unidades de Saúde" description="Cadastre e gerencie as unidades de saúde do município.">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Buscar unidade..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-56"
          />
        </div>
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
              <form onSubmit={handleSubmit} className="space-y-6">
                <FormSection title="Identificação" description="Nome e tipo da unidade">
                  <FormField label="Nome da Unidade" required className="sm:col-span-2">
                    <Input
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      required
                    />
                  </FormField>
                  <FormField label="Tipo" required>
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
                  </FormField>
                  <FormField label="Telefone">
                    <Input
                      value={formData.telefone}
                      onChange={(e) =>
                        setFormData({ ...formData, telefone: e.target.value })
                      }
                    />
                  </FormField>
                </FormSection>

                <FormSection title="Localização e Funcionamento" description="Endereço e horários">
                  <FormField label="Endereço" required className="sm:col-span-2">
                    <Input
                      value={formData.endereco}
                      onChange={(e) =>
                        setFormData({ ...formData, endereco: e.target.value })
                      }
                      required
                    />
                  </FormField>
                  <FormField label="Bairro">
                    <Input
                      value={formData.bairro}
                      onChange={(e) =>
                        setFormData({ ...formData, bairro: e.target.value })
                      }
                    />
                  </FormField>
                  <FormField label="Horário de Funcionamento" hint="Ex: Segunda a Sexta, 7h às 17h">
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
                  </FormField>
                  <FormField label="Serviços Prestados" hint="Separados por vírgula" className="sm:col-span-2">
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
                  </FormField>
                </FormSection>

                <div className="flex justify-end gap-3 pt-4 border-t">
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
      </PageHeader>

      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 border-b">
                <TableHead className="font-semibold text-gray-600">Nome</TableHead>
                <TableHead className="font-semibold text-gray-600">Tipo</TableHead>
                <TableHead className="font-semibold text-gray-600">Endereço</TableHead>
                <TableHead className="font-semibold text-gray-600">Telefone</TableHead>
                <TableHead className="font-semibold text-gray-600">Situação</TableHead>
                {canEdit && <TableHead className="font-semibold text-gray-600 text-right">Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUnidades.map((unidade) => (
                <TableRow key={unidade.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium text-gray-900">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-gray-400 shrink-0" />
                      {unidade.nome}
                    </div>
                  </TableCell>
                  <TableCell><StatusBadge status="info">{unidade.tipo}</StatusBadge></TableCell>
                  <TableCell className="text-sm text-gray-600">{unidade.endereco}</TableCell>
                  <TableCell className="text-gray-600">{unidade.telefone || "-"}</TableCell>
                  <TableCell>
                    <StatusBadge status={unidade.ativa ? "success" : "neutral"}>
                      {unidade.ativa ? "Ativa" : "Inativa"}
                    </StatusBadge>
                  </TableCell>
                  {canEdit && (
                    <TableCell>
                      <div className="flex gap-1 justify-end">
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