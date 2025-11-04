import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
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
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

interface Document {
  id: string;
  name: string;
  category: string;
  tags?: string[];
}

interface EditDocumentModalProps {
  open: boolean;
  document: Document | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const EditDocumentModal: React.FC<EditDocumentModalProps> = ({
  open,
  document,
  onClose,
  onSuccess,
}) => {
  const { accessToken } = useAuth();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (document) {
      setName(document.name);
      setCategory(document.category);
      setTags(document.tags?.join(', ') || '');
    }
  }, [document]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!document || !name || !category) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setUpdating(true);

    try {
      // TODO: Implementar atualização de documento usando Supabase diretamente
      // Por enquanto, apenas simular sucesso
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Documento atualizado com sucesso!');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error updating document:', error);
      toast.error('Erro ao atualizar documento');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-[95vw] sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Documento</DialogTitle>
          <DialogDescription>
            Atualize as informações do seu documento
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Nome do Documento *</Label>
            <Input
              id="edit-name"
              placeholder="Ex: Nota Fiscal - Compra Notebook"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-category">Categoria *</Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Contas">Contas</SelectItem>
                <SelectItem value="Saúde">Saúde</SelectItem>
                <SelectItem value="Trabalho">Trabalho</SelectItem>
                <SelectItem value="Pessoal">Pessoal</SelectItem>
                <SelectItem value="Outros">Outros</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-tags">Tags (separadas por vírgula)</Label>
            <Input
              id="edit-tags"
              placeholder="Ex: urgente, 2024, importante"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={updating}>
              Cancelar
            </Button>
            <Button type="submit" disabled={updating || !name || !category}>
              {updating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar Alterações'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
