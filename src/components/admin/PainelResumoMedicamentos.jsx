import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Package,
  PackageCheck,
  PackageX,
  TrendingDown,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

export default function PainelResumoMedicamentos({ onRepor }) {
  const { data: medicamentos = [], isLoading } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.filter({ ativo: true }),
  });

  const { zerados, baixos, ok, total } = useMemo(() => {
    const zerados = medicamentos.filter((m) => m.estoque_atual === 0);
    const baixos = medicamentos.filter(
      (m) => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0)
    );
    const ok = medicamentos.filter(
      (m) => m.estoque_atual > (m.estoque_minimo || 0)
    );
    return { zerados, baixos, ok, total: medicamentos.length };
  }, [medicamentos]);

  // Lista priorizada: zerados primeiro, depois baixos
  const reposicao = useMemo(
    () =>
      [...zerados, ...baixos].sort((a, b) => {
        const defA = (a.estoque_minimo || 0) - a.estoque_atual;
        const defB = (b.estoque_minimo || 0) - b.estoque_atual;
        return defB - defA;
      }),
    [zerados, baixos]
  );

  const totalAlertas = zerados.length + baixos.length;

  const stats = [
    {
      label: "Total Cadastrados",
      value: total,
      icon: Package,
      color: "text-blue-700",
      bg: "bg-blue-50",
      border: "border-blue-200",
    },
    {
      label: "Estoque Normal",
      value: ok.length,
      icon: PackageCheck,
      color: "text-green-700",
      bg: "bg-green-50",
      border: "border-green-200",
    },
    {
      label: "Estoque Baixo",
      value: baixos.length,
      icon: TrendingDown,
      color: "text-orange-700",
      bg: "bg-orange-50",
      border: "border-orange-200",
    },
    {
      label: "Estoque Zerado",
      value: zerados.length,
      icon: PackageX,
      color: "text-red-700",
      bg: "bg-red-50",
      border: "border-red-200",
    },
  ];

  return (
    <div className="space-y-4 mb-6">
      {/* Cards de indicadores */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <Card key={s.label} className={`${s.border} ${s.bg}`}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-white ${s.color}`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none">{s.value}</p>
                <p className="text-xs text-gray-600 mt-1">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Painel de reposição */}
      {totalAlertas > 0 ? (
        <Card className="border-2 border-orange-300">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <h3 className="text-base font-bold text-orange-900">
                {totalAlertas} medicamento(s) precisam de reposição
              </h3>
              <Badge variant="destructive" className="ml-auto">
                {zerados.length} zerado(s)
              </Badge>
              <Badge className="bg-orange-100 text-orange-800 border-orange-300">
                {baixos.length} baixo(s)
              </Badge>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8">#</TableHead>
                    <TableHead>Medicamento</TableHead>
                    <TableHead>Dosagem</TableHead>
                    <TableHead className="text-center">Atual</TableHead>
                    <TableHead className="text-center">Mínimo</TableHead>
                    <TableHead className="text-center">Situação</TableHead>
                    {onRepor && <TableHead className="text-right">Ação</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reposicao.map((med, idx) => {
                    const isZero = med.estoque_atual === 0;
                    return (
                      <TableRow
                        key={med.id}
                        className={isZero ? "bg-red-50" : "bg-orange-50"}
                      >
                        <TableCell className="font-bold text-gray-400">
                          {idx + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          <span className="block truncate max-w-[200px]" title={med.nome}>
                            {med.nome}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {med.dosagem || "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant={isZero ? "destructive" : "secondary"}>
                            {med.estoque_atual} {med.unidade_medida || ""}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center text-sm text-gray-600">
                          {med.estoque_minimo || 0}
                        </TableCell>
                        <TableCell className="text-center">
                          {isZero ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                              <PackageX className="h-3.5 w-3.5" /> Zerado
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-700">
                              <TrendingDown className="h-3.5 w-3.5" /> Baixo
                            </span>
                          )}
                        </TableCell>
                        {onRepor && (
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-green-600 text-green-700 hover:bg-green-50"
                              onClick={() => onRepor(med)}
                            >
                              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Repor
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-green-600" />
            <p className="text-sm font-medium text-green-800">
              Todos os medicamentos estão com estoque adequado. Nenhuma reposição necessária no momento.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}