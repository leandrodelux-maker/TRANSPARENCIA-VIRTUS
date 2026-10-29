import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function FuncionariosCheckList({ funcionarios, selecionados, onChange }) {
  const [busca, setBusca] = useState("");
  const lista = funcionarios.filter(f => `${f.nome_completo} ${f.cargo}`.toLowerCase().includes(busca.toLowerCase()));
  const toggle = (id) => onChange(selecionados.includes(id) ? selecionados.filter(x => x !== id) : [...selecionados, id]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label>Funcionários * ({selecionados.length} selecionados)</Label>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => onChange([...new Set([...selecionados, ...lista.map(f => f.id)])])}>Selecionar todos</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => onChange([])}>Limpar</Button>
        </div>
      </div>
      <Input placeholder="Buscar por nome ou cargo..." value={busca} onChange={e => setBusca(e.target.value)} />
      <div className="border rounded-lg p-3 max-h-56 overflow-y-auto grid sm:grid-cols-2 gap-2">
        {lista.map(f => (
          <label key={f.id} className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox checked={selecionados.includes(f.id)} onCheckedChange={() => toggle(f.id)} />
            <span>{f.nome_completo} <span className="text-gray-500">- {f.cargo}</span></span>
          </label>
        ))}
        {lista.length === 0 && <p className="text-sm text-gray-500">Nenhum funcionário encontrado.</p>}
      </div>
    </div>
  );
}