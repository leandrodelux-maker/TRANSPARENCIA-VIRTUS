import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/admin/ui/Gaveta";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function ConvidarUsuario() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  const enviar = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErro("");
    try {
      await base44.users.inviteUser(email.trim(), role);
      toast.success(`Convite enviado para ${email}`);
      setEmail("");
      setOpen(false);
    } catch (err) {
      setErro(err?.message || "Não foi possível enviar o convite.");
    }
    setLoading(false);
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} className="bg-institucional hover:opacity-90 text-white">
        <UserPlus className="w-4 h-4" /> Convidar usuário
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Convidar novo usuário</DialogTitle>
            <DialogDescription>A pessoa receberá um e‑mail para criar a senha e acessar o painel com e‑mail e senha.</DialogDescription>
          </DialogHeader>
          <form onSubmit={enviar} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="convite-email">E‑mail</Label>
              <Input id="convite-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@moipora.go.gov.br" />
            </div>
            <div className="space-y-1.5">
              <Label>Tipo de acesso</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">Usuário (lançamento de dados)</SelectItem>
                  <SelectItem value="admin">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {erro && <p className="text-sm text-red-600">{erro}</p>}
            <Button type="submit" disabled={loading} className="w-full bg-institucional hover:opacity-90 text-white">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />} Enviar convite
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}