import React, { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, WifiOff } from 'lucide-react';

const OfflineBanner = () => {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [showRestored, setShowRestored] = useState(false);

  useEffect(() => {
    let timer;

    const handleOffline = () => {
      clearTimeout(timer);
      setShowRestored(false);
      setIsOnline(false);
    };

    const handleOnline = () => {
      setIsOnline(true);
      setShowRestored(true);
      timer = setTimeout(() => setShowRestored(false), 3000);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (isOnline && !showRestored) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-2rem)] max-w-md"
    >
      {!isOnline ? (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border-2 border-black bg-[#FFE600] text-black shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center gap-2.5 min-w-0">
            <WifiOff size={18} className="shrink-0 stroke-[2.5]" />
            <p className="font-display font-bold text-xs sm:text-sm leading-snug">
              You&apos;re offline. Your screen is safe — check your signal.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-black text-white font-display font-bold text-xs uppercase tracking-wider hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <RefreshCw size={12} className="stroke-[2.5]" />
            <span>Retry</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-black bg-[#25D366] text-black shadow-[4px_4px_0px_0px_#000]">
          <CheckCircle2 size={17} className="stroke-[2.5]" />
          <p className="font-display font-extrabold text-xs sm:text-sm">
            Back online — you&apos;re good to go.
          </p>
        </div>
      )}
    </div>
  );
};

export default OfflineBanner;
