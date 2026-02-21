import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Clock, Stethoscope, Heart, Building2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-md">
            <Skeleton className="h-48 w-full" />
            <div className="p-6 space-y-3">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Header Premium */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent">
              Unidades de Saúde
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              {unidadesFiltradas.length} unidades dedicadas ao seu bem-estar
            </p>
          </div>
        </div>
      </div>

      {/* Filtros Premium */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Button
          variant={tipoFiltro === "todos" ? "default" : "outline"}
          onClick={() => setTipoFiltro("todos")}
          className={tipoFiltro === "todos" 
            ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md" 
            : "border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50"
          }
        >
          Todas ({unidades.length})
        </Button>
        {tiposDisponiveis.map(tipo => (
          <Button
            key={tipo}
            variant={tipoFiltro === tipo ? "default" : "outline"}
            onClick={() => setTipoFiltro(tipo)}
            className={tipoFiltro === tipo 
              ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md" 
              : "border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50"
            }
          >
            {tipo} ({unidades.filter(u => u.tipo === tipo).length})
          </Button>
        ))}
      </div>

      {/* Cards Premium */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {unidadesFiltradas.map((unidade) => (
          <div 
            key={unidade.id} 
            className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
          >
            {/* Imagem com Overlay */}
            <div className="relative h-48 overflow-hidden">
              <img 
                src={getImagemUnidade(unidade.tipo)}
                alt={unidade.nome}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              <Badge 
                className="absolute top-4 right-4 bg-white/95 text-emerald-700 border-0 shadow-lg backdrop-blur-sm"
              >
                {unidade.tipo}
              </Badge>
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="text-xl font-bold text-white drop-shadow-lg">
                  {unidade.nome}
                </h3>
              </div>
            </div>

            {/* Conteúdo */}
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3 text-sm">
                <div className="mt-0.5 p-2 bg-emerald-50 rounded-lg">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-gray-700 font-medium">{unidade.endereco}</p>
                  {unidade.bairro && (
                    <p className="text-gray-500 text-xs mt-0.5">{unidade.bairro}</p>
                  )}
                </div>
              </div>

              {unidade.telefone && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Phone className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="text-gray-700 font-medium">{unidade.telefone}</span>
                </div>
              )}

              {unidade.horario_funcionamento && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="p-2 bg-amber-50 rounded-lg">
                    <Clock className="w-4 h-4 text-amber-600" />
                  </div>
                  <span className="text-gray-700">{unidade.horario_funcionamento}</span>
                </div>
              )}

              {unidade.servicos_prestados?.length > 0 && (
                <div className="pt-4 border-t border-gray-100">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 p-2 bg-purple-50 rounded-lg">
                      <Stethoscope className="w-4 h-4 text-purple-600" />
                    </div>
                    <div className="flex-1 flex flex-wrap gap-2">
                      {unidade.servicos_prestados.slice(0, 4).map((servico, idx) => (
                        <Badge 
                          key={idx} 
                          variant="outline" 
                          className="text-xs border-emerald-200 text-emerald-700 bg-emerald-50/50"
                        >
                          {servico}
                        </Badge>
                      ))}
                      {unidade.servicos_prestados.length > 4 && (
                        <Badge 
                          variant="outline" 
                          className="text-xs border-gray-200 text-gray-600"
                        >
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

      {/* Mensagem quando não há unidades */}
      {unidadesFiltradas.length === 0 && (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
            <Heart className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 text-lg">Nenhuma unidade encontrada nesta categoria</p>
        </div>
      )}
    </div>
  );
}