import React, { useState } from 'react';
import { Logo } from './Logo';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';


import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{email?: string; password?: string; name?: string}>({});
  const [generalError, setGeneralError] = useState<string>('');
  const { login, loginWithGoogle, signup } = useAuth();

  const validateForm = () => {
    const newErrors: {email?: string; password?: string; name?: string} = {};

    // Validar email
    if (!email) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Email inválido';
    }

    // Validar senha
    if (!password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (password.length < 6) {
      newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
    }

    // Validar nome (apenas para cadastro)
    if (!isLogin && !name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Limpar erros anteriores
    setErrors({});
    setGeneralError('');
    
    // Validar formulário
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        console.log('📝 Iniciando login...');
        await login(email, password);
        console.log('✅ Login bem-sucedido!');
        toast.success('Login realizado com sucesso! Bem-vindo de volta! 🎉');
      } else {
        console.log('📝 Iniciando cadastro...');
        await signup(email, password, name);
        console.log('✅ Cadastro bem-sucedido!');
        toast.success('Conta criada com sucesso! 🎉');
      }
    } catch (error: any) {
      console.error('❌ Erro no formulário:', error);
      console.log('🔔 Exibindo toast de erro:', error.message);
      
      // Definir erro geral para exibição visual
      setGeneralError(error.message || 'Erro ao processar requisição');
      
      // A mensagem de erro já vem personalizada do AuthContext      
      toast.error(error.message || 'Erro ao processar requisição');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      // User will be redirected to Google, then back to the app
    } catch (error: any) {
      if (error.message?.includes('provider')) {
        toast.error('Login com Google não está configurado. Configure no Dashboard do Supabase.');
      } else {
        toast.error(error.message || 'Erro ao fazer login com Google');
      }
    }
  };

  const toggleMode = () => {
    // Limpar erros e campos ao trocar entre login e cadastro
    setErrors({});
    setGeneralError('');
    setEmail('');
    setPassword('');
    setName('');
    setIsLogin(!isLogin);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center">
            <Logo size="lg" />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{isLogin ? 'Entrar' : 'Criar Conta'}</CardTitle>
              <CardDescription>
                {isLogin
                  ? 'Entre com suas credenciais para acessar seus documentos'
                  : 'Crie sua conta para começar a organizar seus documentos'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mb-6">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleGoogleLogin}
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Continuar com Google
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <Separator />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                      Ou continue com e-mail
                    </span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Alerta de erro geral */}
                {generalError && (
                  <div className="p-3 rounded-md bg-red-50 border border-red-200">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-red-800 font-medium">
                          {generalError}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Seu nome completo"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors({...errors, name: undefined});
                      }}
                      className={errors.name ? 'border-red-500 focus:border-red-500' : ''}
                      required={!isLogin}
                    />
                    {errors.name && (
                      <p className="text-sm text-red-500 mt-1">{errors.name}</p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors({...errors, email: undefined});
                      if (generalError) setGeneralError('');
                    }}
                    className={errors.email ? 'border-red-500 focus:border-red-500' : ''}
                    required
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500 mt-1">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors({...errors, password: undefined});
                      if (generalError) setGeneralError('');
                    }}
                    className={errors.password ? 'border-red-500 focus:border-red-500' : ''}
                    required
                  />
                  {errors.password && (
                    <p className="text-sm text-red-500 mt-1">{errors.password}</p>
                  )}
                  {!isLogin && (
                    <p className="text-xs text-muted-foreground">
                      Mínimo de 6 caracteres
                    </p>
                  )}
                </div>

                {isLogin && (
                  <div className="text-right">
                    <button
                      type="button"
                      className="text-sm text-primary hover:underline"
                    >
                      Esqueci minha senha
                    </button>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading || Object.keys(errors).length > 0}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Processando...
                    </>
                  ) : (
                    isLogin ? 'Entrar' : 'Criar conta'
                  )}
                </Button>

                <div className="text-center text-sm">
                  {isLogin ? (
                    <>
                      Não tem uma conta?{' '}
                      <button
                        type="button"
                        onClick={toggleMode}
                        className="text-primary hover:underline"
                      >
                        Criar conta
                      </button>
                    </>
                  ) : (
                    <>
                      Já tem uma conta?{' '}
                      <button
                        type="button"
                        onClick={toggleMode}
                        className="text-primary hover:underline"
                      >
                        Entrar
                      </button>
                    </>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Organize seus documentos com um clique.
          </p>
        </div>
      </div>

      {/* Right Side - Illustration */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-green-50 to-emerald-100 items-center justify-center p-12">
        <div className="max-w-md text-center">
          <div className="rounded-2xl shadow-2xl mb-8 w-full h-80 bg-white flex items-center justify-center overflow-hidden relative">
            <img 
              src="/ImagemDocumentos.png" 
              alt="Documentos organizados" 
              className="w-full h-full object-cover rounded-2xl"
            />
          </div>
          <h2 className="text-2xl font-semibold text-slate-800 mb-4">
            Seus documentos seguros e organizados
          </h2>
          <p className="text-slate-600 leading-relaxed">
            Gerencie notas fiscais, contratos, receitas médicas e comprovantes em um só lugar
          </p>
        </div>
      </div>
    </div>
  );
};
