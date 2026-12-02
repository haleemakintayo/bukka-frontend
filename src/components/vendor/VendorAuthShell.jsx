import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Moon,
  Sun,
} from 'lucide-react';

const VendorAuthShell = ({
  backTo = '/',
  backLabel = 'Back to Bukka AI',
  title,
  subtitle,
  children,
  footer,
}) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('bukka_theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('bukka_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('bukka_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode((prev) => !prev);

  return (
    <div className="min-h-screen bg-[#FAF7EE] dark:bg-[#0D0D0D] text-gray-950 dark:text-[#FAFAFA] transition-colors grid lg:grid-cols-[0.88fr_1.12fr]">
      {/* Left Editorial Poster Panel (Desktop) */}
      <aside className="hidden lg:flex flex-col justify-between p-10 xl:p-14 bg-[#F3ECE0] dark:bg-[#141414] border-r-3 border-black dark:border-[#262626]">
        {/* Top Brand Mark */}
        <Link to="/" className="inline-flex items-center self-start group rounded-lg">
          <img
            src="/bukkaai-logo-dark.png"
            alt="Bukka AI"
            className="h-10 dark:hidden transition-transform group-hover:scale-105"
          />
          <img
            src="/bukkaai-logo-light.png"
            alt="Bukka AI"
            className="h-10 hidden dark:block transition-transform group-hover:scale-105"
          />
        </Link>

        {/* Center Editorial Statement + Live Ticket */}
        <div className="my-auto py-10 max-w-md space-y-8">
          <div>
            <h2 className="font-display font-black text-3xl xl:text-4xl tracking-tight leading-[1.14] text-gray-950 dark:text-[#FAFAFA] text-balance">
              Your kitchen queue, paid before you plate.
            </h2>
            <p className="mt-3.5 text-sm xl:text-base text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
              Manage WhatsApp orders, toggle sold-out dishes, and track verified bank alerts from one dashboard.
            </p>
          </div>

          {/* Single Tactile Verified Order Ticket */}
          <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#1B1B1B] p-5 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#000]">
            <div className="flex items-center justify-between gap-2 pb-3.5 border-b-2 border-black/10 dark:border-[#2A2A2A]">
              <div className="flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#25D366]" />
                <span className="font-display font-black text-xs uppercase tracking-wider text-gray-950 dark:text-[#FAFAFA]">
                  Order #BK-402
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border-2 border-black bg-[#25D366] text-black font-display font-black text-[10px] uppercase tracking-wider">
                <CheckCircle2 size={11} className="stroke-[2.5]" />
                <span>Paid &amp; Verified</span>
              </span>
            </div>
            <div className="pt-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="font-display font-bold text-sm text-gray-950 dark:text-[#FAFAFA]">
                  Jollof Rice, Plantain &amp; Grilled Turkey
                </p>
                <p className="text-xs text-gray-600 dark:text-[#8A8A8A] mt-1">
                  Table 4 • Pick-up in 10 mins
                </p>
              </div>
              <span className="font-display font-black text-base tabular-nums text-gray-950 dark:text-[#FFE600] shrink-0">
                ₦4,500
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Quiet Proof Strip */}
        <p className="font-display text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-[#737373]">
          WhatsApp Ordering • Direct Bank Payouts • Zero Fake Alerts
        </p>
      </aside>

      {/* Right Auth Column */}
      <div className="flex flex-col min-h-screen">
        {/* Top Utility Bar */}
        <header className="w-full max-w-[460px] mx-auto px-5 sm:px-6 pt-6 flex items-center justify-between">
          <Link
            to={backTo}
            className="inline-flex items-center gap-2 font-display font-bold text-xs sm:text-sm text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white transition-colors rounded-lg py-1.5 px-2 -ml-2"
          >
            <ArrowLeft size={16} className="stroke-[2.5]" />
            <span>{backLabel}</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2.5 rounded-xl text-black dark:text-[#FFE600] bg-white dark:bg-[#171717] border-2 border-black dark:border-[#333333] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
          >
            {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </header>

        {/* Centered Form Area */}
        <main className="flex-1 flex flex-col justify-center px-5 sm:px-6 py-8 w-full max-w-[460px] mx-auto">
          {/* Mobile Brand Mark */}
          <div className="lg:hidden mb-6">
            <Link to="/" className="inline-flex items-center rounded-lg">
              <img src="/bukkaai-logo-dark.png" alt="Bukka AI" className="h-9 dark:hidden" />
              <img src="/bukkaai-logo-light.png" alt="Bukka AI" className="h-9 hidden dark:block" />
            </Link>
          </div>

          <div className="mb-6">
            <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-gray-950 dark:text-[#FAFAFA] text-balance">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm sm:text-base text-gray-700 dark:text-[#A3A3A3] mt-1.5 leading-relaxed font-medium">
                {subtitle}
              </p>
            )}
          </div>

          {/* Tactile Form Card */}
          <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-6 sm:p-7 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#2A2A2A]">
            {children}
          </div>

          {footer && <div className="mt-6">{footer}</div>}
        </main>
      </div>
    </div>
  );
};

export default VendorAuthShell;
