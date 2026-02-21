import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Clock, Stethoscope } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function UnidadesPublicas() {
  const { data: unidades = [], isLoading } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.filter({ ativa: true }, "-created_date"),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Unidades de Saúde</h2>
        <p className="text-gray-600">
          Total de {unidades.length} unidades em funcionamento
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {unidades.map((unidade) => (
          <Card key={unidade.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg">{unidade.nome}</CardTitle>
                <Badge variant="secondary">{unidade.tipo}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-gray-700">{unidade.endereco}</p>
                  {unidade.bairro && (
                    <p className="text-gray-500">{unidade.bairro}</p>
                  )}
                </div>
              </div>

              {unidade.telefone && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-gray-500" />
                  {unidade.telefone}
                </div>
              )}

              {unidade.horario_funcionamento && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4 text-gray-500" />
                  {unidade.horario_funcionamento}
                </div>
              )}

              {unidade.servicos_prestados?.length > 0 && (
                <div className="pt-2 border-t">
                  <div className="flex items-start gap-2">
                    <Stethoscope className="w-4 h-4 text-gray-500 mt-1" />
                    <div className="flex flex-wrap gap-1">
                      {unidade.servicos_prestados.map((servico, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {servico}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}