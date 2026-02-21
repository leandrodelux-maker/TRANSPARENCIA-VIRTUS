import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import TopNavbar from "../components/transparencia/TopNavbar";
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
    cor_texto_topo: "#ffffff",
  };

  const pagina = paginas[0];

  if (!slug) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Acessibilidade />
        <TopNavbar config={config} />
        <div className="container mx-auto px-4 py-20 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Página não especificada</h1>
          <p className="text-gray-600">Nenhum slug foi fornecido na URL</p>
        </div>
        <Footer config={config} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Acessibilidade />
        <TopNavbar config={config} />
        <div className="container mx-auto px-4 py-20 text-center">
          <p className="text-gray-600">Carregando...</p>
        </div>
        <Footer config={config} />
      </div>
    );
  }

  if (!pagina) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Acessibilidade />
        <TopNavbar config={config} />
        <div className="container mx-auto px-4 py-20 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Página não encontrada</h1>
          <p className="text-gray-600">A página que você procura não existe ou não está publicada</p>
        </div>
        <Footer config={config} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Acessibilidade />
      <TopNavbar config={config} />

      <div className="bg-gradient-to-r from-green-700 to-green-600 text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-2">{pagina.titulo}</h1>
          {pagina.meta_descricao && (
            <p className="text-green-100">{pagina.meta_descricao}</p>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-8">
          {pagina.imagem_destaque_url && (
            <img
              src={pagina.imagem_destaque_url}
              alt={pagina.titulo}
              className="w-full h-64 object-cover rounded-lg mb-8"
            />
          )}

          <div
            className="ql-editor prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: pagina.conteudo }}
          />

          <div className="mt-8 pt-6 border-t text-sm text-gray-500">
            Última atualização: {new Date(pagina.updated_date).toLocaleDateString("pt-BR")}
          </div>
        </div>
      </div>

      <Footer config={config} />
    </div>
  );
}