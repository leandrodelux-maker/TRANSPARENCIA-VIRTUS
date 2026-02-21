import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Eye, FileText, Upload } from "lucide-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-hot-toast";

export default function AdminPaginas({ canEdit = false }) {
  const [dialogAberto, setDialogAberto] = useState(false);
  const [paginaEditando, setPaginaEditando] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    titulo: "",
    slug: "",
    conteudo: "",
    status: "rascunho",
    destaque: false,
    ordem: 0,
    imagem_destaque_url: "",
    meta_descricao: "",
  });

  const { data: paginas = [], isLoading } = useQuery({
    queryKey: ["paginas-conteudo"],
    queryFn: () => base44.entities.PaginaConteudo.list("-updated_date"),
  });

  const criarPaginaMutation = useMutation({
    mutationFn: (data) => base44.entities.PaginaConteudo.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(["paginas-conteudo"]);
      toast.success("Página criada com sucesso!");
      fecharDialog();
    },
  });

  const atualizarPaginaMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PaginaConteudo.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["paginas-conteudo"]);
      toast.success("Página atualizada com sucesso!");
      fecharDialog();
    },
  });

  const excluirPaginaMutation = useMutation({
    mutationFn: (id) => base44.entities.PaginaConteudo.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["paginas-conteudo"]);
      toast.success("Página excluída com sucesso!");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.titulo || !formData.slug || !formData.conteudo) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    if (paginaEditando) {
      atualizarPaginaMutation.mutate({ id: paginaEditando.id, data: formData });
    } else {
      criarPaginaMutation.mutate(formData);
    }
  };

  const abrirDialog = (pagina = null) => {
    if (pagina) {
      setPaginaEditando(pagina);
      setFormData(pagina);
    } else {
      setPaginaEditando(null);
      setFormData({
        titulo: "",
        slug: "",
        conteudo: "",
        status: "rascunho",
        destaque: false,
        ordem: 0,
        imagem_destaque_url: "",
        meta_descricao: "",
      });
    }
    setDialogAberto(true);
  };

  const fecharDialog = () => {
    setDialogAberto(false);
    setPaginaEditando(null);
  };

  const handleUploadImagem = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Imagem muito grande. Máximo 5MB");
      return;
    }

    setUploadingImage(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, imagem_destaque_url: file_url });
      toast.success("Imagem carregada!");
    } catch (error) {
      toast.error("Erro ao fazer upload da imagem");
    }
    setUploadingImage(false);
  };

  const gerarSlug = (titulo) => {
    return titulo
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ color: [] }, { background: [] }],
      ["link", "image"],
      ["clean"],
    ],
  };

  if (isLoading) {
    return <div className="p-6">Carregando...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Gerenciamento de Páginas</h2>
          <p className="text-gray-600">Crie e edite páginas de conteúdo do portal</p>
        </div>
        {canEdit && (
          <Button onClick={() => abrirDialog()} className="bg-green-700 hover:bg-green-800">
            <Plus className="w-4 h-4 mr-2" />
            Nova Página
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título</TableHead>
                <TableHead>URL (Slug)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Menu Principal</TableHead>
                <TableHead>Última Atualização</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginas.map((pagina) => (
                <TableRow key={pagina.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-500" />
                      {pagina.titulo}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm text-gray-600">
                    /{pagina.slug}
                  </TableCell>
                  <TableCell>
                    {pagina.status === "publicado" ? (
                      <Badge className="bg-green-100 text-green-800">Publicado</Badge>
                    ) : (
                      <Badge variant="outline">Rascunho</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {pagina.destaque ? (
                      <Badge className="bg-blue-100 text-blue-800">Sim</Badge>
                    ) : (
                      <span className="text-gray-400">Não</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {new Date(pagina.updated_date).toLocaleDateString("pt-BR")}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(`/PaginaDinamica?slug=${pagina.slug}`, "_blank")}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {canEdit && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => abrirDialog(pagina)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm("Deseja excluir esta página?")) {
                                excluirPaginaMutation.mutate(pagina.id);
                              }
                            }}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {paginas.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    Nenhuma página cadastrada ainda
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {paginaEditando ? "Editar Página" : "Nova Página"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Título *</Label>
                <Input
                  value={formData.titulo}
                  onChange={(e) => {
                    const titulo = e.target.value;
                    setFormData({
                      ...formData,
                      titulo,
                      slug: formData.slug || gerarSlug(titulo),
                    });
                  }}
                  placeholder="Ex: Sobre Nós"
                />
              </div>

              <div>
                <Label>URL (Slug) *</Label>
                <Input
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="Ex: sobre-nos"
                />
              </div>
            </div>

            <div>
              <Label>Conteúdo *</Label>
              <ReactQuill
                theme="snow"
                value={formData.conteudo}
                onChange={(value) => setFormData({ ...formData, conteudo: value })}
                modules={quillModules}
                className="bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rascunho">Rascunho</SelectItem>
                    <SelectItem value="publicado">Publicado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Ordem no Menu</Label>
                <Input
                  type="number"
                  value={formData.ordem}
                  onChange={(e) => setFormData({ ...formData, ordem: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div>
              <Label>Imagem de Destaque</Label>
              <div className="flex gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadImagem}
                  disabled={uploadingImage}
                  className="flex-1"
                />
                {uploadingImage && <span className="text-sm text-gray-500">Carregando...</span>}
              </div>
              {formData.imagem_destaque_url && (
                <img
                  src={formData.imagem_destaque_url}
                  alt="Preview"
                  className="mt-2 w-32 h-32 object-cover rounded"
                />
              )}
            </div>

            <div>
              <Label>Meta Descrição (SEO)</Label>
              <Input
                value={formData.meta_descricao}
                onChange={(e) => setFormData({ ...formData, meta_descricao: e.target.value })}
                placeholder="Breve descrição da página"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.destaque}
                onCheckedChange={(checked) => setFormData({ ...formData, destaque: checked })}
              />
              <Label>Exibir no menu principal</Label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={fecharDialog}>
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-green-700 hover:bg-green-800"
                disabled={criarPaginaMutation.isPending || atualizarPaginaMutation.isPending}
              >
                {paginaEditando ? "Atualizar" : "Criar"} Página
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}