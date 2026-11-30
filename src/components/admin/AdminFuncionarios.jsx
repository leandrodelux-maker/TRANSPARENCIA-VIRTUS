import { JORNADAS, jornadaDe } from "@/lib/jornadas";
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/admin/ui/Gaveta";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { registrarAuditoria } from "../utils/auditoria";
import ExportarFuncionariosPDFPremium from "./ExportarFuncionariosPDFPremium";
import FormSection from "./ui/FormSection";
import FormField from "./ui/FormField";
import StatusBadge from "./ui/StatusBadge";
import PageHeader from "./ui/PageHeader";
import SincronizarFolha from "./funcionarios/SincronizarFolha";

const setorLabels = {
  enfermagem: "Enfermagem",
  medico: "Médico",
  tecnico_enfermagem: "Téc. Enfermagem",
  farmacia: "Farmácia",
  laboratorio: "Laboratório",
  acs: "ACS",
  ace: "ACE",
  administrativo: "Administrativo",
  saude_bucal: "Saúde Bucal",
  motorista: "Motorista",
  guarda: "Guarda",
  limpeza: "Limpeza",
  manutencao: "Manutenção",
  outras_areas: "Outras Áreas",
};

const contratoLabels = {
  efetivo: "Efetivo",
  contrato: "Contrato",
  terceirizado: "Terceirizado",
  estagiario: "Estagiário",
};

const contratoCores = {
  efetivo: "success",
  contrato: "info",
  terceirizado: "warning",
  estagiario: "purple",
};

const SITUACOES = {
  ativo: { label: "Ativo", status: "success" },
  licenca: { label: "De licença", status: "warning" },
  inativo: { label: "Inativo", status: "neutral" },
};
const situacaoDe = (f) => f.situacao || (f.ativo === false ? "inativo" : "ativo");

export default function AdminFuncionarios({ canEdit }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [search, setSearch] = useState("");
  const [filtroSituacao, setFiltroSituacao] = useState("todos");
  const [filtroVinculo, setFiltroVinculo] = useState("todos");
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

  const unidadesMap = React.useMemo(() => {
    const map = {};
    unidades.forEach(u => { map[u.id] = u; });
    return map;
  }, [unidades]);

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

  const filteredItems = items.filter(item =>
    (filtroSituacao === "todos" || situacaoDe(item) === filtroSituacao) &&
    (filtroVinculo === "todos" || item.tipo_contrato === filtroVinculo)
  ).filter(item =>
    !search ||
    item.nome_completo?.toLowerCase().includes(search.toLowerCase()) ||
    item.cargo?.toLowerCase().includes(search.toLowerCase()) ||
    (setorLabels[item.setor] || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Funcionários" description="Gerencie servidores, vínculos, lotações e informações funcionais.">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Buscar servidor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-56"
          />
        </div>
        <Select value={filtroSituacao} onValueChange={setFiltroSituacao}>
          <SelectTrigger className="w-40" aria-label="Filtrar situação"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todas situações</SelectItem>
            {Object.entries(SITUACOES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filtroVinculo} onValueChange={setFiltroVinculo}>
          <SelectTrigger className="w-40" aria-label="Filtrar vínculo"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos vínculos</SelectItem>
            {Object.entries(contratoLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <ExportarFuncionariosPDFPremium />
        {canEdit && <SincronizarFolha funcionarios={items} />}
        {canEdit && (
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
              <form onSubmit={handleSubmit} className="space-y-6">
                <FormSection title="Dados do Servidor" description="Identificação e cargo">
                  <FormField label="Nome Completo" required className="sm:col-span-2">
                    <Input value={formData.nome_completo} onChange={(e) => setFormData({ ...formData, nome_completo: e.target.value })} required />
                  </FormField>
                  <FormField label="Cargo" required>
                    <Input value={formData.cargo} onChange={(e) => setFormData({ ...formData, cargo: e.target.value })} required />
                  </FormField>
                  <FormField label="Registro Profissional" hint="CRM, COREN, CRO, etc">
                    <Input value={formData.registro_profissional} onChange={(e) => setFormData({ ...formData, registro_profissional: e.target.value })} placeholder="CRM, COREN, etc" />
                  </FormField>
                </FormSection>

                <FormSection title="Lotação e Vínculo" description="Setor, unidade e tipo de contrato">
                  <FormField label="Setor" required>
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
                  </FormField>
                  <FormField label="Unidade">
                    <Select value={formData.unidade_id} onValueChange={(value) => setFormData({ ...formData, unidade_id: value })}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {unidades.map(u => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </FormField>
                  <FormField label="Jornada Semanal" required>
                    <Select value={jornadaDe(formData)} onValueChange={(j) => setFormData({ ...formData, regime_jornada: j, carga_horaria_semanal: JORNADAS[j].horas })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{Object.entries(JORNADAS).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormField>
                  <FormField label="Tipo de Contrato" required>
                    <Select value={formData.tipo_contrato} onValueChange={(value) => setFormData({ ...formData, tipo_contrato: value })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="efetivo">Efetivo</SelectItem>
                        <SelectItem value="contrato">Contrato</SelectItem>
                        <SelectItem value="terceirizado">Terceirizado</SelectItem>
                        <SelectItem value="estagiario">Estagiário</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>
                  <FormField label="Situação">
                    <Select value={situacaoDe(formData)} onValueChange={(s) => setFormData({ ...formData, situacao: s, ativo: s === "ativo" })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{Object.entries(SITUACOES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormField>
                  {situacaoDe(formData) !== "ativo" && (
                    <FormField label="Motivo / período">
                      <Input value={formData.situacao_observacao || ""} onChange={(e) => setFormData({ ...formData, situacao_observacao: e.target.value })} placeholder="Ex: Licença maternidade até 15/01/2027" />
                    </FormField>
                  )}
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

      <Card className="admin-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 border-b">
                <TableHead className="font-semibold text-gray-600">Servidor</TableHead>
                <TableHead className="font-semibold text-gray-600">Setor</TableHead>
                <TableHead className="font-semibold text-gray-600">Cargo</TableHead>
                <TableHead className="font-semibold text-gray-600">Unidade</TableHead>
                <TableHead className="font-semibold text-gray-600">Vínculo</TableHead>
                <TableHead className="font-semibold text-gray-600">Situação</TableHead>
                {canEdit && <TableHead className="font-semibold text-gray-600 text-right">Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow key={item.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium text-gray-900">
                    <div>
                      {item.nome_completo}
                      <span className="text-xs text-gray-400 block">{item.carga_horaria_semanal}h/sem</span>
                    </div>
                  </TableCell>
                  <TableCell><StatusBadge status="info">{setorLabels[item.setor] || item.setor}</StatusBadge></TableCell>
                  <TableCell className="text-gray-600">{item.cargo}</TableCell>
                  <TableCell className="text-gray-600 text-sm">{unidadesMap[item.unidade_id]?.nome || "-"}</TableCell>
                  <TableCell>
                    <StatusBadge status={contratoCores[item.tipo_contrato] || "neutral"}>
                      {contratoLabels[item.tipo_contrato] || item.tipo_contrato}
                    </StatusBadge>
                  </TableCell>
                  <TableCell>
                    {(() => { const s = situacaoDe(item); return (
                      <StatusBadge status={SITUACOES[s].status}><span title={item.situacao_observacao || ""}>{SITUACOES[s].label}</span></StatusBadge>
                    ); })()}
                  </TableCell>
                  {canEdit && (
                    <TableCell>
                      <div className="flex gap-1 justify-end">
                        <Select value={situacaoDe(item)} onValueChange={(s) => updateMutation.mutate({ id: item.id, data: { ...item, situacao: s, ativo: s === "ativo" } })}>
                          <SelectTrigger className="h-9 w-32" aria-label="Alterar situação"><SelectValue /></SelectTrigger>
                          <SelectContent>{Object.entries(SITUACOES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent>
                        </Select>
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