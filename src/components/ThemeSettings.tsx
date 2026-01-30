import React from 'react';
import { X, Palette, Image, Check, RotateCcw } from 'lucide-react';

export interface ThemeConfig {
  primaryColor: string;
  colorName: string;
  backgroundImage: string;
  backgroundName: string;
  backgroundOverlay: number;
}

interface ThemeSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeConfig;
  onThemeChange: (theme: ThemeConfig) => void;
}

const colorOptions = [
  { name: 'Verde Pastoral', value: 'teal', primary: '#0d9488', secondary: '#14b8a6', light: '#ccfbf1' },
  { name: 'Azul Celeste', value: 'blue', primary: '#2563eb', secondary: '#3b82f6', light: '#dbeafe' },
  { name: 'Verde Esperança', value: 'green', primary: '#16a34a', secondary: '#22c55e', light: '#dcfce7' },
  { name: 'Roxo Fé', value: 'purple', primary: '#7c3aed', secondary: '#8b5cf6', light: '#ede9fe' },
  { name: 'Rosa Amor', value: 'pink', primary: '#db2777', secondary: '#ec4899', light: '#fce7f3' },
  { name: 'Laranja Alegria', value: 'orange', primary: '#ea580c', secondary: '#f97316', light: '#ffedd5' },
  { name: 'Azul Marinho', value: 'navy', primary: '#1e40af', secondary: '#3b82f6', light: '#dbeafe' },
  { name: 'Marrom Terra', value: 'brown', primary: '#92400e', secondary: '#b45309', light: '#fef3c7' },
];

const backgroundOptions = [
  { name: 'Sem imagem', value: 'none', url: '' },
  { name: 'Céu Azul', value: 'sky', url: 'https://images.unsplash.com/photo-1517483000871-1dbf64a6e1c6?w=1920&q=80' },
  { name: 'Natureza Verde', value: 'nature', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1920&q=80' },
  { name: 'Mãos Unidas', value: 'hands', url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1920&q=80' },
  { name: 'Família', value: 'family', url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1920&q=80' },
  { name: 'Crianças', value: 'children', url: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=1920&q=80' },
  { name: 'Igreja', value: 'church', url: 'https://images.unsplash.com/photo-1438032005730-c779502df39b?w=1920&q=80' },
  { name: 'Flores', value: 'flowers', url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=1920&q=80' },
  { name: 'Abstrato Suave', value: 'abstract', url: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1920&q=80' },
  { name: 'Pôr do Sol', value: 'sunset', url: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=1920&q=80' },
];

const ThemeSettings: React.FC<ThemeSettingsProps> = ({
  isOpen,
  onClose,
  theme,
  onThemeChange,
}) => {
  if (!isOpen) return null;

  const handleColorChange = (color: typeof colorOptions[0]) => {
    onThemeChange({
      ...theme,
      primaryColor: color.value,
      colorName: color.name,
    });
  };

  const handleBackgroundChange = (bg: typeof backgroundOptions[0]) => {
    onThemeChange({
      ...theme,
      backgroundImage: bg.url,
      backgroundName: bg.name,
    });
  };

  const handleOverlayChange = (value: number) => {
    onThemeChange({
      ...theme,
      backgroundOverlay: value,
    });
  };

  const handleReset = () => {
    onThemeChange({
      primaryColor: 'teal',
      colorName: 'Verde Pastoral',
      backgroundImage: '',
      backgroundName: 'Sem imagem',
      backgroundOverlay: 85,
    });
  };

  const getColorClasses = (colorValue: string) => {
    const colors: Record<string, string> = {
      teal: 'bg-teal-500',
      blue: 'bg-blue-600',
      green: 'bg-green-600',
      purple: 'bg-purple-600',
      pink: 'bg-pink-600',
      orange: 'bg-orange-600',
      navy: 'bg-blue-800',
      brown: 'bg-amber-700',
    };
    return colors[colorValue] || 'bg-teal-500';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-700 to-gray-800 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Palette className="w-6 h-6" />
            <h2 className="text-xl font-bold">Personalizar Aparência</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Cores do Tema */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Palette className="w-5 h-5 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-800">Cor do Tema</h3>
            </div>
            <p className="text-sm text-gray-500 mb-4">Escolha a cor principal do sistema</p>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {colorOptions.map((color) => (
                <button
                  key={color.value}
                  onClick={() => handleColorChange(color)}
                  className={`relative p-3 rounded-xl border-2 transition-all ${
                    theme.primaryColor === color.value
                      ? 'border-gray-800 shadow-lg scale-105'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full ${getColorClasses(color.value)}`} />
                    <span className="text-sm font-medium text-gray-700">{color.name}</span>
                  </div>
                  {theme.primaryColor === color.value && (
                    <div className="absolute top-1 right-1 bg-gray-800 text-white rounded-full p-0.5">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Imagem de Fundo */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Image className="w-5 h-5 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-800">Imagem de Fundo</h3>
            </div>
            <p className="text-sm text-gray-500 mb-4">Escolha uma imagem de fundo para o sistema</p>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {backgroundOptions.map((bg) => (
                <button
                  key={bg.value}
                  onClick={() => handleBackgroundChange(bg)}
                  className={`relative aspect-video rounded-xl border-2 overflow-hidden transition-all ${
                    theme.backgroundName === bg.name
                      ? 'border-gray-800 shadow-lg scale-105'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {bg.url ? (
                    <img
                      src={bg.url}
                      alt={bg.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                      <span className="text-xs text-gray-500">Sem imagem</span>
                    </div>
                  )}
                  {theme.backgroundName === bg.name && (
                    <div className="absolute top-1 right-1 bg-gray-800 text-white rounded-full p-0.5">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-1 text-center">
                    {bg.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Opacidade do Overlay */}
          {theme.backgroundImage && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Transparência do Fundo</h3>
              </div>
              <p className="text-sm text-gray-500 mb-4">
                Ajuste a visibilidade da imagem de fundo (maior valor = mais claro)
              </p>
              
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">Mais visível</span>
                <input
                  type="range"
                  min="50"
                  max="95"
                  value={theme.backgroundOverlay}
                  onChange={(e) => handleOverlayChange(Number(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm text-gray-600">Mais claro</span>
              </div>
              <p className="text-center text-sm text-gray-500 mt-2">
                {theme.backgroundOverlay}%
              </p>
            </div>
          )}

          {/* Preview */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Pré-visualização</h3>
            <div 
              className="relative rounded-xl overflow-hidden border border-gray-200 h-32"
              style={{
                backgroundImage: theme.backgroundImage ? `url(${theme.backgroundImage})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div 
                className="absolute inset-0"
                style={{
                  backgroundColor: theme.backgroundImage 
                    ? `rgba(255, 255, 255, ${theme.backgroundOverlay / 100})`
                    : '#f9fafb'
                }}
              />
              <div className="relative z-10 p-4 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${getColorClasses(theme.primaryColor)} flex items-center justify-center`}>
                  <span className="text-white text-xl">🙏</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Pastoral da Criança</h4>
                  <p className="text-sm text-gray-600">Comunidade São José</p>
                </div>
                <div className="ml-auto">
                  <button className={`px-4 py-2 rounded-lg text-white text-sm ${getColorClasses(theme.primaryColor)}`}>
                    Botão Exemplo
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex justify-between items-center pt-4 border-t border-gray-200">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Restaurar Padrão
            </button>
            <button
              onClick={onClose}
              className={`px-6 py-2 rounded-lg text-white font-medium ${getColorClasses(theme.primaryColor)} hover:opacity-90 transition-opacity`}
            >
              Aplicar e Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeSettings;
