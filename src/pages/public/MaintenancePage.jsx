import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChefHat,
  Mail,
  MessageCircle,
  Moon,
  RefreshCw,
  Sun,
  WifiOff,
} from 'lucide-react';
import {
  SUPPORT_EMAIL,
  buildSupportWhatsAppUrl,
} from '../../config/constants';
import { usePageMeta } from '../../hooks/usePageMeta';

const MaintenancePage = ({ mode = 'maintenance' }) => {
  const isOfflineView = mode === 'offline';
  const navigate = useNavigate();

  usePageMeta({
    title: isOfflineView ? 'Offline | Bukka AI' : 'Maintenance | Bukka AI',
    description: isOfflineView
      ? 'No internet connection detected. Reconnect to continue using Bukka AI.'
      : 'Bukka AI is undergoing brief scheduled maintenance.',
    noIndex: true,
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('bukka_theme') === 'dark';
  });
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('bukka_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('bukka_theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRetry = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      if (isOfflineView && navigator.onLine) {
        if (window.history.length > 1) {
          navigate(-1);
        } else {
          navigate('/');
        }
      } else {
        window.location.reload();
      }
    }, 350);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7EE] dark:bg-[#0D0D0D] text-gray-950 dark:text-[#FAFAFA] transition-colors">
      {/* Standalone Top Bar */}
      <header className="w-full max-w-3xl mx-auto px-5 sm:px-6 pt-6 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center group rounded-lg">
          <img
            src={isDarkMode ? '/bukkaai-logo-light.webp' : '/bukkaai-logo-dark.webp'}
            alt="Bukka AI"
            width={40}
            height={40}
            className="h-9 sm:h-10 w-auto transition-transform group-hover:scale-105"
          />
        </Link>

        <button
          type="button"
          onClick={() => setIsDarkMode((prev) => !prev)}
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2.5 rounded-xl text-black dark:text-[#FFE600] bg-white dark:bg-[#171717] border-2 border-black dark:border-[#333333] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      {/* Main Centered Status Card */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-xl rounded-3xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-7 sm:p-10 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#2A2A2A] text-center">
          {/* Status Stamp */}
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-xl border-2 border-black text-black font-display font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] mb-6 ${
              isOfflineView
                ? isOnline
                  ? 'bg-[#25D366]'
                  : 'bg-[#2CD6EB]'
                : 'bg-[#FFE600]'
            }`}
          >
            {isOfflineView ? (
              isOnline ? (
                <>
                  <CheckCircle2 size={15} className="stroke-[2.5]" />
                  <span>Connection Restored</span>
                </>
              ) : (
                <>
                  <WifiOff size={15} className="stroke-[2.5]" />
                  <span>Offline</span>
                </>
              )
            ) : (
              <>
                <ChefHat size={15} className="stroke-[2.5]" />
                <span>Scheduled Prep</span>
              </>
            )}
          </div>

          <h1 className="font-display font-black text-3xl sm:text-4xl tracking-tight text-gray-950 dark:text-[#FAFAFA] leading-[1.15] text-balance">
            {isOfflineView
              ? isOnline
                ? 'You are back online.'
                : 'No signal in the kitchen.'
              : "Kitchen's briefly closed for prep."}
          </h1>

          <p className="mt-4 text-gray-700 dark:text-[#B5B5B5] text-sm sm:text-base font-medium leading-relaxed max-w-md mx-auto">
            {isOfflineView
              ? isOnline
                ? 'Your internet connection is back. Tap below to pick up right where you left off.'
                : 'Check your mobile data or Wi-Fi connection. Your menus and orders will sync automatically once signal returns.'
              : "We're running quick upgrades to keep Bukka AI fast and reliable. All vendor balances and pending orders are safe. We'll be back shortly."}
          </p>

          {/* Primary Actions */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRetry}
              disabled={checking}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-display font-extrabold text-base uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white px-7 py-3.5 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#000] dark:hover:shadow-[2px_2px_0px_0px_#FFE600] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw size={17} className={`stroke-[2.5] ${checking ? 'animate-spin' : ''}`} />
              <span>
                {isOfflineView
                  ? isOnline
                    ? 'Resume Now'
                    : 'Retry Connection'
                  : 'Check Again'}
              </span>
            </button>

            {!isOfflineView && (
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=Bukka%20AI%20Support`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-display font-bold text-base text-black dark:text-[#FAFAFA] bg-[#FAF7EE] dark:bg-[#111111] hover:bg-gray-100 dark:hover:bg-[#222222] px-6 py-3.5 rounded-xl border-2 border-black dark:border-[#333333] shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
              >
                <Mail size={18} className="stroke-[2.5]" />
                <span>Email Support</span>
              </a>
            )}
          </div>

          {/* Quiet Support Footer */}
          <div className="mt-8 pt-5 border-t-2 border-black/10 dark:border-[#262626] flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-gray-600 dark:text-[#8A8A8A]">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-flex items-center gap-1.5 hover:text-black dark:hover:text-white transition-colors"
            >
              <Mail size={14} />
              <span>{SUPPORT_EMAIL}</span>
            </a>
            {!isOfflineView && (
              <a
                href={buildSupportWhatsAppUrl('Hi Bukka AI Support, I need help while maintenance is ongoing.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-black dark:hover:text-white transition-colors"
              >
                <MessageCircle size={14} />
                <span>WhatsApp Support</span>
              </a>
            )}
            <Link
              to="/"
              className="hover:text-black dark:hover:text-white underline underline-offset-4 transition-colors"
            >
              Return to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MaintenancePage;
