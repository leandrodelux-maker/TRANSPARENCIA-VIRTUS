import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, PackageCheck } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function GraficoEstoqueCritico() {
  const { data = [], isLoading } = useQuery({
    queryKey: ["dashboard-estoque-critico"],
    queryFn: async () => {
      const page = await base44.entities.Medicamento.filter(
        { ativo: { $ne: false }, estoque_minimo: { $gt: 0 } },
        { limit: 500, fields: ["nome", "dosagem", "estoque_atual", "estoque_minimo"] }
      );
      return page.items
        .filter((m) => (m.estoque_atual || 0) <= m.estoque_minimo)
        .sort((a, b) => (a.estoque_atual || 0) / a.estoque_minimo - (b.estoque_atual || 0) / b.estoque_minimo)
        .slice(0, 12)
        .map((m) => ({ nome: `${m.nome}${m.dosagem ? " " + m.dosagem : ""}`, atual: m.estoque_atual || 0, minimo: m.estoque_minimo }));
    },
  });

  return (
    <Card className="border-gray-200 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500" /> Estoque Crítico de Medicamentos
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-[320px] w-full" /> : data.length === 0 ? (
          <div className="h-[320px] flex flex-col items-center justify-center text-green-700 gap-2">
            <PackageCheck className="w-8 h-8" /><p className="text-sm font-medium">Nenhum medicamento abaixo do mínimo</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={data} layout="vertical" margin={{ left: 10, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis type="category" dataKey="nome" width={150} tick={{ fontSize: 11, fill: "#475569" }} />
              <Tooltip cursor={{ fill: "#f8fafc" }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="atual" name="Estoque atual" fill="#ef4444" radius={[0, 6, 6, 0]} maxBarSize={18} />
              <Bar dataKey="minimo" name="Estoque mínimo" fill="#fdba74" radius={[0, 6, 6, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}