import React, { useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import TelaAcesso, { Campo, botaoPrincipal, entrada } from "./TelaAcesso";

// Para onde ir depois de entrar: o endereço pedido (?returnTo=, só do próprio site) ou o painel.
function destino() {
  const p = new URLSearchParams(window.location.search).get("returnTo");
  try { const u = new URL(p, window.location.origin); if (u.origin === window.location.origin && !u.pathname.startsWith("/login")) return u.pathname + u.search; } catch { /* inválido */ }
  return "/Admin";
}

function Erro({ children }) {
  return <p role="alert" className="flex items-start gap-2 p-3.5 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />{children}</p>;
}

export default function LoginPage() {
  const [modo, setModo] = useState("login");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [ver, setVer] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  const entrar = async (e) => {
    e.preventDefault();
    if (carregando) return;
    setCarregando(true); setErro("");
    try {
      await base44.auth.loginViaEmailPassword(email.trim(), senha);
      window.location.href = destino();
    } catch {
      setErro("E-mail ou senha inválidos. Confira os dados e tente de novo.");
      setCarregando(false);
    }
  };
  const recuperar = async (e) => {
    e.preventDefault();
    if (carregando) return;
    setCarregando(true); setErro("");
    try { await base44.auth.resetPasswordRequest(email.trim()); setEnviado(true); }
    catch { setErro("Não foi possível enviar o e-mail agora. Tente novamente."); }
    finally { setCarregando(false); }
  };
  const voltar = () => { setModo("login"); setErro(""); setEnviado(false); };

  if (modo === "recuperar") {
    return (
      <TelaAcesso icone={KeyRound} titulo="Recuperar a senha" subtitulo={enviado ? "Pronto! Confira a sua caixa de entrada." : "Informe o seu e-mail e enviaremos um link para criar uma nova senha."}>
        <button type="button" onClick={voltar} className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-800 mb-6"><ArrowLeft className="w-4 h-4" />Voltar para o login</button>
        {enviado ? (
          <div className="space-y-4">
            <p className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-sm text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0" /><span>Se existir uma conta para <strong>{email}</strong>, você vai receber o link em alguns minutos. Veja também a pasta de spam.</span>
            </p>
            <button type="button" onClick={voltar} className={botaoPrincipal}>Voltar para o login</button>
          </div>
        ) : (
          <form onSubmit={recuperar} className="space-y-5">
            {erro && <Erro>{erro}</Erro>}
            <Campo id="rec-email" rotulo="E-mail" icone={Mail}>
              <input id="rec-email" type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu.email@moipora.go.gov.br" className={entrada} autoComplete="email" />
            </Campo>
            <button type="submit" disabled={carregando} className={botaoPrincipal}>{carregando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}{carregando ? "Enviando..." : "Enviar o link"}</button>
          </form>
        )}
      </TelaAcesso>
    );
  }

  return (
    <TelaAcesso icone={ShieldCheck} titulo="Entrar no painel" subtitulo="Use o e-mail e a senha cadastrados pela Secretaria.">
      <form onSubmit={entrar} className="space-y-5">
        {erro && <Erro>{erro}</Erro>}
        <Campo id="email" rotulo="E-mail" icone={Mail}>
          <input id="email" type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu.email@moipora.go.gov.br" className={entrada} autoComplete="email" />
        </Campo>
        <Campo id="senha" rotulo="Senha" icone={Lock}
          acao={<button type="button" onClick={() => { setModo("recuperar"); setErro(""); }} className="text-xs font-semibold text-institucional hover:underline">Esqueci minha senha</button>}>
          <input id="senha" type={ver ? "text" : "password"} required value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="••••••••"
            onKeyUp={(e) => setCapsLock(e.getModifierState?.("CapsLock"))} className={`${entrada} pr-12`} autoComplete="current-password" />
          <button type="button" onClick={() => setVer((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100" aria-label={ver ? "Ocultar senha" : "Mostrar senha"}>
            {ver ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </Campo>
        {capsLock && <p className="text-xs font-semibold text-amber-700 -mt-3">A tecla Caps Lock está ativada.</p>}
        <button type="submit" disabled={carregando} className={botaoPrincipal}>
          {carregando ? <><Loader2 className="h-4 w-4 animate-spin" />Entrando...</> : <>Entrar<ArrowRight className="h-4 w-4" /></>}
        </button>
      </form>
      <div className="mt-8 rounded-2xl bg-white border border-gray-100 p-4 text-sm text-gray-600 flex gap-3">
        <Lock className="w-4 h-4 mt-0.5 text-institucional shrink-0" />
        <span>Área exclusiva da equipe da Secretaria de Saúde. Para acessar, peça o cadastro ao administrador do sistema. Cidadãos não precisam de login: <a href="/" className="font-semibold text-institucional hover:underline">o portal é aberto</a>.</span>
      </div>
    </TelaAcesso>
  );
}
