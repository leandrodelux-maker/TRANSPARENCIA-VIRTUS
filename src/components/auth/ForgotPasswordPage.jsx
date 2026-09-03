import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Loader2, AlertCircle, ArrowLeft, Heart, CheckCircle } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      await base44.auth.resetPasswordRequest(email);
      setSent(true);
    } catch (err) {
      setError("Não foi possível enviar o e-mail de recuperação. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="lg:hidden flex items-center gap-3 p-6 bg-green-800 text-white">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
          <Heart className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-medium">Secretaria de Saúde de Moiporá</p>
          <p className="text-xs text-green-200">Painel Administrativo</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <button
            onClick={() => (window.location.href = "/login")}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para login
          </button>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Recuperar Senha</h2>
            <p className="text-gray-500 mt-1">
              {sent
                ? "Verifique seu e-mail para instruções de recuperação."
                : "Informe seu e-mail para receber as instruções de recuperação de senha."}
            </p>
          </div>

          {!sent ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">E-mail</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu.email@moipora.go.gov.br"
                    className="pl-10 h-11"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-green-700 hover:bg-green-800 text-white font-medium"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  "Enviar instruções"
                )}
              </Button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-green-50 border border-green-200">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
                <div className="text-sm text-green-800">
                  <p className="font-medium">E-mail enviado!</p>
                  <p className="mt-1">Se uma conta existir para <strong>{email}</strong>, você receberá um link para redefinir sua senha.</p>
                </div>
              </div>
              <Button
                onClick={() => (window.location.href = "/login")}
                variant="outline"
                className="w-full h-11"
              >
                Voltar para login
              </Button>
            </div>
          )}
        </div>
      </div>

      <footer className="p-6 text-center">
        <p className="text-xs text-gray-400">
          Secretaria Municipal de Saúde de Moiporá · Ambiente administrativo
        </p>
      </footer>
    </div>
  );
}