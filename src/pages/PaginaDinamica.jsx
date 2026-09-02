import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import PortalHeader from "../components/transparencia/PortalHeader";
import Footer from "../components/transparencia/Footer";
import Acessibilidade from "../components/transparencia/Acessibilidade";
import { AlertCircle } from "lucide-react";
import "react-quill/dist/quill.snow.css";

export default function PaginaDinamica() {
  const urlParams = new URLSearchParams(window.location.search);
  const slug = urlParams.get("slug");

  const { data: configuracoes = [] } = useQuery({
    queryKey: ["configuracao-transparencia"],
    queryFn: () => base44.entities.ConfiguracaoTransparencia.list(),
  });

  const { data: paginas = [], isLoading } = useQuery({
    queryKey: ["paginas-conteudo", slug],
    queryFn: () => base44.entities.PaginaConteudo.filter({ slug, status: "publicado" }),
    enabled: !!slug,
  });

  const config = configuracoes[0] || {
    titulo_principal: "Portal de Transparência",
    subtitulo: "Secretaria de Saúde de Moiporá - GO",
    cor_fundo_topo: "#16a34a",
    cor_fundo_navbar: "#16a34a",
    cor_tema_principal: "#16a34a",
    logo_url: "",
  };

  const pagina = paginas[0];

  const breadcrumb = [
    { label: "Início", href: "/" },
    { label: pagina?.titulo || "Página" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Acessibilidade />
      <PortalHeader config={config} breadcrumb={breadcrumb} />

      {!slug && (
        <div className="flex-1 max-w-3xl mx-auto px-4 py-20 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Página não especificada</h1>
          <p className="text-gray-600">Nenhum slug foi fornecido na URL</p>
        </div>
      )}

      {slug && isLoading && (
        <div className="flex-1 max-w-3xl mx-auto px-4 py-20 text-center">
          <div className="w-8 h-8 border-4 border-gray-200 border-t-green-600 rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-500 mt-4">Carregando...</p>
        </div>
      )}

      {slug && !isLoading && !pagina && (
        <div className="flex-1 max-w-3xl mx-auto px-4 py-20 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Página não encontrada</h1>
          <p className="text-gray-600">A página que você procura não existe ou não está publicada</p>
        </div>
      )}

      {slug && !isLoading && pagina && (
        <>
          <div className="bg-gradient-to-r from-green-700 to-teal-600 text-white">
            <div className="max-w-5xl mx-auto px-4 py-10">
              <h1 className="text-2xl md:text-3xl font-bold mb-2">{pagina.titulo}</h1>
              {pagina.meta_descricao && (
                <p className="opacity-90">{pagina.meta_descricao}</p>
              )}
            </div>
          </div>

          <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-10">
            <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-10">
              {pagina.imagem_destaque_url && (
                <img
                  src={pagina.imagem_destaque_url}
                  alt={pagina.titulo}
                  className="w-full h-56 md:h-64 object-cover rounded-xl mb-8"
                />
              )}

              <div
                className="ql-editor prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: pagina.conteudo }}
              />

              <div className="mt-8 pt-6 border-t border-gray-100 text-sm text-gray-500">
                Última atualização: {new Date(pagina.updated_date).toLocaleDateString("pt-BR")}
              </div>
            </div>
          </div>
        </>
      )}

      <Footer config={config} />
    </div>
  );
}