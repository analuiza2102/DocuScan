# DocuScan Web App

Uma aplicação web moderna para gerenciamento colaborativo de documentos e grupos.

## 🚀 Tecnologias

- **Frontend**: React 18 + TypeScript + Vite
- **UI Components**: Radix UI + Tailwind CSS + shadcn/ui
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Roteamento**: React Router
- **Notificações**: Sonner (Toast)
- **Ícones**: Lucide React

## 📋 Funcionalidades

### 🔐 Autenticação
- Login/Cadastro seguro via Supabase Auth
- Gerenciamento de sessão automático
- Perfis de usuário

### 👥 Grupos Colaborativos
- Criar e gerenciar grupos
- Convites por código
- Controle de permissões (Owner, Moderator, Member)
- Grupos públicos e privados

### 📁 Gerenciamento de Arquivos
- Upload de documentos
- Organização em pastas
- Visualização de documentos
- Download de arquivos
- Sistema de breadcrumb para navegação

### 🎨 Interface Moderna
- Design responsivo
- Tema escuro/claro
- Componentes acessíveis
- Drag & drop para uploads

## 🛠️ Configuração do Ambiente

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Conta no Supabase

### 1. Clone o repositório
\`\`\`bash
git clone <repository-url>
cd "DocuScan Web"
\`\`\`

### 2. Instale as dependências
\`\`\`bash
npm install
\`\`\`

### 3. Configure as variáveis de ambiente
Crie um arquivo \`.env.local\`:
\`\`\`env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
\`\`\`

### 4. Configure o banco de dados
Execute o script SQL no Supabase Dashboard para criar as tabelas necessárias:
- \`groups\`
- \`group_members\`
- \`group_folders\`
- \`group_documents\`
- \`profiles\`

### 5. Execute a aplicação
\`\`\`bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview da build
npm run preview
\`\`\`

## 📁 Estrutura do Projeto

\`\`\`
src/
├── components/          # Componentes React
│   ├── ui/             # Componentes de UI (shadcn)
│   ├── Dashboard.tsx   # Dashboard principal
│   ├── GroupDetailPage.tsx # Detalhes do grupo
│   ├── SharedGroupsPage.tsx # Lista de grupos
│   └── ...
├── contexts/           # Contextos React
│   ├── AuthContext.tsx # Autenticação
│   └── ThemeContext.tsx # Tema
├── lib/               # Utilitários
│   └── supabase.ts    # Cliente Supabase
├── types/             # Tipos TypeScript
└── styles/            # Estilos globais
\`\`\`

## 🔧 Scripts Disponíveis

- \`npm run dev\` - Inicia servidor de desenvolvimento
- \`npm run build\` - Gera build de produção
- \`npm run preview\` - Preview da build
- \`npm run lint\` - Executa linting (se configurado)

## 🛡️ Segurança

- Row Level Security (RLS) ativo no Supabase
- Políticas de acesso baseadas em membros do grupo
- Autenticação JWT segura
- Validação de permissões no frontend e backend

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (\`git checkout -b feature/AmazingFeature\`)
3. Commit suas mudanças (\`git commit -m 'Add some AmazingFeature'\`)
4. Push para a branch (\`git push origin feature/AmazingFeature\`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🐛 Problemas Conhecidos

- Algumas funcionalidades podem precisar de edge functions no Supabase
- Sistema de categorias em desenvolvimento
- Upload de arquivos grandes pode ser lento

## 📞 Suporte

Para suporte ou dúvidas, abra uma issue no GitHub ou entre em contato.
