import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { FileText, Plus, Edit3, Trash2, Save, X, Folder, AlertCircle, Database } from 'lucide-react';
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
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { getSupabaseClient, isSupabaseAvailable } from '../lib/supabase';

interface Category {
  id: string;
  name: string;
  count?: number;
  created_at?: string;
  user_id?: string;
}

export const CategoriesPage: React.FC = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [hasSupabaseTable, setHasSupabaseTable] = useState(false);

  useEffect(() => {
    if (user) {
      testSupabaseAndLoadCategories();
    } else {
      setLoading(false);
    }
  }, [user]);



  const testSupabaseAndLoadCategories = async () => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        console.error('❌ Supabase não inicializado');
        toast.error('Erro de configuração do Supabase');
        setLoading(false);
        return;
      }

      console.log('🔍 Testando conexão Supabase...', { 
        url: import.meta.env.VITE_SUPABASE_URL,
        hasUser: !!user,
        userId: user?.id
      });
      
      // Carregar categorias diretamente do Supabase
      setHasSupabaseTable(true);
      await loadCategoriesFromSupabase();

    } catch (error) {
      console.error('❌ Erro geral:', error);
      setHasSupabaseTable(false);
      setCategories([]);
      setLoading(false);
      toast.error('Erro de conexão com Supabase');
    }
  };

  const loadCategoriesFromSupabase = async () => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) return;

      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Erro ao carregar categorias:', error);
        toast.error('Erro ao carregar categorias');
        return;
      }

      // Contar documentos por categoria (usando nome da categoria)
      const categoriesWithCount = await Promise.all(
        (data || []).map(async (category) => {
          try {
            const { count } = await supabase
              .from('documents')
              .select('*', { count: 'exact', head: true })
              .eq('category', category.name)  // Usar nome da categoria
              .eq('user_id', user?.id);
            
            return { ...category, count: count || 0 };
          } catch {
            return { ...category, count: 0 };
          }
        })
      );

      setCategories(categoriesWithCount);
      setLoading(false);

    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      setLoading(false);
      toast.error('Erro ao carregar categorias');
    }
  };

  const handleCreateCategory = async () => {
    console.log('🆕 Iniciando criação de categoria:', { 
      name: newCategoryName, 
      hasSupabaseTable, 
      userId: user?.id 
    });

    if (!newCategoryName.trim()) {
      toast.error('Nome da categoria é obrigatório');
      return;
    }

    if (categories.some(cat => cat.name.toLowerCase() === newCategoryName.toLowerCase())) {
      toast.error('Já existe uma categoria com este nome');
      return;
    }

    // Verificação de usuário autenticado
    if (!user?.id) {
      toast.error('Você precisa estar logado para criar categorias');
      return;
    }

    console.log('💾 Criando categoria no Supabase');

    const supabase = getSupabaseClient();
    if (!supabase) {
      console.error('❌ Supabase não inicializado');
      toast.error('Erro de configuração do Supabase. Verifique as variáveis de ambiente.');
      return;
    }

    try {
      console.log('📤 Enviando dados para Supabase:', {
        name: newCategoryName.trim(),
        user_id: user?.id,
        supabaseUrl: import.meta.env.VITE_SUPABASE_URL
      });

      const { data, error } = await supabase
        .from('categories')
        .insert([
          {
            name: newCategoryName.trim(),
            user_id: user?.id
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('❌ Erro detalhado ao criar categoria:', {
          message: error.message,
          code: error.code,
          hint: error.hint,
          details: error.details
        });
        toast.error('Erro ao criar categoria: ' + error.message);
        return;
      }

      setCategories([...categories, { ...data, count: 0 }]);
      setNewCategoryName('');
      setIsCreating(false);
      toast.success('Categoria criada com sucesso!');

    } catch (error: any) {
      console.error('❌ Erro ao criar categoria:', error);
      
      // Tratar diferentes tipos de erro
      let errorMessage = 'Erro ao criar categoria';
      
      if (error.message?.includes('JWT')) {
        errorMessage = 'Sessão expirada. Faça login novamente.';
      } else if (error.message?.includes('RLS')) {
        errorMessage = 'Erro de permissão. Verifique as políticas RLS no Supabase.';
      } else if (error.message?.includes('CORS')) {
        errorMessage = 'Erro de CORS. Verifique a configuração do Supabase.';
      } else if (error.code === '23505') {
        errorMessage = 'Já existe uma categoria com este nome.';
      } else {
        errorMessage = error.message || 'Erro desconhecido ao criar categoria';
      }
      
      toast.error(errorMessage);
    }
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category.id);
    setEditingName(category.name);
  };

  const handleSaveEdit = async (categoryId: string) => {
    if (!editingName.trim()) {
      toast.error('Nome da categoria é obrigatório');
      return;
    }

    if (categories.some(cat => cat.id !== categoryId && cat.name.toLowerCase() === editingName.toLowerCase())) {
      toast.error('Já existe uma categoria com este nome');
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      toast.error('Erro de configuração do Supabase');
      return;
    }

    try {
      if (!supabase) {
        toast.error('Erro de conectividade - editando localmente');
        setCategories(categories.map(cat => 
          cat.id === categoryId ? { ...cat, name: editingName.trim() } : cat
        ));
        setEditingCategory(null);
        setEditingName('');
        return;
      }

      const { error } = await supabase
        .from('categories')
        .update({ name: editingName.trim() })
        .eq('id', categoryId)
        .eq('user_id', user?.id);

      if (error) {
        console.error('Erro ao atualizar categoria:', error);
        toast.error('Erro ao atualizar categoria: ' + error.message);
        return;
      }

      setCategories(categories.map(cat => 
        cat.id === categoryId ? { ...cat, name: editingName.trim() } : cat
      ));
      setEditingCategory(null);
      setEditingName('');
      toast.success('Categoria atualizada com sucesso!');

    } catch (error) {
      console.error('Erro ao atualizar categoria:', error);
      toast.error('Erro ao atualizar categoria');
    }
  };

  const handleDeleteCategory = (category: Category) => {
    setCategoryToDelete(category);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;

    const supabase = getSupabaseClient();
    if (!supabase) {
      toast.error('Erro de configuração do Supabase');
      return;
    }

    try {

      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', categoryToDelete.id)
        .eq('user_id', user?.id);

      if (error) {
        console.error('Erro ao excluir categoria:', error);
        toast.error('Erro ao excluir categoria: ' + error.message);
        return;
      }

      setCategories(categories.filter(cat => cat.id !== categoryToDelete.id));
      setCategoryToDelete(null);
      toast.success('Categoria excluída com sucesso!');

    } catch (error) {
      console.error('Erro ao excluir categoria:', error);
      toast.error('Erro ao excluir categoria');
    }
  };

  const setupSupabaseInstructions = () => {
    const sql = `-- Execute este SQL no Supabase Dashboard > SQL Editor

-- Tabela de categorias
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  UNIQUE(name, user_id)
);

-- Tabela de documentos
CREATE TABLE IF NOT EXISTS documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  file_type VARCHAR(50),
  file_name VARCHAR(255),
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  tags TEXT[]
);

-- Habilitar RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Políticas para categories
CREATE POLICY "Users can manage own categories" ON categories
  FOR ALL USING (auth.uid() = user_id);

-- Políticas para documents
CREATE POLICY "Users can manage own documents" ON documents
  FOR ALL USING (auth.uid() = user_id);`;

    navigator.clipboard.writeText(sql);
    toast.success('SQL copiado para área de transferência!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">Carregando categorias...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Categorias</h1>
          <p className="text-muted-foreground">
            Organize seus documentos criando categorias personalizadas
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Nova Categoria
        </Button>
      </div>

      {/* Status do Supabase */}
      <Card className={hasSupabaseTable ? 'border-green-200' : 'border-yellow-200'}>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${hasSupabaseTable ? 'bg-green-100' : 'bg-yellow-100'}`}>
              <Database className={`w-4 h-4 ${hasSupabaseTable ? 'text-green-600' : 'text-yellow-600'}`} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">
                  {hasSupabaseTable ? 'Supabase Conectado' : 'Supabase Não Configurado'}
                </span>
                <Badge variant={hasSupabaseTable ? 'default' : 'secondary'}>
                  {hasSupabaseTable ? 'Funcionando' : 'Dados Mock'}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {hasSupabaseTable 
                  ? 'Dados sendo salvos no Supabase' 
                  : 'Execute o SQL para configurar as tabelas'}
              </p>
            </div>
            <div className="flex gap-2">
              {!hasSupabaseTable && (
                <Button variant="outline" size="sm" onClick={setupSupabaseInstructions}>
                  Copiar SQL
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={testSupabaseAndLoadCategories}>
                🔄 Testar Conexão
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resumo das estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Categorias</CardTitle>
            <Folder className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categories.length}</div>
            <p className="text-xs text-muted-foreground">
              categorias criadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documentos Categorizados</CardTitle>
            <FileText className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {categories.reduce((sum, cat) => sum + (cat.count || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              total de documentos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categorias Ativas</CardTitle>
            <Badge variant="secondary" className="text-xs">
              {categories.filter(c => (c.count || 0) > 0).length}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {categories.filter(c => (c.count || 0) > 0).length}
            </div>
            <p className="text-xs text-muted-foreground">
              com documentos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Formulário de criação */}
      {isCreating && (
        <Card>
          <CardHeader>
            <CardTitle>Nova Categoria</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Nome da categoria"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleCreateCategory()}
              />
              <Button onClick={handleCreateCategory}>
                <Save className="w-4 h-4 mr-2" />
                Salvar
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsCreating(false);
                  setNewCategoryName('');
                }}
              >
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de categorias */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => (
          <Card key={category.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {editingCategory === category.id ? (
                    <div className="flex gap-1">
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(category.id);
                          if (e.key === 'Escape') {
                            setEditingCategory(null);
                            setEditingName('');
                          }
                        }}
                        className="text-sm"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <CardTitle className="text-base flex items-center gap-2">
                      <Folder className="w-4 h-4" />
                      {category.name}
                    </CardTitle>
                  )}
                </div>
                
                <div className="flex items-center gap-1">
                  {editingCategory === category.id ? (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSaveEdit(category.id)}
                      >
                        <Save className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingCategory(null);
                          setEditingName('');
                        }}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditCategory(category)}
                      >
                        <Edit3 className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteCategory(category)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {category.count || 0} documento{(category.count || 0) !== 1 ? 's' : ''}
                </span>
                <Badge variant={(category.count || 0) > 0 ? 'default' : 'secondary'}>
                  {(category.count || 0) > 0 ? 'Ativa' : 'Vazia'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-12">
          <Folder className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhuma categoria encontrada</h3>
          <p className="text-muted-foreground mb-4">
            Crie sua primeira categoria para organizar seus documentos
          </p>
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Criar Primeira Categoria
          </Button>
        </div>
      )}

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={categoryToDelete !== null} onOpenChange={() => setCategoryToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir categoria</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a categoria "{categoryToDelete?.name}"? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};