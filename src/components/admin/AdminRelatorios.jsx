import React, { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Car, Pill } from "lucide-react";
import RelatoriosUnidades from "../relatorios/RelatoriosUnidades";
import RelatoriosFrotas from "../relatorios/RelatoriosFrotas";
import RelatoriosFarmacia from "../relatorios/RelatoriosFarmacia";

export default function AdminRelatorios({ user, hasAccess }) {
  const [moduloAtivo, setModuloAtivo] = useState("unidades");

  // Determina o primeiro módulo acessível
  useEffect(() => {
    if (hasAccess("unidades")) {
      setModuloAtivo("unidades");
    } else if (hasAccess("veiculos")) {
      setModuloAtivo("frotas");
    } else if (hasAccess("medicamentos")) {
      setModuloAtivo("farmacia");
    }
  }, [hasAccess]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Relatórios e Dashboards</h2>
        <p className="text-sm text-gray-600 mt-1">
          Análises detalhadas e personalizáveis por módulo
        </p>
      </div>

      <Tabs value={moduloAtivo} onValueChange={setModuloAtivo}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger 
            value="unidades" 
            disabled={!hasAccess("unidades")}
            className="flex items-center gap-2"
          >
            <Building2 className="w-4 h-4" />
            Unidades
          </TabsTrigger>
          <TabsTrigger 
            value="frotas" 
            disabled={!hasAccess("veiculos")}
            className="flex items-center gap-2"
          >
            <Car className="w-4 h-4" />
            Frotas
          </TabsTrigger>
          <TabsTrigger 
            value="farmacia" 
            disabled={!hasAccess("medicamentos")}
            className="flex items-center gap-2"
          >
            <Pill className="w-4 h-4" />
            Farmácia
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unidades" className="mt-6">
          <RelatoriosUnidades userEmail={user?.email} />
        </TabsContent>

        <TabsContent value="frotas" className="mt-6">
          <RelatoriosFrotas userEmail={user?.email} />
        </TabsContent>

        <TabsContent value="farmacia" className="mt-6">
          <RelatoriosFarmacia userEmail={user?.email} />
        </TabsContent>
      </Tabs>
    </div>
  );
}