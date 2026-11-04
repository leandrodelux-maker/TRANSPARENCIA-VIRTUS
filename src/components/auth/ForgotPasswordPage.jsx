import React, { useState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import TelaAcesso, { Campo, botaoPrincipal, entrada } from "./TelaAcesso";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [enviado, setEnviado] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    if (carregando) return;
    setCarregando(true); setErro("");
    try { await base44.auth.resetPasswordRequest(email.trim()); setEnviado(true); }
    catch { setErro("Não foi possível enviar o e-mail agora. Tente novamente."); }
    finally { setCarregando(false); }
  };

  return (
    <TelaAcesso icone={KeyRound} titulo="Recuperar a senha" subtitulo={enviado ? "Pronto! Confira a sua caixa de entrada." : "Informe o seu e-mail e enviaremos um link para criar uma nova senha."}>
      <a href="/login" className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-800 mb-6"><ArrowLeft className="w-4 h-4" />Voltar para o login</a>
      {enviado ? (
        <div className="space-y-4">
          <p className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-sm text-emerald-800">
            <CheckCircle2 className="h-5 w-5 shrink-0" /><span>Se existir uma conta para <strong>{email}</strong>, você vai receber o link em alguns minutos. Veja também a pasta de spam.</span>
          </p>
          <a href="/login" className={botaoPrincipal}>Voltar para o login</a>
        </div>
      ) : (
        <form onSubmit={enviar} className="space-y-5">
          {erro && <p role="alert" className="flex items-start gap-2 p-3.5 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />{erro}</p>}
          <Campo id="rec-email" rotulo="E-mail" icone={Mail}>
            <input id="rec-email" type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu.email@moipora.go.gov.br" className={entrada} autoComplete="email" />
          </Campo>
          <button type="submit" disabled={carregando} className={botaoPrincipal}>{carregando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}{carregando ? "Enviando..." : "Enviar o link"}</button>
        </form>
      )}
    </TelaAcesso>
  );
}
