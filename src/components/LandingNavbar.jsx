import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon, Menu, X, LogIn, Store, Compass, Sparkles, MessageSquareQuote, Zap } from 'lucide-react';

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
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode((prev) => !prev);
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  return (
    <nav className="sticky top-0 z-50 bg-[#FAF7EE]/95 dark:bg-[#0D0D0D]/95 backdrop-blur-md border-b-3 border-black dark:border-[#262626] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo Section */}
          <Link to="/" className="flex-shrink-0 flex items-center gap-2.5 group rounded-lg">
            <img 
              src="/bukkaai-logo-dark.png" 
              alt="Bukka AI" 
              className="h-9 md:h-11 dark:hidden transition-transform group-hover:scale-105" 
            />
            <img 
              src="/bukkaai-logo-light.png" 
              alt="Bukka AI" 
              className="h-9 md:h-11 hidden dark:block transition-transform group-hover:scale-105" 
            />
          </Link>

          {/* Navigation Links */}
          <div className="hidden lg:flex space-x-2 items-center">
            <Link 
              to="/vendors" 
              className="font-display font-bold text-sm text-gray-900 dark:text-[#E5E5E5] px-3 py-1.5 rounded-lg border-2 border-transparent hover:border-black dark:hover:border-black hover:bg-[#FFE600] dark:hover:bg-[#FFE600] dark:hover:text-black hover:shadow-[2px_2px_0px_0px_#000] transition-all"
            >
              Vendors
            </Link>
            <a 
              href="#how-it-works" 
              className="font-display font-bold text-sm text-gray-900 dark:text-[#E5E5E5] px-3 py-1.5 rounded-lg border-2 border-transparent hover:border-black dark:hover:border-black hover:bg-[#2CD6EB] hover:text-black dark:hover:bg-[#2CD6EB] dark:hover:text-black hover:shadow-[2px_2px_0px_0px_#000] transition-all"
            >
              How It Works
            </a>
            <a 
              href="#features" 
              className="font-display font-bold text-sm text-gray-900 dark:text-[#E5E5E5] px-3 py-1.5 rounded-lg border-2 border-transparent hover:border-black dark:hover:border-black hover:bg-[#2CD6EB] hover:text-black dark:hover:bg-[#2CD6EB] dark:hover:text-black hover:shadow-[2px_2px_0px_0px_#000] transition-all"
            >
              Features
            </a>
            <a 
              href="#testimonials" 
              className="font-display font-bold text-sm text-gray-900 dark:text-[#E5E5E5] px-3 py-1.5 rounded-lg border-2 border-transparent hover:border-black dark:hover:border-black hover:bg-[#25D366] hover:text-black dark:hover:bg-[#25D366] dark:hover:text-black hover:shadow-[2px_2px_0px_0px_#000] transition-all"
            >
              Testimonials
            </a>
          </div>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <button 
              onClick={toggleTheme} 
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2.5 rounded-xl text-black dark:text-[#FFE600] bg-white dark:bg-[#171717] border-2 border-black dark:border-[#333333] shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#2A2A2A] hover:bg-[#FAF7EE] dark:hover:bg-[#222222] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#000] dark:hover:shadow-[1px_1px_0px_0px_#2A2A2A] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link
              to="/vendor/login"
              className="inline-flex items-center justify-center gap-1.5 font-display font-bold text-sm text-gray-950 dark:text-[#FAFAFA] bg-white dark:bg-[#171717] hover:bg-[#FAF7EE] dark:hover:bg-[#222222] px-4 py-2.5 rounded-xl border-2 border-black dark:border-[#333333] shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#000] dark:hover:shadow-[1px_1px_0px_0px_#2A2A2A] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
            >
              <LogIn size={15} className="stroke-[2.5]" />
              <span>Vendor Login</span>
            </Link>

            <Link 
              to="/onboard" 
              className="inline-flex items-center justify-center gap-1.5 font-display font-extrabold text-sm uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white px-5 py-2.5 rounded-xl border-2 border-black dark:border-black shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#000] dark:hover:shadow-[1px_1px_0px_0px_#FFE600] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
            >
              <span>Start Free Store</span>
              <Zap size={15} className="stroke-[2.5] fill-current" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-2">
            <button 
              onClick={toggleTheme} 
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2.5 rounded-lg text-black dark:text-[#FFE600] bg-white dark:bg-[#171717] border-2 border-black dark:border-[#333333] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button 
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
              aria-expanded={isMobileMenuOpen}
              className="p-2.5 rounded-lg text-black dark:text-[#FAFAFA] bg-white dark:bg-[#171717] border-2 border-black dark:border-[#333333] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
          
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#FAF7EE] dark:bg-[#141414] border-b-3 border-black dark:border-[#2E2E2E] shadow-[0px_6px_0px_0px_#000] dark:shadow-[0px_6px_0px_0px_#000]">
          <div className="px-6 py-5 space-y-3 flex flex-col">
            <Link 
              onClick={toggleMobileMenu} 
              to="/vendors" 
              className="flex items-center gap-2.5 font-display font-bold text-base text-black dark:text-[#FAFAFA] p-3 rounded-xl border-2 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#1C1C1C] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]"
            >
              <Store size={18} className="text-[#FA6131]" />
              <span>Vendors Directory</span>
            </Link>
            <a 
              onClick={toggleMobileMenu} 
              href="#how-it-works" 
              className="flex items-center gap-2.5 font-display font-bold text-base text-black dark:text-[#FAFAFA] p-3 rounded-xl border-2 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#1C1C1C] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]"
            >
              <Compass size={18} className="text-[#2CD6EB]" />
              <span>How It Works</span>
            </a>
            <a 
              onClick={toggleMobileMenu} 
              href="#features" 
              className="flex items-center gap-2.5 font-display font-bold text-base text-black dark:text-[#FAFAFA] p-3 rounded-xl border-2 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#1C1C1C] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]"
            >
              <Sparkles size={18} className="text-[#FFE600]" />
              <span>Features</span>
            </a>
            <a 
              onClick={toggleMobileMenu} 
              href="#testimonials" 
              className="flex items-center gap-2.5 font-display font-bold text-base text-black dark:text-[#FAFAFA] p-3 rounded-xl border-2 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#1C1C1C] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]"
            >
              <MessageSquareQuote size={18} className="text-[#25D366]" />
              <span>Testimonials</span>
            </a>
            <div className="pt-2 grid grid-cols-1 gap-3">
              <Link 
                onClick={toggleMobileMenu} 
                to="/vendor/login" 
                className="flex items-center justify-center gap-2 font-display font-bold text-base text-black dark:text-[#FAFAFA] bg-white dark:bg-[#222222] rounded-xl border-2 border-black dark:border-[#3A3A3A] p-3 shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#000]"
              >
                <LogIn size={18} />
                <span>Vendor Login</span>
              </Link>
              <Link 
                onClick={toggleMobileMenu} 
                to="/onboard" 
                className="flex items-center justify-center gap-2 font-display font-extrabold uppercase tracking-wide bg-[#FA6131] text-white text-center rounded-xl border-2 border-black p-3 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600]"
              >
                <span>Start Free Store</span>
                <Zap size={16} className="fill-current" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default LandingNavbar;
