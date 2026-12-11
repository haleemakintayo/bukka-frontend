import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Home,
  LogIn,
  Store,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';

const quickLinks = [
  {
    to: '/vendors',
    label: 'Browse Vendors',
    description: 'Campus kitchens',
    icon: Store,
    tint: 'bg-[#FFE600] text-black',
  },
  {
    to: '/vendor/login',
    label: 'Vendor Sign In',
    description: 'Kitchen dashboard',
    icon: LogIn,
    tint: 'bg-[#2CD6EB] text-black',
  },
  {
    to: '/onboard',
    label: 'Start Free Store',
    description: 'Launch in 5 mins',
    icon: Zap,
    tint: 'bg-[#25D366] text-black',
  },
];

const NotFoundPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  usePageMeta({
    title: 'Page Not Found | Bukka AI',
    description: 'The page you requested could not be found on Bukka AI.',
    noIndex: true,
  });

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[#FAF7EE] dark:bg-[#0D0D0D] text-gray-950 dark:text-[#FAFAFA] flex items-center justify-center px-4 sm:px-6 py-16 sm:py-24 transition-colors">
      <div className="w-full max-w-2xl">
        {/* Main 404 Poster Card */}
        <div className="rounded-3xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-7 sm:p-11 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#2A2A2A] text-center">
          {/* Graphic 404 Stamp */}
          <div className="inline-flex items-center gap-3 px-5 py-2 rounded-2xl border-3 border-black bg-[#FFE600] text-black shadow-[4px_4px_0px_0px_#000] -rotate-2 mb-7">
            <UtensilsCrossed size={24} className="stroke-[2.5]" />
            <span className="font-display font-black text-3xl sm:text-4xl tracking-tight tabular-nums leading-none">
              404
            </span>
          </div>

          <h1 className="font-display font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-gray-950 dark:text-[#FAFAFA] leading-[1.14] text-balance">
            This dish isn&apos;t on the menu.
          </h1>

          <p className="mt-4 text-gray-700 dark:text-[#B5B5B5] text-base sm:text-lg font-medium max-w-lg mx-auto leading-relaxed">
            Auntie Chioma checked the kitchen twice, but the page you&apos;re looking for has moved or doesn&apos;t exist.
          </p>

          {/* Requested Path Pill */}
          <div className="mt-5 inline-flex items-center max-w-full px-3.5 py-1.5 rounded-lg border-2 border-black/15 dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#111111] text-xs font-mono text-gray-600 dark:text-[#8A8A8A] truncate">
            {location.pathname}
          </div>

          {/* Primary Recovery Actions */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-display font-extrabold text-base uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white px-7 py-3.5 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#000] dark:hover:shadow-[2px_2px_0px_0px_#FFE600] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
            >
              <Home size={18} className="stroke-[2.5]" />
              <span>Back to Home</span>
            </Link>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-display font-bold text-base text-black dark:text-[#FAFAFA] bg-[#FAF7EE] dark:bg-[#111111] hover:bg-gray-100 dark:hover:bg-[#222222] px-6 py-3.5 rounded-xl border-2 border-black dark:border-[#333333] shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
            >
              <ArrowLeft size={18} className="stroke-[2.5]" />
              <span>Go Back</span>
            </button>
          </div>
        </div>

        {/* Quick Destination Strip */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {quickLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group rounded-2xl border-2 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-4 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#000] transition-all flex items-center gap-3"
            >
              <div
                className={`w-10 h-10 shrink-0 rounded-xl border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000] ${item.tint}`}
              >
                <item.icon size={18} className="stroke-[2.5]" />
              </div>
              <div className="min-w-0">
                <p className="font-display font-black text-sm text-gray-950 dark:text-[#FAFAFA]">
                  {item.label}
                </p>
                <p className="text-xs text-gray-600 dark:text-[#8A8A8A]">
                  {item.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
};

export default NotFoundPage;
