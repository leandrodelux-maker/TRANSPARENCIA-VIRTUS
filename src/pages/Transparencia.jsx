import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Users, Car, Calendar, Pill } from "lucide-react";
import UnidadesPublicas from "../components/transparencia/UnidadesPublicas";
import FuncionariosPublicos from "../components/transparencia/FuncionariosPublicos";
import FrotaPublica from "../components/transparencia/FrotaPublica";
import EscalasPublicas from "../components/transparencia/EscalasPublicas";
import MedicamentosPublicos from "../components/transparencia/MedicamentosPublicos";

export default function Transparencia() {
  const [activeTab, setActiveTab] = useState("unidades");

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <div className="bg-green-700 text-white py-8 shadow-lg">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-4xl font-bold mb-2">Portal de Transparência</h1>
          <p className="text-green-100 text-lg">
            Secretaria de Saúde de Moiporá - GO
          </p>
          <p className="text-green-200 text-sm mt-2">
            Dados públicos para consulta do MP/TCM e cidadãos
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5 mb-8">
            <TabsTrigger value="unidades" className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              <span className="hidden sm:inline">Unidades</span>
            </TabsTrigger>
            <TabsTrigger value="funcionarios" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Funcionários</span>
            </TabsTrigger>
            <TabsTrigger value="frota" className="flex items-center gap-2">
              <Car className="w-4 h-4" />
              <span className="hidden sm:inline">Frota</span>
            </TabsTrigger>
            <TabsTrigger value="escalas" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="hidden sm:inline">Escalas</span>
            </TabsTrigger>
            <TabsTrigger value="medicamentos" className="flex items-center gap-2">
              <Pill className="w-4 h-4" />
              <span className="hidden sm:inline">Medicamentos</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="unidades">
            <UnidadesPublicas />
          </TabsContent>

          <TabsContent value="funcionarios">
            <FuncionariosPublicos />
          </TabsContent>

          <TabsContent value="frota">
            <FrotaPublica />
          </TabsContent>

          <TabsContent value="escalas">
            <EscalasPublicas />
          </TabsContent>

          <TabsContent value="medicamentos">
            <MedicamentosPublicos />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}