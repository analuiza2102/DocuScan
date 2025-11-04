import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSupabaseClient } from '../lib/supabase';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSession();
    
    const supabase = getSupabaseClient();
    if (!supabase) {
      return; // Não configurar listeners se Supabase não está disponível
    }

    try {
      // Listen for auth state changes (important for OAuth redirects)
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          setAccessToken(session.access_token);
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: session.user.user_metadata.name || 
                  session.user.user_metadata.full_name || 
                  session.user.email?.split('@')[0] || 
                  'User',
          });
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setAccessToken(null);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    } catch (error) {
      console.error('Erro ao configurar listener de autenticação:', error);
    }
  }, []);

  const checkSession = async () => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        console.log('Supabase não inicializado - modo offline');
        setLoading(false);
        return;
      }

      const { data: { session }, error } = await supabase.auth.getSession();
      if (!error && session) {
        setAccessToken(session.access_token);
        setUser({
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata.name || 
                session.user.user_metadata.full_name || 
                session.user.email?.split('@')[0] || 
                'User',
        });
      }
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Serviço de cadastro não disponível no momento. Tente novamente mais tarde.');
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
            full_name: name,
          }
        }
      });

      if (error) {
        // Personalizar mensagens de erro para cadastro
        let errorMessage = 'Erro ao criar conta';
        
        switch (error.message) {
          case 'User already registered':
            errorMessage = 'Este email já está cadastrado. Tente fazer login ou use outro email.';
            break;
          case 'Password should be at least 6 characters':
            errorMessage = 'A senha deve ter pelo menos 6 caracteres.';
            break;
          case 'Invalid email':
            errorMessage = 'Email inválido. Verifique o formato do email.';
            break;
          case 'Weak password':
            errorMessage = 'Senha muito fraca. Use uma senha mais forte com pelo menos 6 caracteres.';
            break;
          case 'Email rate limit exceeded':
            errorMessage = 'Muitas tentativas de cadastro. Aguarde alguns minutos e tente novamente.';
            break;
          default:
            if (error.message.toLowerCase().includes('email')) {
              errorMessage = 'Problema com o email. Verifique se está correto e não está em uso.';
            } else if (error.message.toLowerCase().includes('password')) {
              errorMessage = 'Problema com a senha. Use pelo menos 6 caracteres.';
            } else {
              errorMessage = error.message || 'Erro ao criar conta. Tente novamente.';
            }
        }
        
        throw new Error(errorMessage);
      }

      if (data.user && !data.session) {
        throw new Error('Conta criada com sucesso! Verifique seu email para confirmar a conta antes de fazer login.');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      throw error;
    }
  };

  const login = async (email: string, password: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Serviço de autenticação não disponível no momento. Tente novamente mais tarde.');
    }

    try {
      console.log('🔐 Tentando fazer login com:', { email });
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ Erro de login:', error.message, error);
        
        // Personalizar mensagens de erro baseadas no tipo de erro do Supabase
        let errorMessage = 'Erro ao fazer login';
        
        switch (error.message) {
          case 'Invalid login credentials':
            errorMessage = 'Email ou senha incorretos. Verifique suas credenciais e tente novamente.';
            break;
          case 'Email not confirmed':
            errorMessage = 'Email não confirmado. Verifique sua caixa de entrada e confirme seu email.';
            break;
          case 'Too many requests':
            errorMessage = 'Muitas tentativas de login. Aguarde alguns minutos e tente novamente.';
            break;
          case 'User not found':
            errorMessage = 'Usuário não encontrado. Verifique o email ou crie uma nova conta.';
            break;
          case 'Wrong password':
            errorMessage = 'Senha incorreta. Verifique sua senha e tente novamente.';
            break;
          case 'Invalid email':
            errorMessage = 'Email inválido. Verifique o formato do email.';
            break;
          default:
            if (error.message.toLowerCase().includes('credentials')) {
              errorMessage = 'Email ou senha incorretos. Verifique suas credenciais.';
            } else if (error.message.toLowerCase().includes('email')) {
              errorMessage = 'Problema com o email. Verifique se está correto.';
            } else if (error.message.toLowerCase().includes('password')) {
              errorMessage = 'Problema com a senha. Verifique se está correta.';
            } else {
              errorMessage = error.message || 'Erro ao fazer login. Tente novamente.';
            }
        }
        
        console.log('🚨 Mensagem de erro personalizada:', errorMessage);
        throw new Error(errorMessage);
      }

      if (data.session) {
        setAccessToken(data.session.access_token);
        setUser({
          id: data.user.id,
          email: data.user.email!,
          name: data.user.user_metadata.name || 
                data.user.user_metadata.full_name || 
                data.user.email?.split('@')[0] || 
                'User',
        });
      }
    } catch (error: any) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Serviço de login com Google não disponível no momento. Tente novamente mais tarde.');
    }

    try {
      // IMPORTANT: You must complete Google OAuth setup in Supabase Dashboard
      // Follow instructions at: https://supabase.com/docs/guides/auth/social-login/auth-google
      // Without proper configuration, you will get a "provider is not enabled" error
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) throw error;
    } catch (error: any) {
      console.error('Google login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      // Se não há Supabase, apenas limpar o estado local
      setUser(null);
      setAccessToken(null);
      return;
    }

    try {
      await supabase.auth.signOut();
      setUser(null);
      setAccessToken(null);
    } catch (error) {
      console.error('Logout error:', error);
      // Mesmo com erro, limpar o estado local
      setUser(null);
      setAccessToken(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, login, loginWithGoogle, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
