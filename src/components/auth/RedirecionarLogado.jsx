import { useEffect } from "react";
import { base44 } from "@/api/base44Client";

// Usuários logados (equipe) vão direto ao painel administrativo.
export default function RedirecionarLogado({ children }) {
  useEffect(() => {
    base44.auth.isAuthenticated().then(async (logado) => {
      if (!logado) return;
      const u = await base44.auth.me();
      if (u.status_aprovacao !== "pendente" && u.status_aprovacao !== "rejeitado") {
        window.location.replace("/Admin");
      }
    });
  }, []);
  return children;
}