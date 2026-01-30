import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, QrCode, AlertCircle, CheckCircle } from 'lucide-react';

interface QRCodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (data: { description: string; amount: number; rawData: string }) => void;
}

export default function QRCodeScanner({ isOpen, onClose, onScanSuccess }: QRCodeScannerProps) {
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [parsedInfo, setParsedInfo] = useState<{ description: string; amount: number } | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Função para extrair informações do QR Code
  const parseQRCodeData = (data: string): { description: string; amount: number } => {
    let description = '';
    let amount = 0;

    try {
      // Tenta parsear como JSON primeiro
      const jsonData = JSON.parse(data);
      if (jsonData.valor || jsonData.value || jsonData.amount) {
        amount = parseFloat(jsonData.valor || jsonData.value || jsonData.amount) || 0;
      }
      if (jsonData.descricao || jsonData.description || jsonData.produto || jsonData.product) {
        description = jsonData.descricao || jsonData.description || jsonData.produto || jsonData.product || '';
      }
      if (jsonData.estabelecimento || jsonData.store || jsonData.loja) {
        description = `${jsonData.estabelecimento || jsonData.store || jsonData.loja}${description ? ' - ' + description : ''}`;
      }
    } catch {
      // Se não for JSON, tenta extrair informações do texto
      
      // Padrão PIX/NFCe brasileiro
      // Exemplo: "00020126580014br.gov.bcb.pix..."
      if (data.includes('br.gov.bcb.pix') || data.startsWith('0002')) {
        // Tenta extrair valor do PIX
        const valorMatch = data.match(/54(\d{2})(\d+\.?\d*)/);
        if (valorMatch) {
          amount = parseFloat(valorMatch[2]) || 0;
        }
        
        // Tenta extrair nome do estabelecimento
        const nomeMatch = data.match(/59(\d{2})([^5]+)/);
        if (nomeMatch && nomeMatch[2]) {
          description = `PIX - ${nomeMatch[2].substring(0, parseInt(nomeMatch[1]))}`;
        } else {
          description = 'Pagamento via PIX';
        }
      }
      // Padrão de nota fiscal eletrônica
      else if (data.includes('nfce') || data.includes('fazenda') || data.includes('sefaz')) {
        description = 'Nota Fiscal Eletrônica';
        // Tenta extrair valor
        const valorMatch = data.match(/valor[=:]?\s*R?\$?\s*(\d+[,.]?\d*)/i);
        if (valorMatch) {
          amount = parseFloat(valorMatch[1].replace(',', '.')) || 0;
        }
      }
      // Tenta encontrar padrões genéricos de valor
      else {
        // Procura por padrões de valor monetário
        const valorPatterns = [
          /R\$\s*(\d+[,.]?\d*)/i,
          /valor[:\s]+(\d+[,.]?\d*)/i,
          /total[:\s]+(\d+[,.]?\d*)/i,
          /(\d+[,]\d{2})/,
        ];
        
        for (const pattern of valorPatterns) {
          const match = data.match(pattern);
          if (match) {
            amount = parseFloat(match[1].replace(',', '.')) || 0;
            break;
          }
        }
        
        // Usa os primeiros 50 caracteres como descrição
        description = data.length > 50 ? data.substring(0, 50) + '...' : data;
      }
    }

    return {
      description: description || 'Compra identificada via QR Code',
      amount: amount
    };
  };

  const startScanner = async () => {
    if (!containerRef.current) return;

    try {
      setError(null);
      setIsScanning(true);
      setScannedData(null);
      setParsedInfo(null);

      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // QR Code lido com sucesso
          setScannedData(decodedText);
          const parsed = parseQRCodeData(decodedText);
          setParsedInfo(parsed);
          stopScanner();
        },
        () => {
          // Erro de leitura (normal durante o escaneamento)
        }
      );
    } catch (err) {
      console.error('Erro ao iniciar scanner:', err);
      setError('Não foi possível acessar a câmera. Verifique as permissões do navegador.');
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
      } catch (err) {
        console.error('Erro ao parar scanner:', err);
      }
    }
    setIsScanning(false);
  };

  const handleConfirm = () => {
    if (parsedInfo && scannedData) {
      onScanSuccess({
        description: parsedInfo.description,
        amount: parsedInfo.amount,
        rawData: scannedData
      });
      handleClose();
    }
  };

  const handleClose = () => {
    stopScanner();
    setScannedData(null);
    setParsedInfo(null);
    setError(null);
    onClose();
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  useEffect(() => {
    if (isOpen && !isScanning && !scannedData) {
      // Pequeno delay para garantir que o DOM está pronto
      const timer = setTimeout(() => {
        startScanner();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <QrCode className="w-6 h-6 text-teal-600" />
            <h2 className="text-lg font-semibold text-gray-800">Ler QR Code</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Fechar"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-700 text-sm">{error}</p>
                <button
                  onClick={startScanner}
                  className="mt-2 text-sm text-red-600 underline hover:no-underline"
                >
                  Tentar novamente
                </button>
              </div>
            </div>
          )}

          {!scannedData ? (
            <>
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-700 text-sm">
                  <strong>Dica:</strong> Aponte a câmera para o QR Code da nota fiscal, cupom ou comprovante PIX para identificar automaticamente o valor e a descrição.
                </p>
              </div>

              {/* Scanner Container */}
              <div 
                ref={containerRef}
                className="relative bg-gray-900 rounded-lg overflow-hidden"
                style={{ minHeight: '300px' }}
              >
                <div id="qr-reader" className="w-full"></div>
                
                {isScanning && (
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                    <div className="bg-black bg-opacity-60 text-white px-4 py-2 rounded-full text-sm flex items-center gap-2">
                      <Camera className="w-4 h-4 animate-pulse" />
                      Procurando QR Code...
                    </div>
                  </div>
                )}
              </div>

              {!isScanning && !error && (
                <button
                  onClick={startScanner}
                  className="mt-4 w-full py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Camera className="w-5 h-5" />
                  Iniciar Câmera
                </button>
              )}
            </>
          ) : (
            <>
              {/* Resultado do Scan */}
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-700">QR Code lido com sucesso!</span>
                </div>
              </div>

              {parsedInfo && (
                <div className="space-y-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Descrição identificada:
                    </label>
                    <input
                      type="text"
                      value={parsedInfo.description}
                      onChange={(e) => setParsedInfo({ ...parsedInfo, description: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Valor identificado:
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">R$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={parsedInfo.amount || ''}
                        onChange={(e) => setParsedInfo({ ...parsedInfo, amount: parseFloat(e.target.value) || 0 })}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        placeholder="0,00"
                      />
                    </div>
                    {parsedInfo.amount === 0 && (
                      <p className="mt-1 text-sm text-amber-600">
                        Não foi possível identificar o valor automaticamente. Por favor, insira manualmente.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dados brutos do QR Code:
                    </label>
                    <textarea
                      value={scannedData}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-xs text-gray-600 h-20 resize-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setScannedData(null);
                    setParsedInfo(null);
                    startScanner();
                  }}
                  className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Escanear Novamente
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex-1 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                >
                  Usar Dados
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <p className="text-xs text-gray-500 text-center">
            Compatível com QR Codes de notas fiscais (NFCe), PIX e outros formatos comuns.
          </p>
        </div>
      </div>
    </div>
  );
}
