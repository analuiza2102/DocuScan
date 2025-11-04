import React from 'react';
import { X, Download, Edit2, Trash2, Calendar, Tag, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { motion } from 'motion/react';

interface Document {
  id: string;
  name: string;
  category: string;
  fileType: string;
  fileName: string;
  fileUrl: string;
  createdAt: string;
  updatedAt: string;
  tags?: string[];
}

interface DocumentViewerProps {
  document: Document | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  document,
  onClose,
  onEdit,
  onDelete,
}) => {
  if (!document) return null;

  const handleDownload = () => {
    window.open(document.fileUrl, '_blank');
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Contas: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      Saúde: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      Trabalho: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      Pessoal: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      Outros: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    };
    return colors[category] || colors.Outros;
  };

  const formattedDate = new Date(document.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-[9998] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-background rounded-lg shadow-2xl w-full max-w-[95vw] sm:max-w-6xl h-[90vh] flex overflow-hidden z-[9999]"
      >
        {/* Left side - Preview */}
        <div className="flex-1 bg-muted p-4 sm:p-8 flex items-center justify-center overflow-auto">
          {document.fileType.includes('pdf') ? (
            <iframe
              src={document.fileUrl}
              className="w-full h-full rounded-lg border border-border bg-white"
              title={document.name}
            />
          ) : document.fileType.includes('image') ? (
            <img
              src={document.fileUrl}
              alt={document.name}
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          ) : (
            <div className="text-center">
              <FileText className="w-24 h-24 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                Visualização não disponível para este tipo de arquivo
              </p>
              <Button onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                Baixar Arquivo
              </Button>
            </div>
          )}
        </div>

        {/* Right side - Info */}
        <div className="w-96 bg-card border-l border-border flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-border flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-lg mb-2">{document.name}</h2>
              <Badge className={getCategoryColor(document.category)}>
                {document.category}
              </Badge>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Info */}
          <div className="flex-1 overflow-auto p-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Calendar className="w-4 h-4" />
                <span>Data de Upload</span>
              </div>
              <p className="text-sm">{formattedDate}</p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <FileText className="w-4 h-4" />
                <span>Nome do Arquivo</span>
              </div>
              <p className="text-sm break-all">{document.fileName}</p>
            </div>

            {document.tags && document.tags.length > 0 && (
              <div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Tag className="w-4 h-4" />
                  <span>Tags</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {document.tags.map((tag, index) => (
                    <Badge key={index} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Última atualização:{' '}
                {new Date(document.updatedAt).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="p-6 border-t border-border space-y-3">
            <Button className="w-full" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-2" />
              Baixar
            </Button>
            <Button variant="outline" className="w-full" onClick={onEdit}>
              <Edit2 className="w-4 h-4 mr-2" />
              Editar
            </Button>
            <Button variant="destructive" className="w-full" onClick={onDelete}>
              <Trash2 className="w-4 h-4 mr-2" />
              Excluir
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
