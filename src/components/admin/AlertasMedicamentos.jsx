import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, PackageX, TrendingDown } from "lucide-react";

export default function AlertasMedicamentos() {
  const { data: medicamentos = [] } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.filter({ ativo: true }),
  });

  const alertas = useMemo(() => {
    const estoqueZerado = medicamentos.filter(m => m.estoque_atual === 0);
    const estoqueBaixo = medicamentos.filter(
      m => m.estoque_atual > 0 && m.estoque_atual <= (m.estoque_minimo || 0)
    );

    return { estoqueZerado, estoqueBaixo };
  }, [medicamentos]);

  const totalAlertas = alertas.estoqueZerado.length + alertas.estoqueBaixo.length;

  if (totalAlertas === 0) return null;

  return (
    <div className="mb-6 space-y-4">
      {/* Banner de destaque principal */}
      <div className="rounded-lg border-2 border-orange-400 bg-gradient-to-r from-orange-50 to-red-50 p-4 shadow-sm">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
            <AlertTriangle className="h-6 w-6 text-orange-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-orange-900">
              {totalAlertas} medicamento(s) precisam de reposição
            </h3>
            <p className="text-sm text-orange-700">
              {alertas.estoqueZerado.length} zerado(s) · {alertas.estoqueBaixo.length} com estoque baixo
            </p>
          </div>
        </div>

        {/* Lista de medicamentos zerados */}
        {alertas.estoqueZerado.length > 0 && (
          <div className="mt-3">
            <div className="flex items-center gap-2 mb-2">
              <PackageX className="h-4 w-4 text-red-600" />
              <span className="text-sm font-semibold text-red-800">
                Estoque Zerado ({alertas.estoqueZerado.length})
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {alertas.estoqueZerado.map((med) => (
                <div
                  key={med.id}
                  className="flex items-center justify-between rounded-md border border-red-300 bg-white px-3 py-2"
                >
                  <span className="text-sm font-medium text-gray-800 truncate mr-2" title={med.nome}>
                    {med.nome}
                  </span>
                  <Badge variant="destructive" className="text-xs whitespace-nowrap">
                    0 {med.unidade_medida || ""}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Lista de medicamentos com estoque baixo */}
        {alertas.estoqueBaixo.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-semibold text-orange-800">
                Estoque Baixo ({alertas.estoqueBaixo.length})
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {alertas.estoqueBaixo.map((med) => (
                <div
                  key={med.id}
                  className="flex items-center justify-between rounded-md border border-orange-300 bg-white px-3 py-2"
                >
                  <div className="min-w-0 flex-1 mr-2">
                    <span className="text-sm font-medium text-gray-800 block truncate" title={med.nome}>
                      {med.nome}
                    </span>
                    <span className="text-xs text-gray-500">
                      Mínimo: {med.estoque_minimo || 0}
                    </span>
                  </div>
                  <Badge className="bg-orange-100 text-orange-800 text-xs whitespace-nowrap">
                    {med.estoque_atual} {med.unidade_medida || ""}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}