import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ConselhoInfoForm from "./conselho/ConselhoInfoForm";
import ConselhoMembrosAdmin from "./conselho/ConselhoMembrosAdmin";

export default function AdminConselho() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900">Conselho Municipal de Saúde</h2>
      <p className="text-sm text-gray-500 mb-4">Membros e contatos exibidos no portal. Os documentos do Conselho são cadastrados em Documentos e Publicações (categoria Conselho de Saúde).</p>
      <Tabs defaultValue="membros">
        <TabsList><TabsTrigger value="membros">Membros</TabsTrigger><TabsTrigger value="info">Apresentação e contatos</TabsTrigger></TabsList>
        <TabsContent value="membros"><ConselhoMembrosAdmin /></TabsContent>
        <TabsContent value="info"><ConselhoInfoForm /></TabsContent>
      </Tabs>
    </div>
  );
}