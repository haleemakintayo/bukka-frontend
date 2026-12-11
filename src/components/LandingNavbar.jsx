import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sun,
  Moon,
  Menu,
  X,
  LogIn,
  Compass,
  Sparkles,
  Tag,
  HelpCircle,
  Zap,
} from 'lucide-react';

const LandingNavbar = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('bukka_theme') === 'dark';
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('bukka_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('bukka_theme', 'light');
    }
    window.dispatchEvent(new Event('bukka-theme-change'));
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode((prev) => !prev);
  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const activeLogoSrc = isDarkMode ? '/bukkaai-logo-light.webp' : '/bukkaai-logo-dark.webp';

  return (
    <nav className="sticky top-0 z-50 bg-[#FAF7EE]/95 dark:bg-[#0D0D0D]/95 backdrop-blur-md border-b-3 border-black dark:border-[#262626] transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] px-4 py-2.5 rounded-xl bg-[#FFE600] text-black font-display font-black text-sm border-2 border-black shadow-[3px_3px_0px_0px_#000]"
      >
        Skip to main content
      </a>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-20">

          {/* Logo Section */}
          <Link to="/" onClick={closeMobileMenu} className="flex-shrink-0 inline-flex items-center gap-2 group rounded-lg">
            <img
              src={activeLogoSrc}
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="h-9 md:h-10 w-auto shrink-0 transition-transform group-hover:scale-105"
            />
            <span className="font-display font-extrabold text-lg md:text-xl tracking-tight text-gray-950 dark:text-[#FAFAFA] whitespace-nowrap">
              Bukka <span className="text-[#D63F12] dark:text-[#FA6131]">AI</span>
            </span>
          </Link>

          {/* Desktop Navigation Links (B2B Focused) */}
          <div className="hidden lg:flex space-x-2 items-center">
            <Link
              to="/#how-it-works"
              className="font-display font-bold text-sm text-gray-900 dark:text-[#E5E5E5] px-3 py-1.5 rounded-lg border-2 border-transparent hover:border-black dark:hover:border-black hover:bg-[#2CD6EB] hover:text-black dark:hover:bg-[#2CD6EB] dark:hover:text-black hover:shadow-[2px_2px_0px_0px_#000] transition-all"
            >
              How It Works
            </Link>
            <Link
              to="/#features"
              className="font-display font-bold text-sm text-gray-900 dark:text-[#E5E5E5] px-3 py-1.5 rounded-lg border-2 border-transparent hover:border-black dark:hover:border-black hover:bg-[#2CD6EB] hover:text-black dark:hover:bg-[#2CD6EB] dark:hover:text-black hover:shadow-[2px_2px_0px_0px_#000] transition-all"
            >
              Features
            </Link>
            <Link
              to="/#pricing"
              className="font-display font-bold text-sm text-gray-900 dark:text-[#E5E5E5] px-3 py-1.5 rounded-lg border-2 border-transparent hover:border-black dark:hover:border-black hover:bg-[#FFE600] hover:text-black dark:hover:bg-[#FFE600] dark:hover:text-black hover:shadow-[2px_2px_0px_0px_#000] transition-all"
            >
              Pricing
            </Link>
            <Link
              to="/#faq"
              className="font-display font-bold text-sm text-gray-900 dark:text-[#E5E5E5] px-3 py-1.5 rounded-lg border-2 border-transparent hover:border-black dark:hover:border-black hover:bg-[#25D366] hover:text-black dark:hover:bg-[#25D366] dark:hover:text-black hover:shadow-[2px_2px_0px_0px_#000] transition-all"
            >
              FAQ
            </Link>
          </div>

          {/* Desktop Action Buttons */}
          <div className="hidden lg:flex items-center space-x-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-black dark:text-[#FFE600] bg-white dark:bg-[#171717] border-2 border-black dark:border-[#404040] shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#333333] hover:bg-[#FAF7EE] dark:hover:bg-[#222222] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_0px_#000] dark:hover:shadow-[1px_1px_0px_0px_#333333] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all cursor-pointer"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link
              to="/vendor/login"
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap min-h-[44px] font-display font-bold text-sm text-gray-950 dark:text-[#FAFAFA] bg-white dark:bg-[#171717] hover:bg-[#FAF7EE] dark:hover:bg-[#222222] px-4 py-2.5 rounded-xl border-2 border-black dark:border-[#404040] shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#333333] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_0px_#000] dark:hover:shadow-[1px_1px_0px_0px_#333333] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
            >
              <LogIn size={15} className="stroke-[2.5] shrink-0" />
              <span>Vendor Login</span>
            </Link>

            <Link
              to="/onboard"
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap min-h-[44px] font-display font-extrabold text-sm uppercase tracking-wide bg-[#D63F12] hover:bg-[#BF360E] text-white px-5 py-2.5 rounded-xl border-2 border-black dark:border-white/25 shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#FFE600] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_0px_#000] dark:hover:shadow-[1px_1px_0px_0px_#FFE600] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
            >
              <span>Start Free Store</span>
              <Zap size={15} className="stroke-[2.5] fill-current shrink-0" />
            </Link>
          </div>

          {/* Mobile & Tablet Controls (< 1024px) */}
          <div className="lg:hidden flex items-center space-x-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-black dark:text-[#FFE600] bg-white dark:bg-[#171717] border-2 border-black dark:border-[#333333] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-black dark:text-[#FAFAFA] bg-white dark:bg-[#171717] border-2 border-black dark:border-[#333333] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile & Tablet Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#FAF7EE] dark:bg-[#141414] border-b-3 border-black dark:border-[#2E2E2E] shadow-[0px_6px_0px_0px_#000] dark:shadow-[0px_6px_0px_0px_#000]">
          <div className="px-6 py-5 space-y-3 flex flex-col">
            <Link
              onClick={closeMobileMenu}
              to="/#how-it-works"
              className="flex items-center gap-2.5 font-display font-bold text-base text-black dark:text-[#FAFAFA] p-3 rounded-xl border-2 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#1C1C1C] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]"
            >
              <Compass size={18} className="text-[#2CD6EB]" />
              <span>How It Works</span>
            </Link>
            <Link
              onClick={closeMobileMenu}
              to="/#features"
              className="flex items-center gap-2.5 font-display font-bold text-base text-black dark:text-[#FAFAFA] p-3 rounded-xl border-2 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#1C1C1C] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]"
            >
              <Sparkles size={18} className="text-[#FFE600]" />
              <span>Features</span>
            </Link>
            <Link
              onClick={closeMobileMenu}
              to="/#pricing"
              className="flex items-center gap-2.5 font-display font-bold text-base text-black dark:text-[#FAFAFA] p-3 rounded-xl border-2 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#1C1C1C] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]"
            >
              <Tag size={18} className="text-[#FA6131]" />
              <span>Pricing</span>
            </Link>
            <Link
              onClick={closeMobileMenu}
              to="/#faq"
              className="flex items-center gap-2.5 font-display font-bold text-base text-black dark:text-[#FAFAFA] p-3 rounded-xl border-2 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#1C1C1C] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]"
            >
              <HelpCircle size={18} className="text-[#25D366]" />
              <span>FAQ</span>
            </Link>
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                onClick={closeMobileMenu}
                to="/vendor/login"
                className="flex items-center justify-center gap-2 font-display font-bold text-base text-black dark:text-[#FAFAFA] bg-white dark:bg-[#222222] rounded-xl border-2 border-black dark:border-[#3A3A3A] p-3 shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#000]"
              >
                <LogIn size={18} />
                <span>Vendor Login</span>
              </Link>
              <Link
                onClick={closeMobileMenu}
                to="/onboard"
                className="flex items-center justify-center gap-2 whitespace-nowrap min-h-[48px] font-display font-extrabold uppercase tracking-wide bg-[#D63F12] hover:bg-[#BF360E] text-white text-center rounded-xl border-2 border-black dark:border-white/25 p-3 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600]"
              >
                <span>Start Free Store</span>
                <Zap size={16} className="fill-current shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default LandingNavbar;
