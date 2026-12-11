import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Mail, MapPin } from 'lucide-react';
import { SUPPORT_EMAIL } from '../config/constants';

const LandingFooter = () => {
  const [isDarkMode, setIsDarkMode] = useState(() =>
    document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    const syncTheme = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    };

    window.addEventListener('bukka-theme-change', syncTheme);
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      window.removeEventListener('bukka-theme-change', syncTheme);
      observer.disconnect();
    };
  }, []);

  const activeLogoSrc = isDarkMode ? '/bukkaai-logo-light.webp' : '/bukkaai-logo-dark.webp';

  return (
    <footer className="bg-[#FAF7EE] dark:bg-[#0D0D0D] border-t-3 border-black dark:border-[#262626] py-14 transition-colors">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Logo and Tagline */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2 group rounded-lg">
              <img
                src={activeLogoSrc}
                alt=""
                aria-hidden="true"
                width={40}
                height={40}
                className="h-9 w-auto shrink-0 transition-transform group-hover:scale-105"
              />
              <span className="font-display font-extrabold text-lg tracking-tight text-gray-950 dark:text-[#FAFAFA] whitespace-nowrap">
                Bukka <span className="text-[#D63F12] dark:text-[#FA6131]">AI</span>
              </span>
            </Link>
            <p className="font-sans text-sm text-gray-700 dark:text-[#A3A3A3] max-w-sm leading-relaxed font-medium">
              Accept orders in English or Pidgin, confirm payments automatically, and manage every order cleanly. Built for Nigerian food businesses.
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-display font-black uppercase tracking-wider bg-[#25D366] text-black border-2 border-black rounded shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A]">
                <MapPin size={13} className="stroke-[2.5]" />
                <span>Built For Nigerian Food Businesses</span>
              </span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="font-display font-black text-sm uppercase tracking-wider text-black dark:text-[#FAFAFA] mb-3 border-b-2 border-black dark:border-[#333333] pb-1 inline-block">
              Platform
            </h3>
            <ul className="space-y-1 text-sm font-semibold">
              <li>
                <Link to="/" className="inline-block py-1.5 text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/vendors" className="inline-block py-1.5 text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors">
                  Vendor Directory
                </Link>
              </li>
              <li>
                <Link to="/vendor/login" className="inline-block py-1.5 text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors">
                  Vendor Login
                </Link>
              </li>
              <li>
                <Link to="/guide" className="inline-block py-1.5 text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors">
                  Vendor Guide
                </Link>
              </li>
              <li>
                <Link to="/#features" className="inline-block py-1.5 text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/#pricing" className="inline-block py-1.5 text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="inline-block py-1.5 text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Legal Column */}
          <div>
            <h3 className="font-display font-black text-sm uppercase tracking-wider text-black dark:text-[#FAFAFA] mb-3 border-b-2 border-black dark:border-[#333333] pb-1 inline-block">
              Support &amp; Legal
            </h3>
            <ul className="space-y-1 text-sm font-semibold">
              <li>
                <Link to="/privacy" className="inline-block py-1.5 text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="inline-block py-1.5 text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/privacy#data-deletion" className="inline-block py-1.5 text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white hover:underline underline-offset-4 transition-colors">
                  Data Deletion
                </Link>
              </li>
              <li className="pt-2">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border-2 border-black dark:border-[#333333] bg-white dark:bg-[#171717] text-black dark:text-[#FAFAFA] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-xs font-bold"
                >
                  <Mail size={14} />
                  {SUPPORT_EMAIL}
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright section */}
        <div className="mt-12 pt-8 border-t-2 border-black/15 dark:border-[#262626] flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-display text-xs font-bold text-gray-700 dark:text-[#8A8A8A]">
            &copy; {new Date().getFullYear()} Bukka AI. All rights reserved.
          </p>
          <div className="flex items-center gap-2 px-3 py-1 rounded-md border-2 border-black bg-[#FFE600] text-black font-display font-extrabold text-xs shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A]">
            <Shield size={14} className="stroke-[2.5]" />
            <span>NDPA Compliant</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default LandingFooter;
