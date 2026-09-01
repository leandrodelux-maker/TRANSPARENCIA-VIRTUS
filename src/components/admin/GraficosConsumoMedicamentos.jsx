import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Activity, Building2, TrendingUp } from "lucide-react";
import { format, subMonths, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const COREES = ["#16a34a", "#0891b2", "#8b5cf6", "#f59e0b", "#ef4444", "#ec4899", "#14b8a6", "#6366f1"];

const TIPO_LABELS = {
  entrada: "Entradas",
  saida: "Saídas",
  dispensacao: "Dispensações",
  ajuste: "Ajustes",
};

export default function GraficosConsumoMedicamentos() {
  const { data: movimentacoes = [] } = useQuery({
    queryKey: ["movimentacoes-graficos"],
    queryFn: () => base44.entities.MovimentacaoMedicamento.list("-data_movimentacao", 2000),
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidades-graficos"],
    queryFn: () => base44.entities.UnidadeSaude.filter({ ativa: true }),
  });

  // Consumo mensal (últimos 12 meses) - entradas vs saídas/dispensações
  const dadosMensais = useMemo(() => {
    const hoje = new Date();
    const meses = [];

    for (let i = 11; i >= 0; i--) {
      const ref = subMonths(hoje, i);
      const key = format(ref, "yyyy-MM");
      const label = format(ref, "MMM", { locale: ptBR });
      meses.push({
        key,
        label: label.charAt(0).toUpperCase() + label.slice(1),
        entradas: 0,
        saidas: 0,
        dispensacoes: 0,
      });
    }

    const mapa = {};
    meses.forEach(m => { mapa[m.key] = m; });

    movimentacoes.forEach(mov => {
      if (!mov.data_movimentacao) return;
      const key = format(parseISO(mov.data_movimentacao), "yyyy-MM");
      if (!mapa[key]) return;

      if (mov.tipo_movimentacao === "entrada") {
        mapa[key].entradas += mov.quantidade || 0;
      } else if (mov.tipo_movimentacao === "saida") {
        mapa[key].saidas += mov.quantidade || 0;
      } else if (mov.tipo_movimentacao === "dispensacao") {
        mapa[key].dispensacoes += mov.quantidade || 0;
      }
    });

    return meses;
  }, [movimentacoes]);

  // Consumo por unidade de saúde
  const dadosPorUnidade = useMemo(() => {
    const contagem = {};

    movimentacoes.forEach(mov => {
      if (!mov.unidade_id) return;
      if (!contagem[mov.unidade_id]) {
        contagem[mov.unidade_id] = { entradas: 0, saidas: 0, dispensacoes: 0 };
      }
      if (mov.tipo_movimentacao === "entrada") {
        contagem[mov.unidade_id].entradas += mov.quantidade || 0;
      } else if (mov.tipo_movimentacao === "saida") {
        contagem[mov.unidade_id].saidas += mov.quantidade || 0;
      } else if (mov.tipo_movimentacao === "dispensacao") {
        contagem[mov.unidade_id].dispensacoes += mov.quantidade || 0;
      }
    });

    return Object.entries(contagem)
      .map(([unidadeId, dados]) => {
        const unidade = unidades.find(u => u.id === unidadeId);
        return {
          nome: unidade?.nome || "Sem unidade",
          ...dados,
          total: dados.entradas + dados.saidas + dados.dispensacoes,
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [movimentacoes, unidades]);

  // Distribuição por tipo de movimentação
  const dadosPorTipo = useMemo(() => {
    const contagem = {};
    movimentacoes.forEach(mov => {
      const tipo = TIPO_LABELS[mov.tipo_movimentacao] || mov.tipo_movimentacao;
      contagem[tipo] = (contagem[tipo] || 0) + (mov.quantidade || 0);
    });
    return Object.entries(contagem).map(([tipo, quantidade]) => ({ tipo, quantidade }));
  }, [movimentacoes]);

  const temDados = movimentacoes.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Activity className="w-5 h-5 text-indigo-600" />
        <h3 className="text-lg font-semibold">Gráficos de Movimentação e Consumo</h3>
      </div>

      {!temDados ? (
        <Card>
          <CardContent className="p-8 text-center text-gray-500">
            Nenhuma movimentação registrada ainda. Os gráficos serão exibidos quando houver dados.
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Gráfico de consumo mensal */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                Movimentação Mensal (Últimos 12 meses)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={dadosMensais}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0" }}
                    formatter={(value) => [`${value} un.`, ""]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="entradas"
                    name="Entradas"
                    stroke="#16a34a"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="saidas"
                    name="Saídas"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="dispensacoes"
                    name="Dispensações"
                    stroke="#0891b2"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfico de consumo por unidade */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  Consumo por Unidade de Saúde
                </CardTitle>
              </CardHeader>
              <CardContent>
                {dadosPorUnidade.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">
                    Nenhuma movimentação vinculada a unidades.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={dadosPorUnidade} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" tick={{ fontSize: 12 }} />
                      <YAxis
                        type="category"
                        dataKey="nome"
                        width={120}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0" }}
                        formatter={(value) => [`${value} un.`, ""]}
                      />
                      <Legend />
                      <Bar dataKey="entradas" name="Entradas" stackId="a" fill="#16a34a" />
                      <Bar dataKey="dispensacoes" name="Dispensações" stackId="a" fill="#0891b2" />
                      <Bar dataKey="saidas" name="Saídas" stackId="a" fill="#ef4444" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Distribuição por tipo */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-600" />
                  Distribuição por Tipo de Movimentação
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <Pie
                      data={dadosPorTipo}
                      dataKey="quantidade"
                      nameKey="tipo"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ tipo, quantidade }) => `${tipo}: ${quantidade}`}
                    >
                      {dadosPorTipo.map((_, index) => (
                        <Cell key={index} fill={COREES[index % COREES.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0" }}
                      formatter={(value) => [`${value} un.`, "Quantidade"]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}