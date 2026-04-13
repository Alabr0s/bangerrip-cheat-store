import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface PayTRPaymentProps {
  token: string;
  onClose: () => void;
  onSuccess: (merchantOid: string) => void;
  onError: (error: string) => void;
}

export default function PayTRPayment({ token, onClose, onSuccess, onError }: PayTRPaymentProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // PayTR iFrame mesajlarını dinle
    const handleMessage = (event: MessageEvent) => {
      // Güvenlik için origin kontrolü
      if (event.origin !== 'https://www.paytr.com') {
        return;
      }

      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        
        console.log('PayTR Message:', data);

        if (data.status === 'success') {
          // Ödeme başarılı
          onSuccess(data.merchant_oid || '');
        } else if (data.status === 'failed') {
          // Ödeme başarısız
          onError(data.reason || 'Ödeme başarısız oldu');
        }
      } catch (error) {
        console.error('PayTR message parse error:', error);
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [onSuccess, onError]);

  const handleIframeLoad = () => {
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1d24] rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">PayTR Ödeme</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* iFrame Container */}
        <div className="flex-1 relative overflow-hidden">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#1a1d24]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-400">Ödeme sayfası yükleniyor...</p>
              </div>
            </div>
          )}
          
          <iframe
            ref={iframeRef}
            src={`https://www.paytr.com/odeme/guvenli/${token}`}
            className="w-full h-[600px] border-0"
            onLoad={handleIframeLoad}
            title="PayTR Payment"
            allow="payment"
          />
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 text-center text-sm text-gray-400">
          Güvenli ödeme için PayTR kullanılmaktadır
        </div>
      </div>
    </div>
  );
}
