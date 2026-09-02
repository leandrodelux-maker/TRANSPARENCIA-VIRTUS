import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Clock, Stethoscope, Building2, Heart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader, EmptyState, FilterChip } from "./portal-ui";

export default function UnidadesPublicas() {
  const [tipoFiltro, setTipoFiltro] = useState("todos");

  const { data: unidades = [], isLoading } = useQuery({
    queryKey: ["unidades"],
    queryFn: () => base44.entities.UnidadeSaude.filter({ ativa: true }, "-created_date"),
  });

  const unidadesFiltradas = useMemo(() => {
    if (tipoFiltro === "todos") return unidades;
    return unidades.filter(u => u.tipo === tipoFiltro);
  }, [unidades, tipoFiltro]);

  const tiposDisponiveis = useMemo(() => {
    const tipos = [...new Set(unidades.map(u => u.tipo))];
    return tipos.sort();
  }, [unidades]);

  const getImagemUnidade = (tipo) => {
    const imagens = {
      "UBS": "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80",
      "USF": "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?w=800&q=80",
      "Hospital": "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=800&q=80",
      "Policlínica": "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800&q=80",
      "Laboratório": "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800&q=80",
      "Centro de Especialidades": "https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0?w=800&q=80"
    };
    return imagens[tipo] || "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80";
  };

  if (isLoading) {
    return (
      <div>
        <SectionHeader icon={Building2} title="Unidades de Saúde" subtitle="Carregando unidades..." />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <Skeleton className="h-44 w-full" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        icon={Building2}
        title="Unidades de Saúde"
        subtitle={`${unidadesFiltradas.length} unidade${unidadesFiltradas.length !== 1 ? "s" : ""} disponíve${unidadesFiltradas.length !== 1 ? "is" : "l"} para atendimento`}
      />

      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-6">
        <FilterChip active={tipoFiltro === "todos"} onClick={() => setTipoFiltro("todos")}>
          Todas ({unidades.length})
        </FilterChip>
        {tiposDisponiveis.map(tipo => (
          <FilterChip key={tipo} active={tipoFiltro === tipo} onClick={() => setTipoFiltro(tipo)}>
            {tipo} ({unidades.filter(u => u.tipo === tipo).length})
          </FilterChip>
        ))}
      </div>

      {/* Cards */}
      {unidadesFiltradas.length === 0 ? (
        <EmptyState icon={Heart} title="Nenhuma unidade encontrada" subtitle="Tente outra categoria de unidade" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {unidadesFiltradas.map((unidade) => (
            <div
              key={unidade.id}
              className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={getImagemUnidade(unidade.tipo)}
                  alt={unidade.nome}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <Badge className="absolute top-3 right-3 bg-white/95 text-green-700 border-0 shadow-sm backdrop-blur-sm">
                  {unidade.tipo}
                </Badge>
                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-lg font-bold text-white drop-shadow-lg line-clamp-2">
                    {unidade.nome}
                  </h3>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <div className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5 p-2 bg-green-50 rounded-lg flex-shrink-0">
                    <MapPin className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-gray-700 font-medium">{unidade.endereco}</p>
                    {unidade.bairro && <p className="text-gray-500 text-xs mt-0.5">{unidade.bairro}</p>}
                  </div>
                </div>

                {unidade.telefone && (
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 bg-blue-50 rounded-lg flex-shrink-0">
                      <Phone className="w-4 h-4 text-blue-600" />
                    </div>
                    <span className="text-gray-700 font-medium">{unidade.telefone}</span>
                  </div>
                )}

                {unidade.horario_funcionamento && (
                  <div className="flex items-center gap-3 text-sm">
                    <div className="p-2 bg-amber-50 rounded-lg flex-shrink-0">
                      <Clock className="w-4 h-4 text-amber-600" />
                    </div>
                    <span className="text-gray-700">{unidade.horario_funcionamento}</span>
                  </div>
                )}

                {unidade.servicos_prestados?.length > 0 && (
                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 p-2 bg-purple-50 rounded-lg flex-shrink-0">
                        <Stethoscope className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="flex-1 flex flex-wrap gap-1.5">
                        {unidade.servicos_prestados.slice(0, 4).map((servico, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs border-green-200 text-green-700 bg-green-50/50">
                            {servico}
                          </Badge>
                        ))}
                        {unidade.servicos_prestados.length > 4 && (
                          <Badge variant="outline" className="text-xs border-gray-200 text-gray-500">
                            +{unidade.servicos_prestados.length - 4}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}