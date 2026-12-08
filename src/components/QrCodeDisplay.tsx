import React, { useEffect, useState } from 'react';

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  className?: string;
}

export const QrCodeDisplay: React.FC<QrCodeDisplayProps> = ({
  value,
  size = 180,
  className = ''
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    if (!value) return;

    import('qrcode')
      .then(({ default: QRCode }) => {
        return QRCode.toDataURL(value, {
          width: size * 2, // 2x density for crisp retina scan
          margin: 1.5,
          color: {
            dark: '#090e1f',
            light: '#ffffff',
          },
          errorCorrectionLevel: 'H', // Highest 30% recovery for instant mobile scanning
        });
      })
      .then((url) => {
        if (isMounted && url) {
          setDataUrl(url);
          setError(false);
        }
      })
      .catch((err) => {
        console.warn('Failed to generate QR code:', err);
        if (isMounted) setError(true);
      });

    return () => {
      isMounted = false;
    };
  }, [value, size]);

  if (error || !dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex items-center justify-center bg-white rounded-2xl p-2 border border-slate-300 shadow-inner ${className}`}
      >
        <div className="w-full h-full border-2 border-dashed border-purple-400 rounded-xl flex flex-col items-center justify-center text-purple-900 text-xs font-bold text-center p-2">
          <span>📱 Parent Portal QR</span>
          <span className="text-[10px] text-purple-600 mt-1">Ready to Scan</span>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`bg-white rounded-2xl p-2.5 border border-purple-300 shadow-2xl flex items-center justify-center relative select-none ${className}`}
    >
      <img
        src={dataUrl}
        alt="Infinity AI Hub Parent Portal QR Code"
        className="w-full h-full object-contain rounded-xl"
      />
    </div>
  );
};
