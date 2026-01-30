import { Type, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface AccessibilityMenuProps {
  fontSize: number;
  setFontSize: (size: number) => void;
}

export function AccessibilityMenu({ fontSize, setFontSize }: AccessibilityMenuProps) {
  const increaseFontSize = () => setFontSize(Math.min(fontSize + 2, 24));
  const decreaseFontSize = () => setFontSize(Math.max(fontSize - 2, 12));
  const resetFontSize = () => setFontSize(16);

  return (
    <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-lg px-3 py-2 shadow-sm border border-gray-200">
      <Type className="w-4 h-4 text-teal-600" />
      <button
        onClick={decreaseFontSize}
        className="p-1.5 rounded-md hover:bg-teal-100 text-teal-700 transition-colors"
        title="Diminuir fonte"
        aria-label="Diminuir tamanho da fonte"
      >
        <ZoomOut className="w-4 h-4" />
      </button>
      <span className="text-sm font-medium text-gray-600 min-w-[3rem] text-center">
        {fontSize}px
      </span>
      <button
        onClick={increaseFontSize}
        className="p-1.5 rounded-md hover:bg-teal-100 text-teal-700 transition-colors"
        title="Aumentar fonte"
        aria-label="Aumentar tamanho da fonte"
      >
        <ZoomIn className="w-4 h-4" />
      </button>
      <button
        onClick={resetFontSize}
        className="p-1.5 rounded-md hover:bg-teal-100 text-teal-700 transition-colors"
        title="Resetar fonte"
        aria-label="Resetar tamanho da fonte"
      >
        <RotateCcw className="w-4 h-4" />
      </button>
    </div>
  );
}
