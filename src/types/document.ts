// Interface para documentos vindos do Supabase
export interface SupabaseDocument {
  id: string;
  name: string;
  category: string;
  file_type: string;
  file_name: string;
  file_url: string;
  file_size?: number;
  created_at: string;
  updated_at?: string;
  tags?: string[];
  user_id: string;
}

// Interface para documentos usados no App.tsx
export interface AppDocument {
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

// Função para converter de Supabase para App format
export const convertSupabaseToAppDocument = (doc: SupabaseDocument): AppDocument => ({
  id: doc.id,
  name: doc.name,
  category: doc.category,
  fileType: doc.file_type,
  fileName: doc.file_name,
  fileUrl: doc.file_url,
  createdAt: doc.created_at,
  updatedAt: doc.updated_at || doc.created_at,
  tags: doc.tags
});