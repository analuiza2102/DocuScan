import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, FileText, Loader2, Plus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Switch } from './ui/switch';
import { useAuth } from '../contexts/AuthContext';
import { getSupabaseClient } from '../lib/supabase';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { Progress } from './ui/progress';

interface NewDocumentModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const NewDocumentModal: React.FC<NewDocumentModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const { accessToken, user } = useAuth();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [backupEnabled, setBackupEnabled] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Default categories
  const defaultCategories = ['Contas', 'Saúde', 'Trabalho', 'Pessoal', 'Outros'];

  useEffect(() => {
    if (user) {
      fetchCategories();
    }
  }, [user]);

  // Recarregar categorias quando o modal abrir
  useEffect(() => {
    if (open && user) {
      fetchCategories();
    }
  }, [open, user]);

  const fetchCategories = async () => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase || !user) {
        console.log('📦 Usando categorias padrão (Supabase não disponível)');
        setCategories(defaultCategories);
        return;
      }

      console.log('🔍 Carregando categorias do Supabase...');
      
      const { data, error } = await supabase
        .from('categories')
        .select('name')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Erro ao carregar categorias:', error);
        setCategories(defaultCategories);
        return;
      }

      const userCategories = data?.map(cat => cat.name) || [];
      const allCategories = [...defaultCategories, ...userCategories];
      // Remover duplicatas
      const uniqueCategories = [...new Set(allCategories)];
      
      console.log('✅ Categorias carregadas:', uniqueCategories);
      setCategories(uniqueCategories);

    } catch (error) {
      console.error('Error loading categories:', error);
      setCategories(defaultCategories);
    }
  };

  const createNewCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error('Digite um nome para a categoria');
      return;
    }

    const categoryName = newCategoryName.trim();
    if (categories.includes(categoryName)) {
      toast.error('Esta categoria já existe');
      return;
    }

    try {
      const supabase = getSupabaseClient();
      if (!supabase || !user) {
        console.error('❌ Supabase não disponível para criar categoria');
        toast.error('Erro de configuração');
        return;
      }

      console.log('💾 Salvando nova categoria no banco:', categoryName);

      // Salvar categoria no Supabase
      const { data, error } = await supabase
        .from('categories')
        .insert([
          {
            name: categoryName,
            user_id: user.id
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('❌ Erro ao salvar categoria:', error);
        toast.error('Erro ao criar categoria: ' + error.message);
        return;
      }

      console.log('✅ Categoria salva no banco:', data);

      // Atualizar estado local
      setCategories(prev => [...prev, categoryName]);
      setCategory(categoryName);
      setNewCategoryName('');
      setShowNewCategoryInput(false);
      toast.success('Categoria criada com sucesso!');

    } catch (error) {
      console.error('❌ Error creating category:', error);
      toast.error('Erro ao criar categoria');
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      if (!name) {
        setName(e.dataTransfer.files[0].name.split('.')[0]);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      if (!name) {
        setName(e.target.files[0].name.split('.')[0]);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file || !name || !category) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    if (!user || !accessToken) {
      toast.error('Você precisa estar logado para salvar documentos');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        toast.error('Erro de configuração do Supabase');
        return;
      }

      console.log('📄 Iniciando upload de documento:', {
        name,
        category,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        userId: user.id
      });

      // Simular progresso inicial
      setUploadProgress(10);

      // 1. Upload do arquivo para Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      setUploadProgress(30);

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, file);

      if (uploadError) {
        console.error('Erro no upload:', uploadError);
        toast.error('Erro ao fazer upload do arquivo: ' + uploadError.message);
        return;
      }

      setUploadProgress(60);

      // 2. Obter URL pública do arquivo
      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName);

      setUploadProgress(80);

      // 3. Salvar registro do documento na base de dados
      const { data: documentData, error: insertError } = await supabase
        .from('documents')
        .insert([
          {
            name: name.trim(),
            category,
            tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
            file_name: file.name,
            file_type: file.type,
            file_size: file.size,
            file_url: publicUrl,
            user_id: user.id
          }
        ])
        .select()
        .single();

      if (insertError) {
        console.error('Erro ao salvar documento:', insertError);
        // Tentar remover o arquivo se a inserção falhou
        await supabase.storage.from('documents').remove([fileName]);
        toast.error('Erro ao salvar documento: ' + insertError.message);
        return;
      }

      setUploadProgress(100);
      
      console.log('✅ Documento salvo com sucesso:', documentData);
      toast.success('Documento salvo com sucesso!');
      onSuccess();
      handleClose();
      
    } catch (error: any) {
      console.error('Error saving document:', error);
      toast.error('Erro ao salvar documento: ' + (error.message || 'Erro desconhecido'));
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setName('');
    setCategory('');
    setTags('');
    setFile(null);
    setBackupEnabled(true);
    setUploadProgress(0);
    setNewCategoryName('');
    setShowNewCategoryInput(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-[95vw] sm:max-w-[600px] max-h-[90vh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle>Novo Documento</DialogTitle>
          <DialogDescription>
            Adicione um novo documento à sua biblioteca
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome do Documento *</Label>
            <Input
              id="name"
              placeholder="Ex: Nota Fiscal - Compra Notebook"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Categoria *</Label>
            <div className="space-y-2">
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {showNewCategoryInput ? (
                <div className="flex gap-2">
                  <Input
                    placeholder="Nome da nova categoria"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        createNewCategory();
                      }
                      if (e.key === 'Escape') {
                        setShowNewCategoryInput(false);
                        setNewCategoryName('');
                      }
                    }}
                    className="flex-1"
                    autoFocus
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={createNewCategory}
                    disabled={!newCategoryName.trim()}
                  >
                    ✓
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowNewCategoryInput(false);
                      setNewCategoryName('');
                    }}
                  >
                    ✕
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowNewCategoryInput(true)}
                  className="w-full justify-start"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Criar nova categoria
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags (separadas por vírgula)</Label>
            <Input
              id="tags"
              placeholder="Ex: urgente, 2024, importante"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Arquivo *</Label>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {file ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center justify-center gap-3"
                >
                  <FileText className="w-8 h-8 text-primary" />
                  <div className="text-left">
                    <p className="text-sm">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setFile(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </motion.div>
              ) : (
                <>
                  <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm mb-2">
                    Arraste e solte seu arquivo aqui
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    ou clique para selecionar
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Selecionar Arquivo
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-accent rounded-lg">
            <div className="flex items-center gap-3">
              <Switch
                checked={backupEnabled}
                onCheckedChange={setBackupEnabled}
                id="backup"
              />
              <Label htmlFor="backup" className="cursor-pointer">
                Salvar no backup seguro (nuvem)
              </Label>
            </div>
          </div>

          <AnimatePresence>
            {uploading && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <Progress value={uploadProgress} className="h-2" />
                <p className="text-xs text-center text-muted-foreground mt-2">
                  Enviando... {uploadProgress}%
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={handleClose} disabled={uploading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={uploading || !file || !name || !category}>
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar Documento'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
