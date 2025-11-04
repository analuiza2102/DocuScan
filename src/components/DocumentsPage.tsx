import React, { useEffect, useState } from 'react';
import { Filter, FileX, Plus, FileText, Download, Eye, Edit, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { getSupabaseClient } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { SupabaseDocument, AppDocument, convertSupabaseToAppDocument } from '../types/document';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface DocumentsPageProps {
  searchQuery?: string;
  onViewDocument?: (document: AppDocument) => void;
  onEditDocument?: (document: AppDocument) => void;
  onNewDocument: () => void;
}

export const DocumentsPage: React.FC<DocumentsPageProps> = ({ 
  searchQuery,
  onViewDocument,
  onEditDocument,
  onNewDocument 
}) => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<SupabaseDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [documentToDelete, setDocumentToDelete] = useState<SupabaseDocument | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      testSupabaseAndLoadDocuments();
    } else {
      setLoading(false);
    }
  }, [user]);

  const testSupabaseAndLoadDocuments = async () => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        console.error('❌ Supabase não inicializado');
        toast.error('Erro de configuração do Supabase');
        setLoading(false);
        return;
      }

      console.log('🔍 Testando conexão Supabase para documentos...', { 
        url: import.meta.env.VITE_SUPABASE_URL,
        hasUser: !!user,
        userId: user?.id
      });
      
      // Carregar documentos diretamente do Supabase
      await loadDocuments();

    } catch (error) {
      console.error('❌ Erro geral ao carregar documentos:', error);
      setDocuments([]);
      setLoading(false);
      toast.error('Erro de conexão com Supabase');
    }
  };

  const loadDocuments = async () => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        console.error('❌ Supabase não configurado');
        setLoading(false);
        return;
      }

      console.log('📄 Carregando documentos para usuário:', user?.id);
      
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Erro ao carregar documentos:', error);
        toast.error('Erro ao carregar documentos: ' + error.message);
        return;
      }

      console.log('✅ Documentos carregados:', data?.length || 0, 'documentos');
      setDocuments(data || []);

    } catch (error) {
      console.error('❌ Erro ao carregar documentos:', error);
      toast.error('Erro ao carregar documentos');
    } finally {
      setLoading(false);
    }
  };

  // Filtrar documentos baseado na query de busca
  const filteredDocuments = documents.filter(doc => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      doc.name.toLowerCase().includes(query) ||
      doc.category.toLowerCase().includes(query) ||
      doc.file_name.toLowerCase().includes(query) ||
      (doc.tags && doc.tags.some(tag => tag.toLowerCase().includes(query)))
    );
  });

  const handleDeleteDocument = async () => {
    if (!documentToDelete || !user) return;

    setDeleting(true);
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        console.error('❌ Supabase não configurado');
        toast.error('Erro de configuração');
        return;
      }

      console.log('🗑️ Excluindo documento:', documentToDelete.name);

      // 1. Excluir arquivo do storage
      const fileName = documentToDelete.file_url.split('/').pop();
      if (fileName) {
        const { error: storageError } = await supabase.storage
          .from('documents')
          .remove([fileName]);

        if (storageError) {
          console.warn('⚠️ Erro ao excluir arquivo do storage:', storageError);
          // Continuar mesmo com erro no storage
        } else {
          console.log('✅ Arquivo excluído do storage');
        }
      }

      // 2. Excluir registro do banco
      const { error: dbError } = await supabase
        .from('documents')
        .delete()
        .eq('id', documentToDelete.id)
        .eq('user_id', user.id);

      if (dbError) {
        console.error('❌ Erro ao excluir documento do banco:', dbError);
        toast.error('Erro ao excluir documento: ' + dbError.message);
        return;
      }

      console.log('✅ Documento excluído com sucesso');

      // 3. Atualizar estado local
      setDocuments(prev => prev.filter(doc => doc.id !== documentToDelete.id));
      toast.success('Documento excluído com sucesso!');

    } catch (error) {
      console.error('❌ Erro ao excluir documento:', error);
      toast.error('Erro ao excluir documento');
    } finally {
      setDeleting(false);
      setDocumentToDelete(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Carregando documentos...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Documentos</h1>
          <p className="text-muted-foreground">
            Gerencie seus documentos digitalizados ({filteredDocuments.length} {filteredDocuments.length === 1 ? 'documento' : 'documentos'})
          </p>
        </div>
        <Button onClick={onNewDocument} className="btn-success">
          <Plus className="w-4 h-4 mr-2" />
          Novo Documento
        </Button>
      </div>

      {filteredDocuments.length === 0 ? (
        <div className="flex items-center justify-center min-h-[500px] bg-gradient-to-br from-muted/20 to-muted/5 rounded-xl">
          <div className="text-center space-y-6 max-w-md px-6">
            <div className="w-24 h-24 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
              <FileText className="w-12 h-12 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">
                {searchQuery ? 'Nenhum documento encontrado' : 'Nenhum documento encontrado'}
              </h3>
              <p className="text-muted-foreground">
                {searchQuery ? 'Tente buscar por outros termos' : 'Comece criando seu primeiro documento'}
              </p>
            </div>
            <Button onClick={onNewDocument} className="btn-success" size="lg">
              <Plus className="w-5 h-5 mr-2" />
              Novo Documento
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredDocuments.map((doc) => (
            <Card key={doc.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    <CardTitle className="text-sm font-medium line-clamp-2">
                      {doc.name}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Categoria:</span>
                    <Badge variant="secondary">{doc.category}</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Arquivo:</span>
                    <span className="font-mono text-xs truncate">{doc.file_name}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Tamanho:</span>
                    <span>{formatFileSize(doc.file_size || 0)}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Criado:</span>
                    <span className="text-xs">{formatDate(doc.created_at)}</span>
                  </div>

                  {doc.tags && doc.tags.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-sm text-muted-foreground">Tags:</span>
                      <div className="flex flex-wrap gap-1">
                        {doc.tags.map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (onViewDocument) {
                          onViewDocument(convertSupabaseToAppDocument(doc));
                        } else {
                          window.open(doc.file_url, '_blank');
                        }
                      }}
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Ver
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const link = window.document.createElement('a');
                        link.href = doc.file_url;
                        link.download = doc.file_name;
                        link.click();
                      }}
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Download
                    </Button>
                    {onEditDocument && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          onEditDocument(convertSupabaseToAppDocument(doc));
                        }}
                      >
                        <Edit className="w-3 h-3 mr-1" />
                        Editar
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDocumentToDelete(doc)}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Excluir
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={!!documentToDelete} onOpenChange={() => setDocumentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Documento</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o documento "{documentToDelete?.name}"?
              <br />
              <strong>Esta ação não pode ser desfeita.</strong> O arquivo será removido permanentemente do sistema e da nuvem.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDocument}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? (
                <>
                  <Trash2 className="w-4 h-4 mr-2 animate-spin" />
                  Excluindo...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Excluir Permanentemente
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
