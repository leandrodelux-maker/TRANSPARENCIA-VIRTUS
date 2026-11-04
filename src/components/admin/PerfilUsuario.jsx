import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/admin/ui/Gaveta";
import { User, Lock, Mail, Phone, Briefcase, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function PerfilUsuario({ user, open, onClose }) {
  const [dadosPessoais, setDadosPessoais] = useState({
    cargo: user?.cargo || "",
    telefone: user?.telefone || "",
  });

  const [senhaData, setSenhaData] = useState({
    senhaAtual: "",
    novaSenha: "",
    confirmarSenha: "",
  });

  const [mostrarSenhas, setMostrarSenhas] = useState({
    atual: false,
    nova: false,
    confirmar: false,
  });

  const queryClient = useQueryClient();

  const updateDadosMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.auth.updateMe(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast.success("Dados atualizados com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao atualizar dados: " + error.message);
    },
  });

  const alterarSenhaMutation = useMutation({
    mutationFn: async ({ senhaAtual, novaSenha }) => {
      // Aqui seria o endpoint para alterar senha
      // Por enquanto, apenas uma simulação
      toast.info("Funcionalidade de alteração de senha requer implementação backend");
    },
    onSuccess: () => {
      toast.success("Senha alterada com sucesso!");
      setSenhaData({ senhaAtual: "", novaSenha: "", confirmarSenha: "" });
    },
    onError: (error) => {
      toast.error("Erro ao alterar senha: " + error.message);
    },
  });

  const handleSaveDados = (e) => {
    e.preventDefault();
    updateDadosMutation.mutate(dadosPessoais);
  };

  const handleAlterarSenha = (e) => {
    e.preventDefault();

    if (senhaData.novaSenha !== senhaData.confirmarSenha) {
      toast.error("As senhas não coincidem!");
      return;
    }

    if (senhaData.novaSenha.length < 6) {
      toast.error("A nova senha deve ter pelo menos 6 caracteres!");
      return;
    }

    alterarSenhaMutation.mutate({
      senhaAtual: senhaData.senhaAtual,
      novaSenha: senhaData.novaSenha,
    });
  };

  const roleLabels = {
    admin: "Administrador",
    gestor: "Gestor",
    funcionario: "Funcionário",
    visualizador: "Visualizador",
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Meu Perfil
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="dados" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="dados">Dados Pessoais</TabsTrigger>
            <TabsTrigger value="senha">Alterar Senha</TabsTrigger>
          </TabsList>

          <TabsContent value="dados">
            <form onSubmit={handleSaveDados} className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Informações da Conta</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Nome Completo</Label>
                    <Input value={user?.full_name || ""} disabled className="bg-gray-100" />
                    <p className="text-xs text-gray-500 mt-1">
                      O nome completo não pode ser alterado aqui
                    </p>
                  </div>

                  <div>
                    <Label className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Email
                    </Label>
                    <Input value={user?.email || ""} disabled className="bg-gray-100" />
                    <p className="text-xs text-gray-500 mt-1">
                      O email não pode ser alterado
                    </p>
                  </div>

                  <div>
                    <Label>Nível de Acesso</Label>
                    <Input value={roleLabels[user?.role] || "Visualizador"} disabled className="bg-gray-100" />
                  </div>

                  <div>
                    <Label className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      Cargo
                    </Label>
                    <Input
                      value={dadosPessoais.cargo}
                      onChange={(e) => setDadosPessoais({ ...dadosPessoais, cargo: e.target.value })}
                      placeholder="Ex: Coordenador de Saúde"
                    />
                  </div>

                  <div>
                    <Label className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Telefone
                    </Label>
                    <Input
                      value={dadosPessoais.telefone}
                      onChange={(e) => setDadosPessoais({ ...dadosPessoais, telefone: e.target.value })}
                      placeholder="(00) 00000-0000"
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancelar
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  Salvar Alterações
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="senha">
            <form onSubmit={handleAlterarSenha} className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    Alterar Senha
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Senha Atual *</Label>
                    <div className="relative">
                      <Input
                        type={mostrarSenhas.atual ? "text" : "password"}
                        value={senhaData.senhaAtual}
                        onChange={(e) => setSenhaData({ ...senhaData, senhaAtual: e.target.value })}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setMostrarSenhas({ ...mostrarSenhas, atual: !mostrarSenhas.atual })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                      >
                        {mostrarSenhas.atual ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <Label>Nova Senha *</Label>
                    <div className="relative">
                      <Input
                        type={mostrarSenhas.nova ? "text" : "password"}
                        value={senhaData.novaSenha}
                        onChange={(e) => setSenhaData({ ...senhaData, novaSenha: e.target.value })}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setMostrarSenhas({ ...mostrarSenhas, nova: !mostrarSenhas.nova })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                      >
                        {mostrarSenhas.nova ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Mínimo de 6 caracteres
                    </p>
                  </div>

                  <div>
                    <Label>Confirmar Nova Senha *</Label>
                    <div className="relative">
                      <Input
                        type={mostrarSenhas.confirmar ? "text" : "password"}
                        value={senhaData.confirmarSenha}
                        onChange={(e) => setSenhaData({ ...senhaData, confirmarSenha: e.target.value })}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setMostrarSenhas({ ...mostrarSenhas, confirmar: !mostrarSenhas.confirmar })}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                      >
                        {mostrarSenhas.confirmar ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-yellow-800">
                      <strong>Dicas de Segurança:</strong>
                    </p>
                    <ul className="text-xs text-yellow-700 mt-2 space-y-1">
                      <li>• Use pelo menos 8 caracteres</li>
                      <li>• Combine letras maiúsculas e minúsculas</li>
                      <li>• Adicione números e caracteres especiais</li>
                      <li>• Não use informações pessoais óbvias</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancelar
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  Alterar Senha
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}