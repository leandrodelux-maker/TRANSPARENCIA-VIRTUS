import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, Eye, EyeOff, Loader2, Shield, Heart, Activity, AlertCircle, ArrowLeft } from "lucide-react";

export default function LoginPage({ onSuccess }) {
  const [view, setView] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      window.location.href = "/Admin";
    } catch (err) {
      setError("E-mail ou senha inválidos. Verifique seus dados e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      await base44.auth.resetPasswordRequest(email);
      setForgotSent(true);
    } catch (err) {
      setError("Não foi possível enviar o e-mail de recuperação. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const resetView = () => {
    setView("login");
    setError("");
    setForgotSent(false);
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left Panel - Institutional (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-green-800 relative overflow-hidden">
        {/* Abstract graphics */}
        <div className="absolute inset-0">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-green-700 opacity-30" />
          <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-green-600 opacity-20" />
          <div className="absolute top-1/3 right-1/4 w-48 h-48 rounded-full border-2 border-green-400 opacity-20" />
          <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="dots" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="white" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
          </svg>
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <span className="text-sm font-medium text-green-100">Secretaria de Saúde</span>
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold leading-tight">
                Secretaria Municipal<br />de Saúde de Moiporá
              </h1>
              <p className="text-xl font-medium text-green-100 mt-4">
                Painel Administrativo
              </p>
            </div>
            <p className="text-green-200 text-lg leading-relaxed max-w-md">
              "Gestão integrada, transparência e eficiência na saúde pública."
            </p>
          </div>

          <div className="flex items-center gap-6 text-green-200">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              <span className="text-sm">Dados em tempo real</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              <span className="text-sm">Acesso seguro</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex flex-col">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center gap-3 p-6 bg-green-800 text-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
            <Heart className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium">Secretaria de Saúde de Moiporá</p>
            <p className="text-xs text-green-200">Painel Administrativo</p>
          </div>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-md">
            {/* Login View */}
            {view === "login" && (
              <>
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">Bem-vindo</h2>
                  <p className="text-gray-500 mt-1">Acesse sua conta para continuar.</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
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
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="text-sm font-medium text-gray-700">Senha</Label>
                      <button
                        type="button"
                        onClick={() => setView("forgot")}
                        className="text-xs text-green-700 hover:text-green-800 hover:underline font-medium"
                      >
                        Esqueci minha senha
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="pl-10 pr-10 h-11"
                        required
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        aria-label={showPassword ? "Ocultar senha" : "Visualizar senha"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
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
                        Entrando...
                      </>
                    ) : (
                      "Entrar"
                    )}
                  </Button>
                </form>

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400">
                  <Lock className="h-3 w-3" />
                  <span>Acesso restrito a usuários autorizados.</span>
                </div>
              </>
            )}

            {/* Forgot Password View */}
            {view === "forgot" && (
              <>
                <div className="mb-8">
                  <button
                    onClick={resetView}
                    className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Voltar para login
                  </button>
                  <h2 className="text-2xl font-bold text-gray-900">Recuperar Senha</h2>
                  <p className="text-gray-500 mt-1">
                    {forgotSent
                      ? "Verifique seu e-mail para instruções de recuperação."
                      : "Informe seu e-mail para receber as instruções de recuperação de senha."}
                  </p>
                </div>

                {!forgotSent ? (
                  <form onSubmit={handleForgotPassword} className="space-y-5">
                    {error && (
                      <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <Label htmlFor="forgot-email" className="text-sm font-medium text-gray-700">E-mail</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          id="forgot-email"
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
                      <Mail className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
                      <div className="text-sm text-green-800">
                        <p className="font-medium">E-mail enviado!</p>
                        <p className="mt-1">Se uma conta existir para <strong>{email}</strong>, você receberá um link para redefinir sua senha.</p>
                      </div>
                    </div>
                    <Button
                      onClick={resetView}
                      variant="outline"
                      className="w-full h-11"
                    >
                      Voltar para login
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="p-6 text-center">
          <p className="text-xs text-gray-400">
            Secretaria Municipal de Saúde de Moiporá · Ambiente administrativo
          </p>
          <p className="text-xs text-gray-400 mt-1">
            © 2026 — Todos os direitos reservados
          </p>
        </footer>
      </div>
    </div>
  );
}