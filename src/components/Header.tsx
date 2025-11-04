import React from 'react';
import { Search, Plus, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Avatar, AvatarFallback } from './ui/avatar';
import { useAuth } from '../contexts/AuthContext';
import { MobileSidebar } from './MobileSidebar';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onNewDocument: () => void;
  activeView: string;
}

export const Header: React.FC<HeaderProps> = ({ 
  searchQuery, 
  onSearchChange, 
  onNewDocument,
  activeView
}) => {
  const { user, logout } = useAuth();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-50 h-16 bg-card/95 backdrop-blur-md border-b border-border flex items-center justify-between px-4 lg:px-6 flex-shrink-0 shadow-sm">
      <div className="flex items-center gap-4 flex-1">
        <MobileSidebar activeView={activeView} />
        
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        <Button onClick={onNewDocument} size="sm" className="lg:size-default">
          <Plus className="w-4 h-4 lg:mr-2" />
          <span className="hidden lg:inline">Novo Documento</span>
        </Button>

        <div className="hidden md:flex items-center gap-3">
          <Avatar>
            <AvatarFallback className="bg-primary text-white">
              {user ? getInitials(user.name) : 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="text-sm hidden lg:block">
            <div className="text-foreground">{user?.name}</div>
            <div className="text-muted-foreground text-xs">{user?.email}</div>
          </div>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={logout}
          title="Sair"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </header>
  );
};
