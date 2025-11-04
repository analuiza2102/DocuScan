import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Tag, User, Settings, Moon, Sun } from 'lucide-react';
import { Logo } from './Logo';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './ui/button';

interface SidebarProps {
  activeView: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView }) => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'documents', path: '/documents', icon: FileText, label: 'Documentos' },
    { id: 'categories', path: '/categories', icon: Tag, label: 'Categorias' },
    { id: 'profile', path: '/profile', icon: User, label: 'Perfil' },
    { id: 'settings', path: '/settings', icon: Settings, label: 'Configurações' },
  ];

  return (
    <aside className="fixed left-0 top-0 w-64 h-screen bg-card border-r border-border flex flex-col overflow-hidden z-40">
      <div className="p-6 border-b border-border flex-shrink-0">
        <Logo size="md" />
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary text-white'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border flex-shrink-0">
        <Button
          variant="outline"
          className="w-full"
          onClick={toggleTheme}
        >
          {theme === 'light' ? (
            <>
              <Moon className="w-4 h-4 mr-2" />
              Tema Escuro
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 mr-2" />
              Tema Claro
            </>
          )}
        </Button>
      </div>
    </aside>
  );
};
