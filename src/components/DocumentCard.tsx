import React from 'react';
import { FileText, Image, File, MoreVertical, Eye, Edit2, Trash2 } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Badge } from './ui/badge';
import { motion } from 'motion/react';

interface DocumentCardProps {
  document: {
    id: string;
    name: string;
    category: string;
    fileType: string;
    createdAt: string;
    tags?: string[];
  };
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  onView,
  onEdit,
  onDelete,
}) => {
  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return FileText;
    if (fileType.includes('image')) return Image;
    return File;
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

  const Icon = getFileIcon(document.fileType);
  const formattedDate = new Date(document.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3 flex-1">
              <div className="bg-accent p-3 rounded-lg">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm truncate mb-1">{document.name}</h3>
                <p className="text-xs text-muted-foreground">{formattedDate}</p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onView}>
                  <Eye className="w-4 h-4 mr-2" />
                  Visualizar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onEdit}>
                  <Edit2 className="w-4 h-4 mr-2" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onDelete} className="text-destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Excluir
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" className={getCategoryColor(document.category)}>
              {document.category}
            </Badge>
            {document.tags?.map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
