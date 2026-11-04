import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import TelaAcesso, { Campo, botaoPrincipal, entrada } from "./TelaAcesso";

// Força da senha: tamanho, letras e números, símbolos.
function forca(s) {
  let n = 0;
  if (s.length >= 8) n++;
  if (/[a-z]/i.test(s) && /\d/.test(s)) n++;
  if (/[^a-z0-9]/i.test(s) || s.length >= 12) n++;
  return [["Fraca", "#E11D48"], ["Razoável", "#D97706"], ["Boa", "#0E8A6A"], ["Forte", "#0E8A6A"]][n];
}

export default function ResetPasswordPage() {
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [ver, setVer] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const token = new URLSearchParams(window.location.search).get("token");
  const [rotulo, cor] = forca(senha);

  const salvar = async (e) => {
    e.preventDefault();
    if (carregando) return;
    if (senha !== confirmar) { setErro("As senhas não são iguais."); return; }
    if (senha.length < 6) { setErro("A senha precisa ter pelo menos 6 caracteres."); return; }
    setCarregando(true); setErro("");
    try { await base44.auth.resetPassword({ resetToken: token, newPassword: senha }); setOk(true); }
    catch { setErro("Não foi possível trocar a senha. O link pode ter expirado: peça um novo."); }
    finally { setCarregando(false); }
  };

  if (!token) {
    return (
      <TelaAcesso icone={AlertCircle} titulo="Link inválido" subtitulo="Este link de recuperação não é válido ou já foi usado.">
        <a href="/forgot-password" className={botaoPrincipal}>Pedir um novo link</a>
      </TelaAcesso>
    );
  }
  if (ok) {
    return (
      <TelaAcesso icone={CheckCircle2} titulo="Senha alterada" subtitulo="Agora é só entrar com a nova senha.">
        <a href="/login" className={botaoPrincipal}>Ir para o login</a>
      </TelaAcesso>
    );
  }
  return (
    <TelaAcesso icone={KeyRound} titulo="Criar nova senha" subtitulo="Escolha uma senha que você não usa em outros sites.">
      <form onSubmit={salvar} className="space-y-5">
        {erro && <p role="alert" className="flex items-start gap-2 p-3.5 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />{erro}</p>}
        <Campo id="nova" rotulo="Nova senha" icone={Lock}>
          <input id="nova" type={ver ? "text" : "password"} required autoFocus value={senha} onChange={(e) => setSenha(e.target.value)} className={`${entrada} pr-12`} autoComplete="new-password" />
          <button type="button" onClick={() => setVer((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100" aria-label={ver ? "Ocultar senha" : "Mostrar senha"}>{ver ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
        </Campo>
        {senha && (
          <div className="-mt-2">
            <div className="flex gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className="h-1.5 flex-1 rounded-full" style={{ backgroundColor: i <= ["Fraca", "Razoável", "Boa", "Forte"].indexOf(rotulo) ? cor : "#e5e7eb" }} />)}</div>
            <p className="text-xs font-semibold mt-1" style={{ color: cor }}>Senha {rotulo.toLowerCase()}</p>
          </div>
        )}
        <Campo id="confirmar" rotulo="Repita a nova senha" icone={Lock}>
          <input id="confirmar" type={ver ? "text" : "password"} required value={confirmar} onChange={(e) => setConfirmar(e.target.value)} className={entrada} autoComplete="new-password" />
        </Campo>
        <button type="submit" disabled={carregando} className={botaoPrincipal}>{carregando ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}{carregando ? "Salvando..." : "Salvar nova senha"}</button>
      </form>
    </TelaAcesso>
  );
}
