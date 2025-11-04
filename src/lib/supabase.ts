import { createClient } from '@supabase/supabase-js';

// Verificar variáveis de ambiente na inicialização
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente do Supabase não configuradas');
  console.error('VITE_SUPABASE_URL:', supabaseUrl ? '✅ Configurada' : '❌ Não configurada');
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseKey ? '✅ Configurada' : '❌ Não configurada');
}

// Cliente Supabase único e centralizado
const supabaseClient = supabaseUrl && supabaseKey 
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
      },
    })
  : null;

if (supabaseClient) {
  console.log('✅ Cliente Supabase inicializado com sucesso');
} else {
  console.error('❌ Falha ao inicializar cliente Supabase');
}

export const getSupabaseClient = () => {
  return supabaseClient;
};

// Verificar se Supabase está disponível
export const isSupabaseAvailable = (): boolean => {
  return getSupabaseClient() !== null;
};

// Função para testar conectividade
export const testSupabaseConnection = async (): Promise<boolean> => {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const { error } = await client.from('categories').select('*').limit(1);
    return !error;
  } catch (error) {
    console.warn('⚠️ Teste de conexão Supabase falhou:', error);
    return false;
  }
};