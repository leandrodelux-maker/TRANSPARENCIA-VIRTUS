import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
      {alertas.estoqueZerado.length > 0 && (
        <Alert className="border-red-500 bg-red-50">
          <PackageX className="h-5 w-5 text-red-600" />
          <AlertDescription className="ml-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-red-800">
                  {alertas.estoqueZerado.length} medicamento(s) com estoque zerado
                </span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {alertas.estoqueZerado.slice(0, 5).map((med) => (
                    <Badge key={med.id} variant="destructive" className="text-xs">
                      {med.nome}
                    </Badge>
                  ))}
                  {alertas.estoqueZerado.length > 5 && (
                    <Badge variant="outline" className="text-xs">
                      +{alertas.estoqueZerado.length - 5} mais
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {alertas.estoqueBaixo.length > 0 && (
        <Alert className="border-orange-500 bg-orange-50">
          <TrendingDown className="h-5 w-5 text-orange-600" />
          <AlertDescription className="ml-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-orange-800">
                  {alertas.estoqueBaixo.length} medicamento(s) com estoque baixo
                </span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {alertas.estoqueBaixo.slice(0, 5).map((med) => (
                    <Badge key={med.id} className="bg-orange-100 text-orange-800 text-xs">
                      {med.nome} ({med.estoque_atual}/{med.estoque_minimo})
                    </Badge>
                  ))}
                  {alertas.estoqueBaixo.length > 5 && (
                    <Badge variant="outline" className="text-xs">
                      +{alertas.estoqueBaixo.length - 5} mais
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600" />
            <p className="text-sm text-blue-800">
              <span className="font-semibold">Atenção:</span> Verifique os medicamentos acima e realize os pedidos necessários.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}