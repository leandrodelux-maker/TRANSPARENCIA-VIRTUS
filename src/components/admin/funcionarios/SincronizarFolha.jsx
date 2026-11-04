import React, { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/admin/ui/Gaveta";
import { toast } from "sonner";
import { AlertTriangle, ArrowRight, CheckCircle2, Loader2, RefreshCw, UserPlus, UserRoundCog } from "lucide-react";
import { useRegistrosFMS } from "@/components/transparencia/fms/comum";
import { planoDeSincronizacao } from "@/lib/profissionais";
import { competencia as rotuloCompetencia } from "@/components/transparencia/fms/painel/fichas";

const ROTULO = { cargo: "Cargo", tipo_contrato: "Vínculo", matricula: "Matrícula", lotacao_folha: "Lotação", carga_horaria_semanal: "Carga horária" };

// Traz para o cadastro de Funcionários as pessoas da Folha de Pagamento do FMS (competência mais recente):
// cria quem falta e atualiza cargo, vínculo e matrícula. Mostra tudo antes de gravar.
export default function SincronizarFolha({ funcionarios }) {
  const qc = useQueryClient();
  const [aberto, setAberto] = useState(false);
  const ano = new Date().getFullYear();
  const atual = useRegistrosFMS("folha", ano, { enabled: aberto });
  const anterior = useRegistrosFMS("folha", ano - 1, { enabled: aberto && atual.isSuccess && !atual.data?.length });
  const folha = atual.data?.length ? atual.data : anterior.data || [];
  const carregando = atual.isLoading || anterior.isFetching;
  const plano = useMemo(() => planoDeSincronizacao(funcionarios, folha), [funcionarios, folha]);
  const [marcados, setMarcados] = useState(null);
  const [inativar, setInativar] = useState(new Set());
  const [gravando, setGravando] = useState(null);

  const sel = marcados || new Set([...plano.novos, ...plano.atualizar].map((x) => x.chave));
  const alternar = (k) => setMarcados(() => { const n = new Set(sel); n.has(k) ? n.delete(k) : n.add(k); return n; });

  const aplicar = async () => {
    const tarefas = [
      ...plano.novos.filter((x) => sel.has(x.chave)).map((x) => () => base44.entities.Funcionario.create(x.dados)),
      ...plano.atualizar.filter((x) => sel.has(x.chave)).map((x) => () => base44.entities.Funcionario.update(x.f.id, x.dados)),
      ...plano.ausentes.filter((f) => inativar.has(f.id)).map((f) => () => base44.entities.Funcionario.update(f.id, { situacao: "inativo", ativo: false, situacao_observacao: `Não consta na folha de ${rotuloCompetencia(plano.competencia)}` })),
    ];
    setGravando({ feito: 0, total: tarefas.length });
    let falhas = 0;
    for (let i = 0; i < tarefas.length; i++) {
      try { await tarefas[i](); } catch { falhas++; }
      setGravando({ feito: i + 1, total: tarefas.length });
    }
    qc.invalidateQueries({ queryKey: ["funcionarios"] });
    falhas ? toast.error(`${tarefas.length - falhas} de ${tarefas.length} alterações gravadas`) : toast.success(`Cadastro sincronizado com a folha de ${rotuloCompetencia(plano.competencia)}`);
    setGravando(null); setMarcados(null); setInativar(new Set()); setAberto(false);
  };

  const total = [...plano.novos, ...plano.atualizar].filter((x) => sel.has(x.chave)).length + inativar.size;

  return (
    <>
      <Button variant="outline" onClick={() => setAberto(true)}><RefreshCw className="w-4 h-4" />Sincronizar com a folha</Button>
      <Dialog open={aberto} onOpenChange={(o) => !gravando && setAberto(o)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Sincronizar com a Folha de Pagamento do FMS</DialogTitle>
            <DialogDescription>
              {plano.competencia ? `Competência mais recente: ${rotuloCompetencia(plano.competencia)}. ` : ""}
              A folha vem do portal de Moiporá todos os dias. Revise e confirme o que entra no cadastro.
            </DialogDescription>
          </DialogHeader>

          {carregando ? <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-institucional" /></div>
            : !folha.length ? <p className="py-10 text-center text-gray-500">A folha do FMS ainda não foi sincronizada.</p>
            : (
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  {[[UserPlus, "Novos", plano.novos.length, "text-emerald-700 bg-emerald-50"], [UserRoundCog, "Com mudanças", plano.atualizar.length, "text-sky-700 bg-sky-50"], [AlertTriangle, "Fora da folha", plano.ausentes.length, "text-amber-700 bg-amber-50"]].map(([I, r, n, c]) => (
                    <div key={r} className={`rounded-xl p-3 ${c}`}><I className="w-4 h-4" /><p className="text-2xl font-bold tabular-nums mt-1">{n}</p><p className="text-xs font-semibold">{r}</p></div>
                  ))}
                </div>

                {plano.novos.length > 0 && (
                  <section>
                    <p className="text-sm font-semibold text-gray-900 mb-2">Entram no cadastro</p>
                    <ul className="divide-y rounded-xl border">
                      {plano.novos.map((x) => (
                        <li key={x.chave} className="flex items-center gap-3 px-3 py-2 text-sm">
                          <input type="checkbox" checked={sel.has(x.chave)} onChange={() => alternar(x.chave)} aria-label={`Incluir ${x.p.nome}`} />
                          <span className="flex-1 min-w-0"><span className="font-medium">{x.p.nome}</span><span className="block text-xs text-gray-500 truncate">{x.p.cargo} · {x.p.vinculo}{x.p.matricula && ` · matrícula ${x.p.matricula}`}</span></span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {plano.atualizar.length > 0 && (
                  <section>
                    <p className="text-sm font-semibold text-gray-900 mb-2">Atualizados pela folha</p>
                    <ul className="divide-y rounded-xl border">
                      {plano.atualizar.map((x) => (
                        <li key={x.chave} className="flex items-start gap-3 px-3 py-2 text-sm">
                          <input type="checkbox" className="mt-1" checked={sel.has(x.chave)} onChange={() => alternar(x.chave)} aria-label={`Atualizar ${x.f.nome_completo}`} />
                          <span className="flex-1 min-w-0">
                            <span className="font-medium">{x.f.nome_completo}</span>
                            {x.mudancas.map(([c, v]) => (
                              <span key={c} className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">{ROTULO[c] || c}: <span className="line-through">{x.f[c] || "vazio"}</span><ArrowRight className="w-3 h-3" /><span className="text-gray-900 font-medium">{v}</span></span>
                            ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {plano.ausentes.length > 0 && (
                  <section>
                    <p className="text-sm font-semibold text-gray-900">Ativos no cadastro, mas fora da folha do FMS</p>
                    <p className="text-xs text-gray-500 mb-2">Podem ser pagos por outro órgão ou ter nome diferente na folha. Marque só quem realmente saiu.</p>
                    <ul className="divide-y rounded-xl border">
                      {plano.ausentes.map((f) => (
                        <li key={f.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                          <input type="checkbox" checked={inativar.has(f.id)} onChange={() => setInativar((s) => { const n = new Set(s); n.has(f.id) ? n.delete(f.id) : n.add(f.id); return n; })} aria-label={`Inativar ${f.nome_completo}`} />
                          <span className="flex-1">{f.nome_completo}<span className="text-xs text-gray-500"> · {f.cargo || "sem cargo"}</span></span>
                          {inativar.has(f.id) && <span className="text-xs font-semibold text-red-600">será inativado</span>}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {!plano.novos.length && !plano.atualizar.length && !plano.ausentes.length && (
                  <p className="flex items-center gap-2 text-emerald-700 bg-emerald-50 rounded-xl p-4 text-sm"><CheckCircle2 className="w-5 h-5" />O cadastro já está igual à folha.</p>
                )}
                <div className="flex items-center justify-end gap-2 pt-3 border-t">
                  {gravando && <span className="mr-auto text-sm text-gray-600">Gravando {gravando.feito}/{gravando.total}...</span>}
                  <Button variant="outline" disabled={!!gravando} onClick={() => setAberto(false)}>Cancelar</Button>
                  <Button disabled={!total || !!gravando} onClick={aplicar}>{gravando && <Loader2 className="w-4 h-4 animate-spin" />}Aplicar {total} {total === 1 ? "alteração" : "alterações"}</Button>
                </div>
              </div>
            )}
        </DialogContent>
      </Dialog>
    </>
  );
}
