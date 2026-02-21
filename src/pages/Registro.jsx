import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UserPlus, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function Registro() {
  const [formData, setFormData] = useState({
    cargo: "",
    setor: "",
    telefone: "",
    motivo_solicitacao: "",
  });
  const [loading, setLoading] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Atualizar dados do usuário após registro
      await base44.auth.updateMe({
        cargo: formData.cargo,
        setor: formData.setor,
        telefone: formData.telefone,
        motivo_solicitacao: formData.motivo_solicitacao,
        status_aprovacao: "pendente",
        ativo: false,
      });

      setSucesso(true);
      toast.success("Solicitação enviada com sucesso!");
    } catch (error) {
      toast.error("Erro ao enviar solicitação: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (sucesso) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <CardTitle className="text-2xl">Solicitação Enviada!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              Sua solicitação de acesso foi enviada para análise do administrador.
            </p>
            <p className="text-sm text-gray-500">
              Você receberá um email quando sua conta for aprovada.
            </p>
            <Button
              onClick={() => (window.location.href = "/")}
              className="bg-green-600 hover:bg-green-700"
            >
              Voltar para Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-6">
      <Card className="max-w-2xl w-full">
        <CardHeader className="text-center">
          <UserPlus className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <CardTitle className="text-2xl">Solicitar Acesso ao Sistema</CardTitle>
          <p className="text-gray-600 mt-2">
            Secretaria de Saúde de Moiporá - Painel Administrativo
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">Importante:</p>
                  <p>Preencha todos os dados corretamente. Sua solicitação será analisada pelo administrador.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Cargo / Função *</Label>
                <Input
                  value={formData.cargo}
                  onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                  placeholder="Ex: Enfermeiro, Farmacêutico, Motorista"
                  required
                />
              </div>

              <div>
                <Label>Setor *</Label>
                <Input
                  value={formData.setor}
                  onChange={(e) => setFormData({ ...formData, setor: e.target.value })}
                  placeholder="Ex: Farmácia, Frota, Unidade Básica"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <Label>Telefone de Contato *</Label>
                <Input
                  value={formData.telefone}
                  onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  placeholder="(00) 00000-0000"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <Label>Motivo da Solicitação de Acesso *</Label>
                <Textarea
                  value={formData.motivo_solicitacao}
                  onChange={(e) => setFormData({ ...formData, motivo_solicitacao: e.target.value })}
                  placeholder="Descreva brevemente o motivo pelo qual precisa acessar o sistema e quais módulos você utilizará..."
                  rows={4}
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Exemplo: "Preciso acessar o módulo de Farmácia para registrar movimentações de medicamentos"
                </p>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => (window.location.href = "/")}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-green-600 hover:bg-green-700"
              >
                {loading ? "Enviando..." : "Enviar Solicitação"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}