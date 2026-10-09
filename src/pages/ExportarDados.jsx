import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Download, Loader2, FileSpreadsheet } from "lucide-react";
import { gerarArquivos, baixar } from "@/lib/exportarDados";

export default function ExportarDados() {
  const [user, setUser] = useState(undefined);
  const [arquivos, setArquivos] = useState(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => (window.location.href = "/login"));
  }, []);

  const gerar = async () => {
    setCarregando(true);
    setArquivos(await gerarArquivos());
    setCarregando(false);
  };

  if (user === undefined) return <div className="p-10 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>;
  if (user.role !== "admin") return <div className="p-10 text-center text-gray-600">Acesso restrito a administradores.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto bg-white rounded-xl border p-6 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Exportar Dados</h1>
          <p className="text-gray-500 text-sm mt-1">Planilhas CSV (separador ponto e vírgula) para importar em outro sistema.</p>
        </div>
        {!arquivos ? (
          <Button onClick={gerar} disabled={carregando} className="bg-green-700 hover:bg-green-800">
            {carregando ? <><Loader2 className="animate-spin" /> Gerando...</> : <><FileSpreadsheet /> Gerar arquivos</>}
          </Button>
        ) : (
          <div className="space-y-2">
            {Object.entries(arquivos).map(([nome, conteudo]) => (
              <div key={nome} className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-sm font-medium">{nome}</span>
                <Button size="sm" variant="outline" onClick={() => baixar(nome, conteudo)}><Download /> Baixar</Button>
              </div>
            ))}
            <Button className="w-full bg-green-700 hover:bg-green-800" onClick={() => Object.entries(arquivos).forEach(([n, c], i) => setTimeout(() => baixar(n, c), i * 400))}>
              <Download /> Baixar todos
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}