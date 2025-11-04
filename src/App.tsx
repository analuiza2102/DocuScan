import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { DocumentsPage } from './components/DocumentsPage';
import { CategoriesPage } from './components/CategoriesPage';
import { ProfilePage } from './components/ProfilePage';
import { SettingsPage } from './components/SettingsPage';

import { NewDocumentModal } from './components/NewDocumentModal';
import { EditDocumentModal } from './components/EditDocumentModal';
import { DocumentViewer } from './components/DocumentViewer';
import { Toaster } from './components/ui/sonner';
import { AnimatePresence } from 'motion/react';
import { AppDocument } from './types/document';

// Componente para proteger rotas autenticadas
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return <>{children}</>;
};

// Layout principal da aplicação
const AppLayout: React.FC = () => {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewDocumentModal, setShowNewDocumentModal] = useState(false);
  const [showEditDocumentModal, setShowEditDocumentModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<AppDocument | null>(null);
  const [documentToEdit, setDocumentToEdit] = useState<AppDocument | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleViewDocument = (document: AppDocument) => {
    setSelectedDocument(document);
  };

  const handleEditDocument = (document: AppDocument) => {
    setDocumentToEdit(document);
    setShowEditDocumentModal(true);
    setSelectedDocument(null);
  };

  const handleDeleteDocument = () => {
    setSelectedDocument(null);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleDocumentSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Mapear rotas para views da sidebar
  const getActiveView = () => {
    if (location.pathname === '/') return 'dashboard';
    if (location.pathname === '/documents') return 'documents';
    if (location.pathname === '/categories') return 'categories';
    if (location.pathname === '/profile') return 'profile';
    if (location.pathname === '/settings') return 'settings';
    return 'dashboard';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar - Fixed Left - Hidden on mobile */}
      <div className="hidden lg:block">
        <Sidebar activeView={getActiveView()} />
      </div>
      
      {/* Main Content Area */}
      <div className="lg:ml-64 flex flex-col min-h-screen">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNewDocument={() => setShowNewDocumentModal(true)}
          activeView={getActiveView()}
        />

        <main className="flex-1 p-4 lg:p-8 bg-background overflow-auto">
          <Routes>
            <Route path="/" element={<Dashboard key={refreshTrigger} />} />
            <Route 
              path="/documents" 
              element={
                <DocumentsPage
                  key={refreshTrigger}
                  searchQuery={searchQuery}
                  onViewDocument={handleViewDocument}
                  onEditDocument={handleEditDocument}
                  onNewDocument={() => setShowNewDocumentModal(true)}
                />
              } 
            />
            <Route path="/categories" element={<CategoriesPage key={refreshTrigger} />} />

            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <NewDocumentModal
        open={showNewDocumentModal}
        onClose={() => setShowNewDocumentModal(false)}
        onSuccess={handleDocumentSuccess}
      />

      <EditDocumentModal
        open={showEditDocumentModal}
        document={documentToEdit}
        onClose={() => {
          setShowEditDocumentModal(false);
          setDocumentToEdit(null);
        }}
        onSuccess={handleDocumentSuccess}
      />

      <AnimatePresence>
        {selectedDocument && (
          <DocumentViewer
            document={selectedDocument}
            onClose={() => setSelectedDocument(null)}
            onEdit={() => handleEditDocument(selectedDocument)}
            onDelete={handleDeleteDocument}
          />
        )}
      </AnimatePresence>

      <Toaster />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
