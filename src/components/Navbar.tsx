import { useState } from 'react';
import { 
  Home, 
  Baby, 
  Wallet, 
  Calendar, 
  LogOut, 
  Menu, 
  X,
  Heart,
  Palette
} from 'lucide-react';
import { User } from '../types';
import { AccessibilityMenu } from './AccessibilityMenu';

type Page = 'dashboard' | 'children' | 'expenses' | 'calendar';

interface NavbarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  user: User | null;
  onLogout: () => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  onOpenThemeSettings?: () => void;
  themeColor?: string;
}

// Função para obter as classes de cor do tema
const getThemeGradient = (color: string) => {
  const gradients: Record<string, string> = {
    teal: 'from-teal-600 to-emerald-600',
    blue: 'from-blue-600 to-indigo-600',
    green: 'from-green-600 to-emerald-600',
    purple: 'from-purple-600 to-violet-600',
    pink: 'from-pink-600 to-rose-600',
    orange: 'from-orange-600 to-amber-600',
    navy: 'from-blue-800 to-indigo-800',
    brown: 'from-amber-700 to-orange-700',
  };
  return gradients[color] || gradients.teal;
};

export function Navbar({ currentPage, setCurrentPage, user, onLogout, fontSize, setFontSize, onOpenThemeSettings, themeColor = 'teal' }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard' as Page, label: 'Início', icon: Home },
    { id: 'children' as Page, label: 'Crianças', icon: Baby },
    { id: 'expenses' as Page, label: 'Gastos', icon: Wallet },
    { id: 'calendar' as Page, label: 'Calendário', icon: Calendar },
  ];

  const handleNavClick = (page: Page) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
  };

  const themeGradient = getThemeGradient(themeColor);

  return (
    <nav className={`bg-gradient-to-r ${themeGradient} shadow-lg sticky top-0 z-50`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-white font-bold text-lg">Pastoral da Criança</h1>
              <p className="text-teal-100 text-xs">Sistema de Gestão</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  currentPage === item.id
                    ? 'bg-white/20 text-white'
                    : 'text-teal-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-4">
            <AccessibilityMenu fontSize={fontSize} setFontSize={setFontSize} />
            {onOpenThemeSettings && (
              <button
                onClick={onOpenThemeSettings}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Personalizar Aparência"
                aria-label="Personalizar aparência do sistema"
              >
                <Palette className="w-5 h-5" />
              </button>
            )}
            {user && (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-white text-sm font-medium">{user.name}</p>
                  <p className="text-teal-100 text-xs capitalize">
                    {user.role === 'admin' ? 'Administrador' : user.role === 'coordinator' ? 'Coordenador' : 'Líder'}
                  </p>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                  title="Sair"
                  aria-label="Sair do sistema"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            <div className="flex flex-col gap-2">
              {navItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    currentPage === item.id
                      ? 'bg-white/20 text-white'
                      : 'text-teal-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
              <div className="pt-4 mt-2 border-t border-white/10">
                <div className="px-4 mb-3 flex items-center gap-3">
                  <AccessibilityMenu fontSize={fontSize} setFontSize={setFontSize} />
                  {onOpenThemeSettings && (
                    <button
                      onClick={() => {
                        onOpenThemeSettings();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                      <Palette className="w-5 h-5" />
                      <span className="text-sm">Aparência</span>
                    </button>
                  )}
                </div>
                {user && (
                  <div className="flex items-center justify-between px-4">
                    <div>
                      <p className="text-white text-sm font-medium">{user.name}</p>
                      <p className="text-teal-100 text-xs capitalize">
                        {user.role === 'admin' ? 'Administrador' : user.role === 'coordinator' ? 'Coordenador' : 'Líder'}
                      </p>
                    </div>
                    <button
                      onClick={onLogout}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>Sair</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
