import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { ChildrenManagement } from './components/ChildrenManagement';
import { ExpenseManagement } from './components/ExpenseManagement';
import { CalendarView } from './components/CalendarView';
import ThemeSettings, { ThemeConfig } from './components/ThemeSettings';
import { useLocalStorage } from './hooks/useLocalStorage';
import { User, Child, Expense, Event } from './types';

type Page = 'dashboard' | 'children' | 'expenses' | 'calendar';

const defaultTheme: ThemeConfig = {
  primaryColor: 'teal',
  colorName: 'Verde Pastoral',
  backgroundImage: '',
  backgroundName: 'Sem imagem',
  backgroundOverlay: 85,
};

// Função para gerar classes CSS baseadas na cor do tema
const getThemeClasses = (color: string) => {
  const themes: Record<string, { bg: string; bgGradient: string; text: string; border: string; hover: string; light: string }> = {
    teal: {
      bg: 'bg-teal-600',
      bgGradient: 'from-teal-50 via-emerald-50 to-cyan-50',
      text: 'text-teal-600',
      border: 'border-teal-600',
      hover: 'hover:bg-teal-700',
      light: 'bg-teal-100',
    },
    blue: {
      bg: 'bg-blue-600',
      bgGradient: 'from-blue-50 via-indigo-50 to-sky-50',
      text: 'text-blue-600',
      border: 'border-blue-600',
      hover: 'hover:bg-blue-700',
      light: 'bg-blue-100',
    },
    green: {
      bg: 'bg-green-600',
      bgGradient: 'from-green-50 via-emerald-50 to-lime-50',
      text: 'text-green-600',
      border: 'border-green-600',
      hover: 'hover:bg-green-700',
      light: 'bg-green-100',
    },
    purple: {
      bg: 'bg-purple-600',
      bgGradient: 'from-purple-50 via-violet-50 to-fuchsia-50',
      text: 'text-purple-600',
      border: 'border-purple-600',
      hover: 'hover:bg-purple-700',
      light: 'bg-purple-100',
    },
    pink: {
      bg: 'bg-pink-600',
      bgGradient: 'from-pink-50 via-rose-50 to-red-50',
      text: 'text-pink-600',
      border: 'border-pink-600',
      hover: 'hover:bg-pink-700',
      light: 'bg-pink-100',
    },
    orange: {
      bg: 'bg-orange-600',
      bgGradient: 'from-orange-50 via-amber-50 to-yellow-50',
      text: 'text-orange-600',
      border: 'border-orange-600',
      hover: 'hover:bg-orange-700',
      light: 'bg-orange-100',
    },
    navy: {
      bg: 'bg-blue-800',
      bgGradient: 'from-blue-100 via-indigo-100 to-slate-100',
      text: 'text-blue-800',
      border: 'border-blue-800',
      hover: 'hover:bg-blue-900',
      light: 'bg-blue-100',
    },
    brown: {
      bg: 'bg-amber-700',
      bgGradient: 'from-amber-50 via-orange-50 to-yellow-50',
      text: 'text-amber-700',
      border: 'border-amber-700',
      hover: 'hover:bg-amber-800',
      light: 'bg-amber-100',
    },
  };
  return themes[color] || themes.teal;
};

export function App() {
  const [fontSize, setFontSize] = useState(16);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('pastoral_user', null);
  const [theme, setTheme] = useLocalStorage<ThemeConfig>('pastoral_theme', defaultTheme);
  const [showThemeSettings, setShowThemeSettings] = useState(false);

  const themeClasses = getThemeClasses(theme.primaryColor);
  
  const [users, setUsers] = useLocalStorage<User[]>('pastoral_users', []);

  const [children, setChildren] = useLocalStorage<Child[]>('pastoral_children', [
    {
      id: '1',
      name: 'Maria Silva Santos',
      birthDate: '2021-03-15',
      guardianName: 'Ana Paula Santos',
      phone: '(11) 98765-4321',
      address: 'Rua das Flores, 123 - Centro',
      community: 'São José',
      healthNotes: 'Alergia a lactose',
      createdAt: '2024-01-10T10:00:00.000Z'
    },
    {
      id: '2',
      name: 'João Pedro Oliveira',
      birthDate: '2020-07-22',
      guardianName: 'Carlos Oliveira',
      phone: '(11) 91234-5678',
      address: 'Av. Principal, 456 - Vila Nova',
      community: 'São José',
      createdAt: '2024-01-15T14:30:00.000Z'
    },
    {
      id: '3',
      name: 'Laura Beatriz Costa',
      birthDate: '2022-11-08',
      guardianName: 'Fernanda Costa',
      phone: '(11) 99876-5432',
      address: 'Rua da Paz, 789 - Jardim Esperança',
      community: 'São José',
      createdAt: '2024-02-01T09:15:00.000Z'
    },
    {
      id: '4',
      name: 'Miguel Henrique Almeida',
      birthDate: '2019-05-30',
      guardianName: 'Roberto Almeida',
      phone: '(11) 94567-8901',
      address: 'Travessa das Oliveiras, 321',
      community: 'São José',
      healthNotes: 'Usa óculos',
      createdAt: '2024-02-10T11:45:00.000Z'
    },
    {
      id: '5',
      name: 'Sophia Rodrigues Lima',
      birthDate: '2023-02-14',
      guardianName: 'Mariana Lima',
      phone: '(11) 93456-7890',
      address: 'Rua do Sol, 555 - Centro',
      community: 'São José',
      createdAt: '2024-02-20T16:00:00.000Z'
    }
  ]);

  const [expenses, setExpenses] = useLocalStorage<Expense[]>('pastoral_expenses', [
    {
      id: '1',
      date: new Date().toISOString().split('T')[0],
      type: 'alimentacao',
      amount: 250.00,
      description: 'Compra de alimentos para reunião mensal',
      createdAt: '2024-01-20T10:00:00.000Z'
    },
    {
      id: '2',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      type: 'material',
      amount: 150.00,
      description: 'Material didático para as crianças',
      createdAt: '2024-01-22T14:30:00.000Z'
    },
    {
      id: '3',
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      type: 'transporte',
      amount: 80.00,
      description: 'Combustível para visitas às famílias',
      createdAt: '2024-01-25T09:00:00.000Z'
    },
    {
      id: '4',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      type: 'evento',
      amount: 320.00,
      description: 'Decoração e lanches para festa das crianças',
      createdAt: '2024-02-01T11:00:00.000Z'
    },
    {
      id: '5',
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      type: 'outros',
      amount: 45.00,
      description: 'Produtos de limpeza',
      createdAt: '2024-02-05T15:30:00.000Z'
    }
  ]);

  const [events, setEvents] = useLocalStorage<Event[]>('pastoral_events', [
    {
      id: '1',
      title: 'Reunião Mensal de Líderes',
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      time: '19:00',
      location: 'Salão Paroquial',
      description: 'Reunião para planejamento das atividades do mês',
      type: 'reuniao',
      createdAt: '2024-01-15T10:00:00.000Z'
    },
    {
      id: '2',
      title: 'Visita às Famílias - Vila Nova',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      time: '09:00',
      location: 'Vila Nova',
      description: 'Visitas domiciliares para acompanhamento das crianças',
      type: 'visita',
      createdAt: '2024-01-18T14:00:00.000Z'
    },
    {
      id: '3',
      title: 'Campanha do Agasalho',
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      time: '08:00',
      location: 'Igreja Matriz',
      description: 'Arrecadação de roupas para o inverno',
      type: 'campanha',
      createdAt: '2024-01-20T09:00:00.000Z'
    },
    {
      id: '4',
      title: 'Dia de Ação Social',
      date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      time: '08:00',
      location: 'Praça Central',
      description: 'Atendimento à comunidade com orientações de saúde e nutrição',
      type: 'acao_social',
      createdAt: '2024-01-25T11:00:00.000Z'
    },
    {
      id: '5',
      title: 'Celebração do Dia das Crianças',
      date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      time: '14:00',
      location: 'Centro Comunitário',
      description: 'Festa especial para as crianças da pastoral',
      type: 'outro',
      createdAt: '2024-02-01T10:00:00.000Z'
    }
  ]);

  // Apply font size to document
  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;
  }, [fontSize]);

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage('dashboard');
  };

  const handleNavigate = (page: 'children' | 'expenses' | 'calendar') => {
    setCurrentPage(page);
  };

  // Check user permissions - todos os usuários logados podem editar
  const canEdit = currentUser?.role === 'admin' || currentUser?.role === 'coordinator' || currentUser?.role === 'leader';

  // If not logged in, show login page
  if (!currentUser) {
    return <Login onLogin={setCurrentUser} users={users} setUsers={setUsers} />;
  }

  // Estilo de fundo dinâmico
  const backgroundStyle = theme.backgroundImage
    ? {
        backgroundImage: `url(${theme.backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }
    : {};

  return (
    <div 
      className={`min-h-screen ${!theme.backgroundImage ? `bg-gradient-to-br ${themeClasses.bgGradient}` : ''}`}
      style={backgroundStyle}
    >
      {/* Overlay para imagem de fundo */}
      {theme.backgroundImage && (
        <div 
          className="fixed inset-0 pointer-events-none"
          style={{ 
            backgroundColor: `rgba(255, 255, 255, ${theme.backgroundOverlay / 100})`,
            zIndex: 0
          }}
        />
      )}
      
      <div className="relative z-10">
      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        user={currentUser}
        onLogout={handleLogout}
        fontSize={fontSize}
        setFontSize={setFontSize}
        onOpenThemeSettings={() => setShowThemeSettings(true)}
        themeColor={theme.primaryColor}
      />
      
      <main className="max-w-7xl mx-auto px-4 py-6">
        {currentPage === 'dashboard' && (
          <Dashboard
            children={children}
            expenses={expenses}
            events={events}
            onNavigate={handleNavigate}
          />
        )}
        
        {currentPage === 'children' && (
          <ChildrenManagement
            children={children}
            setChildren={setChildren}
            canEdit={canEdit}
          />
        )}
        
        {currentPage === 'expenses' && (
          <ExpenseManagement
            expenses={expenses}
            setExpenses={setExpenses}
            canEdit={canEdit}
          />
        )}
        
        {currentPage === 'calendar' && (
          <CalendarView
            events={events}
            setEvents={setEvents}
            canEdit={canEdit}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="text-gray-600 font-medium">Pastoral da Criança</p>
              <p className="text-sm text-gray-500">Sistema de Gestão Comunitária</p>
            </div>
            <div className="text-center sm:text-right">
              <p className="text-sm text-gray-500">
                © {new Date().getFullYear()} Todos os direitos reservados
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Dados salvos localmente no navegador
              </p>
            </div>
          </div>
        </div>
      </footer>
      </div>

      {/* Theme Settings Modal */}
      <ThemeSettings
        isOpen={showThemeSettings}
        onClose={() => setShowThemeSettings(false)}
        theme={theme}
        onThemeChange={setTheme}
      />
    </div>
  );
}
