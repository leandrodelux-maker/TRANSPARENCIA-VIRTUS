import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp } from "lucide-react";
import { format, subMonths, startOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function GraficoAtendimentosMensais() {
  const { data = [], isLoading } = useQuery({
    queryKey: ["dashboard-atendimentos-mensais"],
    queryFn: async () => {
      const inicio = startOfMonth(subMonths(new Date(), 11));
      const res = await base44.entities.MovimentacaoMedicamento.aggregate({
        query: { tipo_movimentacao: "dispensacao", data_movimentacao: { $gte: format(inicio, "yyyy-MM-dd") } },
        dateBucket: { field: "data_movimentacao", unit: "month" },
        sum: "numero_atendimentos",
      });
      const porMes = {};
      (res.rows || []).forEach((r) => {
        const chave = String(r.data_movimentacao || r.bucket || r.date || "").slice(0, 7);
        porMes[chave] = (r.sum_numero_atendimentos || 0);
      });
      return Array.from({ length: 12 }, (_, i) => {
        const d = subMonths(new Date(), 11 - i);
        return { mes: format(d, "MMM/yy", { locale: ptBR }), atendimentos: porMes[format(d, "yyyy-MM")] || 0 };
      });
    },
  });

  return (
    <Card className="border-gray-200 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-500" /> Volume de Atendimentos Mensais
        </CardTitle>
        <p className="text-xs text-gray-500">Pacientes atendidos nas dispensações dos últimos 12 meses</p>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-[300px] w-full" /> : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
              <Tooltip cursor={{ fill: "#f8fafc" }} />
              <Bar dataKey="atendimentos" name="Atendimentos" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}