import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { TrendingUp, TrendingDown, Settings } from "lucide-react";

export default function HistoricoMedicamento({ medicamento, open, onClose }) {
  const { data: movimentacoes = [], isLoading } = useQuery({
    queryKey: ["movimentacoes-medicamento", medicamento?.id],
    queryFn: () => base44.entities.MovimentacaoMedicamento.filter({ medicamento_id: medicamento.id }, "-data_movimentacao"),
    enabled: !!medicamento?.id,
  });

  const { data: funcionarios = [] } = useQuery({
    queryKey: ["funcionarios"],
    queryFn: () => base44.entities.Funcionario.list(),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.list(),
  });

  const getFuncionarioNome = (id) => funcionarios.find(f => f.id === id)?.nome_completo || "N/A";
  const getUnidadeNome = (id) => unidades.find(u => u.id === id)?.nome || "N/A";

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Histórico: {medicamento?.nome}</DialogTitle>
          <div className="text-sm text-gray-600">
            Estoque atual: <span className="font-semibold">{medicamento?.estoque_atual} {medicamento?.unidade_medida}</span>
          </div>
        </DialogHeader>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 text-green-700">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm font-medium">Entradas</span>
                </div>
                <p className="text-2xl font-bold text-green-700 mt-1">
                  {movimentacoes.filter(m => m.tipo_movimentacao === "entrada").reduce((sum, m) => sum + m.quantidade, 0)}
                </p>
              </div>
              <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-center gap-2 text-red-700">
                  <TrendingDown className="w-4 h-4" />
                  <span className="text-sm font-medium">Saídas</span>
                </div>
                <p className="text-2xl font-bold text-red-700 mt-1">
                  {movimentacoes.filter(m => m.tipo_movimentacao === "saida" || m.tipo_movimentacao === "dispensacao").reduce((sum, m) => sum + m.quantidade, 0)}
                </p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 text-blue-700">
                  <Settings className="w-4 h-4" />
                  <span className="text-sm font-medium">Ajustes</span>
                </div>
                <p className="text-2xl font-bold text-blue-700 mt-1">
                  {movimentacoes.filter(m => m.tipo_movimentacao === "ajuste").length}
                </p>
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Responsável</TableHead>
                  <TableHead>Unidade</TableHead>
                  <TableHead>Detalhes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movimentacoes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-gray-500">
                      Nenhuma movimentação registrada
                    </TableCell>
                  </TableRow>
                ) : (
                  movimentacoes.map((mov) => (
                    <TableRow key={mov.id}>
                      <TableCell className="text-sm">
                        {format(new Date(mov.data_movimentacao), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            mov.tipo_movimentacao === "entrada" ? "success" :
                            mov.tipo_movimentacao === "ajuste" ? "default" : "destructive"
                          }
                        >
                          {mov.tipo_movimentacao}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {mov.tipo_movimentacao === "entrada" ? "+" : "-"}{mov.quantidade}
                      </TableCell>
                      <TableCell className="text-sm">{getFuncionarioNome(mov.funcionario_responsavel_id)}</TableCell>
                      <TableCell className="text-sm">{getUnidadeNome(mov.unidade_id)}</TableCell>
                      <TableCell className="text-sm max-w-xs">
                        {mov.fornecedor && <div><strong>Fornecedor:</strong> {mov.fornecedor}</div>}
                        {mov.nota_fiscal && <div><strong>NF:</strong> {mov.nota_fiscal}</div>}
                        {mov.lote_entrada && <div><strong>Lote:</strong> {mov.lote_entrada}</div>}
                        {mov.validade_entrada && <div><strong>Validade:</strong> {format(new Date(mov.validade_entrada), "dd/MM/yyyy")}</div>}
                        {mov.justificativa_ajuste && <div><strong>Justificativa:</strong> {mov.justificativa_ajuste}</div>}
                        {mov.numero_atendimentos > 0 && <div><strong>Atendimentos:</strong> {mov.numero_atendimentos}</div>}
                        {mov.observacoes && <div className="text-gray-600">{mov.observacoes}</div>}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}