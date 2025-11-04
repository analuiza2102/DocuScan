import React, { useEffect, useState } from 'react';
import { FileText, Tag, Upload, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useAuth } from '../contexts/AuthContext';
import { getSupabaseClient } from '../lib/supabase';
import { toast } from 'sonner';

interface DashboardStats {
  totalDocuments: number;
  totalCategories: number;
  recentUploads: number;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalDocuments: 0,
    totalCategories: 0,
    recentUploads: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardStats();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadDashboardStats = async () => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase || !user) {
        console.error('❌ Supabase não configurado ou usuário não logado');
        setLoading(false);
        return;
      }

      console.log('📊 Carregando estatísticas do dashboard...');

      // Buscar total de documentos
      const { count: totalDocuments, error: docsError } = await supabase
        .from('documents')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      if (docsError) {
        console.error('❌ Erro ao contar documentos:', docsError);
      }

      // Buscar total de categorias
      const { count: totalCategories, error: catsError } = await supabase
        .from('categories')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      if (catsError) {
        console.error('❌ Erro ao contar categorias:', catsError);
      }

      // Buscar uploads dos últimos 7 dias
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { count: recentUploads, error: recentError } = await supabase
        .from('documents')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', sevenDaysAgo.toISOString());

      if (recentError) {
        console.error('❌ Erro ao contar uploads recentes:', recentError);
      }

      const newStats = {
        totalDocuments: totalDocuments || 0,
        totalCategories: totalCategories || 0,
        recentUploads: recentUploads || 0,
      };

      console.log('✅ Estatísticas carregadas:', newStats);
      setStats(newStats);

    } catch (error) {
      console.error('❌ Erro ao carregar estatísticas:', error);
      toast.error('Erro ao carregar estatísticas do dashboard');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total de Documentos',
      value: stats.totalDocuments,
      icon: FileText,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-950',
    },
    {
      title: 'Categorias Criadas',
      value: stats.totalCategories,
      icon: Tag,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-950',
    },
    {
      title: 'Últimos 7 dias',
      value: stats.recentUploads,
      icon: Upload,
      color: 'text-green-500',
      bgColor: 'bg-green-50 dark:bg-green-950',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1>Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Visão geral dos seus documentos
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">{stat.title}</CardTitle>
                <div className={`${stat.bgColor} p-2 rounded-lg`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl">
                  {loading ? (
                    <div className="h-8 w-12 bg-muted animate-pulse rounded"></div>
                  ) : (
                    stat.value
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bem-vindo ao DocuScan</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            Organize todos os seus documentos pessoais e profissionais em um só lugar.
            Categorize, pesquise e acesse seus arquivos de forma rápida e segura.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm mb-1">Upload de Documentos</h3>
                  <p className="text-xs text-muted-foreground">
                    Faça upload de PDFs, imagens e outros documentos importantes
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-border rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <Tag className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm mb-1">Categorização Inteligente</h3>
                  <p className="text-xs text-muted-foreground">
                    Organize por categorias e tags personalizadas
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-border rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm mb-1">Busca Rápida</h3>
                  <p className="text-xs text-muted-foreground">
                    Encontre qualquer documento em segundos
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-border rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm mb-1">Backup Seguro</h3>
                  <p className="text-xs text-muted-foreground">
                    Seus documentos protegidos na nuvem
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
