import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Store, Phone, KeyRound, MapPin, Clock, Package,
  Truck, CreditCard, ChefHat, Check, CheckCircle2,
  ChevronRight, ChevronLeft, Loader2, Sparkles, Plus,
  Trash2, Copy, ExternalLink, QrCode, ArrowRight,
  ShieldCheck, AlertCircle, MessageCircle, Mail,
  Lock, Eye, EyeOff, Sun, Moon
} from 'lucide-react';
import { vendorService } from '../services/vendorService';
import { adminService } from '../services/adminService';
import { getApiErrorMessage, resolveAssetUrl } from '../services/api';
import { buildBotWhatsAppUrl } from '../config/constants';
import { usePageMeta } from '../hooks/usePageMeta';
import { trackEvent } from '../utils/analytics';
import BankAccountSelector from '../components/vendor/BankAccountSelector';

const AREA_PRESETS = [
  'Lekki Phase 1, Lagos',
  'Yaba, Lagos',
  'Wuse 2, Abuja',
  'Bodija, Ibadan',
];

const STARTER_MENU_PRESETS = [
  { name: 'Jollof Rice & Chicken', price: 2500, category: 'Rice' },
  { name: 'Fried Rice & Beef', price: 2200, category: 'Rice' },
  { name: 'Amala & Gbegiri / Ewedu', price: 2000, category: 'Swallow' },
  { name: 'Chicken Shawarma', price: 1800, category: 'Grills & Snacks' },
  { name: 'Cold Soft Drink', price: 500, category: 'Drinks' },
];

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');

const WEAK_PINS = new Set([
  '0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999',
  '1234', '4321', '0123', '9876', '2580', '1212',
]);

const isStrongPassword = (pwd) =>
  pwd.length >= 8 && /[A-Za-z]/.test(pwd) && /\d/.test(pwd);

const STEPS = [
  { id: 'basics', title: 'Store Basics', icon: Store },
  { id: 'account', title: 'Account & WhatsApp', icon: Lock },
  { id: 'fulfillment', title: 'Delivery & Pickup', icon: Truck },
  { id: 'banking', title: 'Bank Account', icon: CreditCard },
  { id: 'menu', title: 'Starter Menu', icon: ChefHat },
];

const getInputClass = (hasError) =>
  `w-full bg-[#FAF7EE] dark:bg-[#111111] border-2 rounded-xl px-4 py-3 text-base font-semibold text-gray-950 dark:text-[#FAFAFA] caret-[#FA6131] placeholder:text-gray-500 dark:placeholder:text-[#737373] focus:outline-none focus:ring-3 transition-colors ${
    hasError
      ? 'border-red-600 dark:border-red-500 focus:border-red-600 focus:ring-red-500/20'
      : 'border-black/80 dark:border-[#333333] focus:border-[#FA6131] focus:ring-[#FA6131]/20'
  }`;

const OnboardVendorForm = () => {
  const navigate = useNavigate();

  usePageMeta({
    title: 'Start Your Free Store | Bukka AI',
    description:
      'Set up your food business on Bukka AI for free during our early vendor pilot. Receive paid WhatsApp orders and verified Nigerian bank payouts.',
    canonicalPath: '/onboard',
  });

  const [isDarkMode, setIsDarkMode] = useState(
    () => localStorage.getItem('bukka_theme') === 'dark'
  );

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

  const [currentStep, setCurrentStep] = useState(0);
  const [fieldErrors, setFieldErrors] = useState({});

  // Store Basics
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [slug, setSlug] = useState('');
  const [isSlugManual] = useState(false);
  const [location, setLocation] = useState('');

  // Account & WhatsApp
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pin, setPin] = useState('');

  // Fulfillment
  const [containerCost, setContainerCost] = useState(150);
  const [offersDelivery, setOffersDelivery] = useState(true);
  const [offersPickup, setOffersPickup] = useState(true);
  const [deliveryFee, setDeliveryFee] = useState(500);
  const [openingTime, setOpeningTime] = useState('08:00');
  const [closingTime, setClosingTime] = useState('22:00');

  // Banking
  const [skipBankSetup, setSkipBankSetup] = useState(false);
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [bankResolved, setBankResolved] = useState(false);

  // Menu
  const [menuItems, setMenuItems] = useState([
    { name: 'Jollof Rice & Chicken', price: 2500, category: 'Rice' },
  ]);

  // Submission State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successData, setSuccessData] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const businessNameRef = useRef(null);
  const ownerNameRef = useRef(null);
  const whatsappRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const pinRef = useRef(null);

  useEffect(() => {
    if (!isSlugManual && businessName) {
      setSlug(slugify(businessName));
    }
  }, [businessName, isSlugManual]);

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleBankSelectionChange = useCallback((next) => {
    setBankCode(next.bankCode || '');
    setAccountNumber(next.accountNumber || '');
    setAccountName(next.accountName || '');
    setBankResolved(Boolean(next.verified));
    setFieldErrors((prev) => {
      if (!prev.bank) return prev;
      const copy = { ...prev };
      delete copy.bank;
      return copy;
    });
  }, []);

  const handleAddPresetItem = (preset) => {
    if (!menuItems.some((i) => i.name.toLowerCase() === preset.name.toLowerCase())) {
      setMenuItems([...menuItems, { ...preset }]);
    }
  };

  const handleCustomItemChange = (index, field, value) => {
    const updated = [...menuItems];
    updated[index][field] = value;
    setMenuItems(updated);
  };

  const handleRemoveMenuItem = (index) => {
    setMenuItems(menuItems.filter((_, i) => i !== index));
  };

  const handleAddNewMenuItem = () => {
    setMenuItems([...menuItems, { name: '', price: '', category: 'Main Meal' }]);
  };

  const isPinWeak = pin.length === 4 && WEAK_PINS.has(pin);
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const validateCurrentStep = () => {
    const nextErrors = {};

    if (currentStep === 0) {
      if (businessName.trim().length < 2) {
        nextErrors.businessName = 'Enter your business or kitchen name.';
      }
      if (ownerName.trim().length < 2) {
        nextErrors.ownerName = 'Enter the owner or manager full name.';
      }
      if (Object.keys(nextErrors).length > 0) {
        setFieldErrors(nextErrors);
        if (nextErrors.businessName) businessNameRef.current?.focus();
        else if (nextErrors.ownerName) ownerNameRef.current?.focus();
        return false;
      }
    }

    if (currentStep === 1) {
      if (whatsappNumber.replace(/\D/g, '').length < 10) {
        nextErrors.whatsappNumber = 'Enter a valid 10 to 11 digit WhatsApp phone number.';
      }
      if (!isEmailValid) {
        nextErrors.email = 'Enter a valid business email address.';
      }
      if (!isStrongPassword(password)) {
        nextErrors.password = 'Use at least 8 characters with both a letter and a number.';
      }
      if (!confirmPassword || password !== confirmPassword) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
      if (pin.trim().length !== 4 || WEAK_PINS.has(pin.trim())) {
        nextErrors.pin = WEAK_PINS.has(pin.trim())
          ? 'Avoid easy PINs like 1234 or 0000.'
          : 'Enter a 4-digit security PIN.';
      }
      if (Object.keys(nextErrors).length > 0) {
        setFieldErrors(nextErrors);
        if (nextErrors.whatsappNumber) whatsappRef.current?.focus();
        else if (nextErrors.email) emailRef.current?.focus();
        else if (nextErrors.password) passwordRef.current?.focus();
        else if (nextErrors.confirmPassword) confirmPasswordRef.current?.focus();
        else if (nextErrors.pin) pinRef.current?.focus();
        return false;
      }
    }

    if (currentStep === 2) {
      if (!offersDelivery && !offersPickup) {
        nextErrors.fulfillment = 'Enable at least Delivery or Pickup so customers can place orders.';
        setFieldErrors(nextErrors);
        return false;
      }
    }

    if (currentStep === 3) {
      if (
        !skipBankSetup &&
        !(bankCode && accountNumber.length === 10 && bankResolved && accountName.trim().length >= 2)
      ) {
        nextErrors.bank = 'Verify your 10-digit bank account above, or check "Skip bank setup for now".';
        setFieldErrors(nextErrors);
        return false;
      }
    }

    setFieldErrors({});
    return true;
  };

  const handleNextStep = () => {
    if (!validateCurrentStep()) return;
    trackEvent('onboard_step_complete', {
      step: currentStep + 1,
      step_id: STEPS[currentStep].id,
    });
    setError(null);
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    setLoading(true);
    setError(null);

    const formattedHours = `${openingTime} - ${closingTime}`;
    const cleanPhone = whatsappNumber.replace(/\D/g, '');

    const payload = {
      business_name: businessName.trim(),
      owner_name: ownerName.trim(),
      email: email.trim().toLowerCase(),
      password,
      slug: slug || slugify(businessName),
      whatsapp_number: cleanPhone,
      pin: pin.trim(),
      location: location.trim() || undefined,
      hours: formattedHours,
      container_cost: Number(containerCost) || 0,
      offers_delivery: Boolean(offersDelivery),
      offers_pickup: Boolean(offersPickup),
      delivery_fee: offersDelivery ? Number(deliveryFee) || 0 : 0,
      bank_code: !skipBankSetup && bankCode ? bankCode : undefined,
      account_number: !skipBankSetup && accountNumber ? accountNumber : undefined,
      account_name: !skipBankSetup && accountName.trim() ? accountName.trim() : undefined,
      menu_items: menuItems
        .filter((item) => item.name && item.price !== '')
        .map((item) => ({
          name: item.name.trim(),
          price: Number(item.price),
          category: item.category?.trim() || 'General',
        })),
    };

    try {
      const isAdmin = Boolean(sessionStorage.getItem('admin_access_token'));
      const res = isAdmin
        ? await adminService.onboardVendor(payload)
        : await vendorService.selfRegister(payload);

      setSuccessData({
        ...res,
        business_name: businessName,
        whatsapp_number: cleanPhone,
        slug: res.slug || slug || slugify(businessName),
        pin: pin.trim(),
      });
      trackEvent('onboard_submitted', {
        skip_bank: skipBankSetup,
        menu_count: payload.menu_items.length,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Onboarding failed:', err);
      setError(getApiErrorMessage(err, 'Failed to complete registration. Please check details and try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (successData?.pairing_code) {
      navigator.clipboard.writeText(`/link ${successData.pairing_code}`);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleCopyOrderLink = () => {
    if (successData?.slug) {
      const link = buildBotWhatsAppUrl(`Hello, I want to order from ${successData.slug}`);
      navigator.clipboard.writeText(link);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const activeLogoSrc = isDarkMode ? '/bukkaai-logo-light.webp' : '/bukkaai-logo-dark.webp';

  const topHeader = (
    <header className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between gap-4">
      <Link
        to="/"
        className="inline-flex items-center gap-2 font-display font-bold text-xs sm:text-sm text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white transition-colors rounded-lg py-1.5"
      >
        <ChevronLeft size={16} className="stroke-[2.5]" />
        <span>Back to Bukka AI</span>
      </Link>

      <div className="flex items-center gap-3">
        <Link to="/" className="rounded-lg">
          <img
            src={activeLogoSrc}
            alt="Bukka AI"
            width={36}
            height={36}
            className="h-9 w-auto"
          />
        </Link>
        <button
          type="button"
          onClick={() => setIsDarkMode((prev) => !prev)}
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-black dark:text-[#FFE600] bg-white dark:bg-[#171717] border-2 border-black dark:border-[#333333] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
        >
          {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );

  /* ═══════════════════════════════════════════════════════════════════════
     SUCCESS STATE (1-Tap WhatsApp Connect & Launchpad)
     ═══════════════════════════════════════════════════════════════════════ */
  if (successData) {
    const qrImageUrl = resolveAssetUrl(successData.qr_image_url);
    const waLinkUrl =
      successData.whatsapp_link_url || buildBotWhatsAppUrl(`/link ${successData.pairing_code}`);

    return (
      <div className="min-h-screen bg-[#FAF7EE] dark:bg-[#0D0D0D] text-gray-950 dark:text-[#FAFAFA] pb-14 transition-colors">
        {topHeader}
        <main className="max-w-xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-[#25D366] border-3 border-black flex items-center justify-center mx-auto text-black shadow-[4px_4px_0px_0px_#000]">
              <CheckCircle2 size={34} className="stroke-[2.5]" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-gray-950 dark:text-[#FAFAFA]">
              {successData.business_name} is ready!
            </h1>
            <p className="text-sm text-gray-700 dark:text-[#B5B5B5] max-w-md mx-auto font-medium">
              Your store is set up for WhatsApp food ordering. Tap below to link your incoming kitchen alerts.
            </p>
          </div>

          {/* Step 1: 1-Tap WhatsApp Link */}
          <div className="rounded-3xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-6 sm:p-8 space-y-5 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#2A2A2A]">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md border-2 border-black bg-[#25D366] text-black text-xs font-display font-black uppercase tracking-wider">
              <MessageCircle size={14} className="stroke-[2.5]" />
              <span>Step 1 · Connect WhatsApp Bot</span>
            </div>

            <div>
              <h2 className="font-display text-xl font-black text-gray-950 dark:text-[#FAFAFA] mb-1">
                Link Incoming Kitchen Alerts
              </h2>
              <p className="text-xs sm:text-sm text-gray-700 dark:text-[#B5B5B5] font-medium">
                Tap below to open WhatsApp on this device and send the pre-filled verification command.
              </p>
            </div>

            <a
              href={waLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_link_tap')}
              className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-black font-display font-black text-base uppercase tracking-wide border-2 border-black shadow-[4px_4px_0px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
            >
              <MessageCircle size={20} className="stroke-[2.5]" />
              <span>Connect WhatsApp in 1 Tap</span>
            </a>

            <div className="bg-[#FAF7EE] dark:bg-[#111111] border-2 border-black/15 dark:border-[#2E2E2E] rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-gray-600 dark:text-[#8A8A8A] font-semibold">Or send manually on WhatsApp:</span>
                <div className="font-mono font-bold text-gray-950 dark:text-[#FAFAFA] tracking-wider">
                  /link {successData.pairing_code}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#1C1C1C] border-2 border-black dark:border-[#333333] text-gray-950 dark:text-[#FAFAFA] font-display font-bold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
              >
                {copiedCode ? <Check size={13} className="text-[#128C7E] dark:text-[#25D366]" /> : <Copy size={13} />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {successData.payout_ready === false && (
            <div className="bg-[#FEF08A] dark:bg-[#FFE600] border-2 border-black rounded-2xl p-4 flex items-start gap-3 text-xs text-black font-semibold shadow-[3px_3px_0px_0px_#000]">
              <AlertCircle size={17} className="shrink-0 mt-0.5 stroke-[2.5]" />
              <div className="space-y-1">
                <p className="font-display font-black">Payout Bank Account Pending</p>
                <p className="leading-relaxed">
                  Your storefront menu is live for browsing, and online checkout activates as soon as you add a verified Nigerian bank account in{' '}
                  <strong>Vendor Settings &rarr; Banking &amp; Payouts</strong>.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-5 flex flex-col justify-between space-y-4 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A]">
              <div>
                <span className="text-[11px] font-display font-black uppercase tracking-wider text-[#FA6131] flex items-center gap-1">
                  <ShieldCheck size={13} />
                  Vendor Portal
                </span>
                <h3 className="font-display text-base font-black text-gray-950 dark:text-[#FAFAFA] mt-1">
                  Manage Live Orders &amp; Menu
                </h3>
                <p className="text-xs text-gray-600 dark:text-[#A3A3A3] mt-1 font-medium">
                  Sign in using your email or WhatsApp number and the password you just created.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/vendor/login')}
                className="w-full py-3 rounded-xl bg-[#FA6131] hover:bg-[#ff7244] border-2 border-black text-white font-display font-black text-xs uppercase tracking-wide shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#FFE600] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Go to Vendor Login</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-5 flex flex-col justify-between space-y-4 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A]">
              <div>
                <span className="text-[11px] font-display font-black uppercase tracking-wider text-[#128C7E] dark:text-[#2CD6EB] flex items-center gap-1">
                  <ExternalLink size={13} />
                  Ordering Storefront
                </span>
                <h3 className="font-display text-base font-black text-gray-950 dark:text-[#FAFAFA] mt-1">
                  Your Store Menu Link
                </h3>
                <p className="text-xs text-gray-600 dark:text-[#A3A3A3] mt-1 font-mono truncate">
                  bukkaai.com/order/{successData.slug}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/order/${successData.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 rounded-xl bg-[#FAF7EE] dark:bg-[#111111] border-2 border-black dark:border-[#333333] text-gray-950 dark:text-[#FAFAFA] font-display font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ExternalLink size={13} />
                  <span>Preview</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyOrderLink}
                  className="px-3.5 py-3 rounded-xl bg-[#FFE600] border-2 border-black text-black font-display font-bold text-xs transition-colors shrink-0 cursor-pointer"
                  title="Copy WhatsApp ordering link"
                >
                  {copiedLink ? <Check size={14} className="stroke-[3]" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          </div>

          {qrImageUrl && (
            <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-5 flex items-center justify-between gap-4 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A]">
              <div className="space-y-1">
                <span className="text-sm font-display font-black text-gray-950 dark:text-[#FAFAFA] flex items-center gap-1.5">
                  <QrCode size={16} className="text-[#FA6131]" />
                  Store Order QR Code
                </span>
                <p className="text-xs text-gray-600 dark:text-[#A3A3A3] max-w-xs font-medium">
                  Print and place this at your counter or tables, or share your store link on WhatsApp and Instagram.
                </p>
              </div>
              <img
                src={qrImageUrl}
                alt="Store QR"
                className="w-16 h-16 rounded-xl bg-white p-1 object-contain shrink-0 border-2 border-black"
              />
            </div>
          )}
        </main>
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5-STEP ONBOARDING FORM (Warm Cream / Black Paper & Solid Ink)
     ═══════════════════════════════════════════════════════════════════════ */
  const activeStepObj = STEPS[currentStep];

  return (
    <div className="min-h-screen bg-[#FAF7EE] dark:bg-[#0D0D0D] text-gray-950 dark:text-[#FAFAFA] pb-14 transition-colors">
      {topHeader}

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Page Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border-2 border-black bg-[#FFE600] text-black font-display font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000]">
            <span>Early Vendor Pilot · ₦0 Fee</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-gray-950 dark:text-[#FAFAFA]">
            Set Up Your Kitchen
          </h1>
          <p className="text-sm text-gray-700 dark:text-[#A3A3A3] max-w-md mx-auto font-medium">
            Receive paid WhatsApp orders, configure pickup or delivery, and get verified bank payouts.
          </p>
        </div>

        {/* Responsive Stepper (Zero Truncation on Mobile) */}
        <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-3 sm:p-4 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A]">
          <div className="flex items-center justify-between gap-2">
            {STEPS.map((s, idx) => {
              const isDone = idx < currentStep;
              const isActive = idx === currentStep;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (idx < currentStep) {
                      setFieldErrors({});
                      setCurrentStep(idx);
                    }
                  }}
                  disabled={idx > currentStep}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-1.5 rounded-xl transition-all ${
                    idx < currentStep ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg border-2 font-display font-black text-xs flex items-center justify-center transition-colors ${
                      isActive
                        ? 'border-black bg-[#FA6131] text-white shadow-[2px_2px_0px_0px_#000]'
                        : isDone
                        ? 'border-black bg-[#25D366] text-black'
                        : 'border-black/20 dark:border-[#333333] bg-[#FAF7EE] dark:bg-[#111111] text-gray-500 dark:text-[#737373]'
                    }`}
                  >
                    {isDone ? <Check size={15} className="stroke-[3]" /> : idx + 1}
                  </span>
                  <span
                    className={`hidden sm:block text-[11px] font-display font-bold leading-tight text-center ${
                      isActive
                        ? 'text-gray-950 dark:text-[#FAFAFA]'
                        : isDone
                        ? 'text-gray-700 dark:text-[#B5B5B5]'
                        : 'text-gray-500 dark:text-[#737373]'
                    }`}
                  >
                    {s.title}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="sm:hidden mt-2 pt-2 border-t border-black/10 dark:border-[#262626] text-center font-display font-bold text-xs text-gray-800 dark:text-[#E5E5E5]">
            Step {currentStep + 1} of {STEPS.length}: {activeStepObj.title}
          </p>
        </div>

        {/* Global API Error */}
        {error && (
          <div
            role="alert"
            className="bg-red-50 dark:bg-[#261414] border-2 border-red-600/40 dark:border-red-500/40 text-red-800 dark:text-red-200 rounded-2xl p-4 text-sm font-semibold flex items-start gap-2.5"
          >
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Main Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-3xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-6 sm:p-8 space-y-6 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#2A2A2A]"
        >
          {/* STEP 0: Store Basics (3 clean fields) */}
          {currentStep === 0 && (
            <div className="space-y-5">
              <div className="border-b-2 border-black/10 dark:border-[#262626] pb-3.5">
                <h2 className="font-display text-lg sm:text-xl font-black text-gray-950 dark:text-[#FAFAFA] flex items-center gap-2">
                  <Store size={20} className="text-[#FA6131] stroke-[2.5]" />
                  <span>Store Basics</span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-[#A3A3A3] mt-1 font-medium">
                  Tell us your kitchen name and where you serve customers.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="onboard-business-name"
                  className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5]"
                >
                  Business / Kitchen Name <span className="text-[#FA6131]">*</span>
                </label>
                <input
                  ref={businessNameRef}
                  id="onboard-business-name"
                  type="text"
                  required
                  aria-invalid={Boolean(fieldErrors.businessName)}
                  placeholder="e.g. Mama Put Kitchen, Jollof Spot"
                  value={businessName}
                  onChange={(e) => {
                    setBusinessName(e.target.value);
                    clearFieldError('businessName');
                  }}
                  className={getInputClass(fieldErrors.businessName)}
                />
                {fieldErrors.businessName && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.businessName}
                  </p>
                )}
                {slug && (
                  <p className="text-xs text-gray-600 dark:text-[#8A8A8A] font-mono">
                    Store URL: bukkaai.com/order/{slug}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="onboard-owner-name"
                  className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5]"
                >
                  Owner / Manager Full Name <span className="text-[#FA6131]">*</span>
                </label>
                <input
                  ref={ownerNameRef}
                  id="onboard-owner-name"
                  type="text"
                  required
                  aria-invalid={Boolean(fieldErrors.ownerName)}
                  placeholder="e.g. Sade Afolabi"
                  value={ownerName}
                  onChange={(e) => {
                    setOwnerName(e.target.value);
                    clearFieldError('ownerName');
                  }}
                  className={getInputClass(fieldErrors.ownerName)}
                />
                {fieldErrors.ownerName && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.ownerName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="onboard-location"
                  className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] flex items-center gap-1.5"
                >
                  <MapPin size={14} className="text-[#2CD6EB]" />
                  <span>Kitchen Area / City</span>
                </label>
                <input
                  id="onboard-location"
                  type="text"
                  placeholder="e.g. Yaba, Lagos or Wuse 2, Abuja"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={getInputClass(false)}
                />
                <div className="flex flex-wrap gap-2 pt-1">
                  {AREA_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setLocation(preset)}
                      className="text-xs font-display font-bold bg-[#FAF7EE] dark:bg-[#111111] hover:bg-[#FFE600] dark:hover:bg-[#FFE600] text-gray-800 dark:text-[#E5E5E5] hover:text-black px-3 py-1.5 rounded-lg border-2 border-black/20 dark:border-[#333333] transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: Account & WhatsApp */}
          {currentStep === 1 && (
            <div className="space-y-5">
              <div className="border-b-2 border-black/10 dark:border-[#262626] pb-3.5">
                <h2 className="font-display text-lg sm:text-xl font-black text-gray-950 dark:text-[#FAFAFA] flex items-center gap-2">
                  <Lock size={20} className="text-[#FA6131] stroke-[2.5]" />
                  <span>Account &amp; WhatsApp Security</span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-[#A3A3A3] mt-1 font-medium">
                  Set where paid order alerts go and protect your dashboard and payout settings.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div className="space-y-1.5">
                  <label
                    htmlFor="onboard-whatsapp"
                    className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] flex items-center gap-1.5 min-h-[20px]"
                  >
                    <Phone size={13} className="text-[#128C7E] dark:text-[#25D366]" />
                    <span>WhatsApp Phone</span> <span className="text-[#FA6131]">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-display font-black text-gray-600 dark:text-[#8A8A8A]">
                      +234
                    </span>
                    <input
                      ref={whatsappRef}
                      id="onboard-whatsapp"
                      type="tel"
                      inputMode="tel"
                      required
                      aria-invalid={Boolean(fieldErrors.whatsappNumber)}
                      placeholder="803 123 4567"
                      value={whatsappNumber}
                      onChange={(e) => {
                        setWhatsappNumber(e.target.value);
                        clearFieldError('whatsappNumber');
                      }}
                      className={`${getInputClass(fieldErrors.whatsappNumber)} pl-14`}
                    />
                  </div>
                  {fieldErrors.whatsappNumber ? (
                    <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                      {fieldErrors.whatsappNumber}
                    </p>
                  ) : (
                    <p className="text-[11px] text-gray-600 dark:text-[#8A8A8A]">
                      Paid order alerts will be sent here.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="onboard-email"
                    className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] flex items-center gap-1.5 min-h-[20px]"
                  >
                    <Mail size={13} className="text-[#FA6131]" />
                    <span>Business Email</span> <span className="text-[#FA6131]">*</span>
                  </label>
                  <input
                    ref={emailRef}
                    id="onboard-email"
                    type="email"
                    autoComplete="email"
                    required
                    aria-invalid={Boolean(fieldErrors.email)}
                    placeholder="kitchen@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    className={getInputClass(fieldErrors.email)}
                  />
                  {fieldErrors.email ? (
                    <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                      {fieldErrors.email}
                    </p>
                  ) : (
                    <p className="text-[11px] text-gray-600 dark:text-[#8A8A8A]">
                      Used for sign-in and password resets.
                    </p>
                  )}
                </div>
              </div>

              {/* Password Box */}
              <div className="rounded-2xl border-2 border-black/15 dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#111111] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] flex items-center gap-1.5">
                    <Lock size={13} className="text-[#FA6131]" />
                    <span>Dashboard Password</span> <span className="text-[#FA6131]">*</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-display font-bold text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <input
                      ref={passwordRef}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      aria-invalid={Boolean(fieldErrors.password)}
                      placeholder="Password (min. 8 chars)"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError('password');
                      }}
                      className={getInputClass(fieldErrors.password)}
                    />
                    {fieldErrors.password && (
                      <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>
                  <div>
                    <input
                      ref={confirmPasswordRef}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      aria-invalid={Boolean(fieldErrors.confirmPassword)}
                      placeholder="Confirm password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearFieldError('confirmPassword');
                      }}
                      className={getInputClass(fieldErrors.confirmPassword)}
                    />
                    {fieldErrors.confirmPassword && (
                      <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                        {fieldErrors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium">
                  <span className={password.length >= 8 ? 'text-emerald-700 dark:text-[#25D366]' : 'text-gray-600 dark:text-[#8A8A8A]'}>
                    {password.length >= 8 ? '✓' : '•'} 8+ characters
                  </span>
                  <span className={/[A-Za-z]/.test(password) && /\d/.test(password) ? 'text-emerald-700 dark:text-[#25D366]' : 'text-gray-600 dark:text-[#8A8A8A]'}>
                    {/[A-Za-z]/.test(password) && /\d/.test(password) ? '✓' : '•'} Letter &amp; number
                  </span>
                </div>
              </div>

              {/* 4-Digit Security PIN */}
              <div className="space-y-1.5">
                <label
                  htmlFor="onboard-pin"
                  className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] flex items-center gap-1.5"
                >
                  <KeyRound size={14} className="text-[#FA6131]" />
                  <span>4-Digit Payout &amp; Security PIN</span> <span className="text-[#FA6131]">*</span>
                </label>
                <input
                  ref={pinRef}
                  id="onboard-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  aria-invalid={Boolean(fieldErrors.pin) || isPinWeak}
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                    clearFieldError('pin');
                  }}
                  className={`${getInputClass(Boolean(fieldErrors.pin) || isPinWeak)} max-w-[200px] text-center tracking-[0.45em] font-display font-black tabular-nums`}
                />
                {fieldErrors.pin || isPinWeak ? (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.pin || 'Avoid easy PINs like 1234 or 0000.'}
                  </p>
                ) : (
                  <p className="text-xs text-gray-600 dark:text-[#8A8A8A]">
                    Protects instant bank withdrawals, bank updates, and paid order cancellations.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: Delivery & Pickup */}
          {currentStep === 2 && (
            <div className="space-y-5">
              <div className="border-b-2 border-black/10 dark:border-[#262626] pb-3.5">
                <h2 className="font-display text-lg sm:text-xl font-black text-gray-950 dark:text-[#FAFAFA] flex items-center gap-2">
                  <Truck size={20} className="text-[#2CD6EB] stroke-[2.5]" />
                  <span>Delivery, Pickup &amp; Packaging</span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-[#A3A3A3] mt-1 font-medium">
                  Set your takeaway pack fee, delivery or pickup options, and daily kitchen hours.
                </p>
              </div>

              {fieldErrors.fulfillment && (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                  {fieldErrors.fulfillment}
                </p>
              )}

              {/* Takeaway Pack Fee */}
              <div className="rounded-2xl border-2 border-black/15 dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#111111] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] flex items-center gap-1.5">
                    <Package size={14} className="text-[#FA6131]" />
                    <span>Takeaway Container Fee (Per Pack)</span>
                  </label>
                  <span className="text-[11px] font-display font-black px-2 py-0.5 rounded-md border border-black bg-[#FFE600] text-black">
                    Added at checkout
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {[0, 150, 200, 250, 300].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setContainerCost(preset)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-display font-bold border-2 transition-all cursor-pointer ${
                        Number(containerCost) === preset
                          ? 'bg-[#FA6131] border-black text-white shadow-[2px_2px_0px_0px_#000]'
                          : 'bg-white dark:bg-[#171717] border-black/25 dark:border-[#333333] text-gray-800 dark:text-[#E5E5E5] hover:border-black'
                      }`}
                    >
                      {preset === 0 ? 'Free (₦0)' : `₦${preset}`}
                    </button>
                  ))}
                  <div className="relative w-28">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500">₦</span>
                    <input
                      type="number"
                      min="0"
                      step="50"
                      value={containerCost}
                      onChange={(e) => setContainerCost(e.target.value)}
                      className="w-full bg-white dark:bg-[#171717] border-2 border-black/80 dark:border-[#333333] rounded-xl pl-7 pr-3 py-2 text-sm font-bold text-gray-950 dark:text-[#FAFAFA] focus:outline-none focus:border-[#FA6131]"
                    />
                  </div>
                </div>
              </div>

              {/* Service Modes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    offersDelivery
                      ? 'bg-[#FAF7EE] dark:bg-[#111111] border-black dark:border-[#3A3A3A]'
                      : 'bg-gray-100/70 dark:bg-[#111111]/60 border-black/15 dark:border-[#262626] opacity-75'
                  }`}
                >
                  <label className="flex items-center justify-between mb-2 cursor-pointer">
                    <span className="font-display text-sm font-black text-gray-950 dark:text-[#FAFAFA] flex items-center gap-1.5">
                      <Truck size={15} className="text-[#2CD6EB]" />
                      <span>Delivery</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={offersDelivery}
                      onChange={(e) => {
                        setOffersDelivery(e.target.checked);
                        clearFieldError('fulfillment');
                      }}
                      className="w-5 h-5 accent-[#FA6131] rounded cursor-pointer"
                    />
                  </label>
                  <p className="text-xs text-gray-600 dark:text-[#A3A3A3] mb-3">
                    Dispatch orders to customers in your delivery areas.
                  </p>
                  {offersDelivery && (
                    <div className="pt-2.5 border-t border-black/10 dark:border-[#262626] space-y-1.5">
                      <label className="block font-display text-[11px] font-bold text-gray-700 dark:text-[#B5B5B5] uppercase">
                        Base Delivery Fee
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500">₦</span>
                        <input
                          type="number"
                          min="0"
                          step="50"
                          value={deliveryFee}
                          onChange={(e) => setDeliveryFee(e.target.value)}
                          className="w-full bg-white dark:bg-[#171717] border-2 border-black/80 dark:border-[#333333] rounded-xl pl-7 pr-3 py-2 text-sm font-bold text-gray-950 dark:text-[#FAFAFA] focus:outline-none focus:border-[#FA6131]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    offersPickup
                      ? 'bg-[#FAF7EE] dark:bg-[#111111] border-black dark:border-[#3A3A3A]'
                      : 'bg-gray-100/70 dark:bg-[#111111]/60 border-black/15 dark:border-[#262626] opacity-75'
                  }`}
                >
                  <label className="flex items-center justify-between mb-2 cursor-pointer">
                    <span className="font-display text-sm font-black text-gray-950 dark:text-[#FAFAFA] flex items-center gap-1.5">
                      <Store size={15} className="text-[#128C7E] dark:text-[#25D366]" />
                      <span>Pickup / Dine-In</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={offersPickup}
                      onChange={(e) => {
                        setOffersPickup(e.target.checked);
                        clearFieldError('fulfillment');
                      }}
                      className="w-5 h-5 accent-[#FA6131] rounded cursor-pointer"
                    />
                  </label>
                  <p className="text-xs text-gray-600 dark:text-[#A3A3A3]">
                    Customers can pick up pre-paid orders directly at your counter or kitchen.
                  </p>
                </div>
              </div>

              {/* Operating Hours */}
              <div className="rounded-2xl border-2 border-black/15 dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#111111] p-4 space-y-3">
                <span className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] flex items-center gap-1.5">
                  <Clock size={14} className="text-[#FA6131]" />
                  <span>Daily Kitchen Hours</span>
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="onboard-open" className="block text-xs font-bold text-gray-600 dark:text-[#A3A3A3] mb-1">
                      Opens
                    </label>
                    <input
                      id="onboard-open"
                      type="time"
                      value={openingTime}
                      onChange={(e) => setOpeningTime(e.target.value)}
                      className="w-full bg-white dark:bg-[#171717] border-2 border-black/80 dark:border-[#333333] rounded-xl px-3 py-2.5 text-sm font-bold text-gray-950 dark:text-[#FAFAFA] focus:outline-none focus:border-[#FA6131]"
                    />
                  </div>
                  <div>
                    <label htmlFor="onboard-close" className="block text-xs font-bold text-gray-600 dark:text-[#A3A3A3] mb-1">
                      Closes
                    </label>
                    <input
                      id="onboard-close"
                      type="time"
                      value={closingTime}
                      onChange={(e) => setClosingTime(e.target.value)}
                      className="w-full bg-white dark:bg-[#171717] border-2 border-black/80 dark:border-[#333333] rounded-xl px-3 py-2.5 text-sm font-bold text-gray-950 dark:text-[#FAFAFA] focus:outline-none focus:border-[#FA6131]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Bank Account */}
          {currentStep === 3 && (
            <div className="space-y-5">
              <div className="border-b-2 border-black/10 dark:border-[#262626] pb-3.5">
                <h2 className="font-display text-lg sm:text-xl font-black text-gray-950 dark:text-[#FAFAFA] flex items-center gap-2">
                  <CreditCard size={20} className="text-[#128C7E] dark:text-[#25D366] stroke-[2.5]" />
                  <span>Bank Account for Payouts</span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-[#A3A3A3] mt-1 font-medium">
                  Receive automatic daily payouts or withdraw verified earnings anytime with your 4-digit PIN.
                </p>
              </div>

              {!skipBankSetup ? (
                <BankAccountSelector
                  bankCode={bankCode}
                  accountNumber={accountNumber}
                  accountName={accountName}
                  verified={bankResolved}
                  onChange={handleBankSelectionChange}
                />
              ) : (
                <div className="bg-[#FEF08A] dark:bg-[#FFE600] border-2 border-black rounded-2xl p-4 space-y-1 text-xs text-black font-semibold">
                  <p className="font-display font-black">Bank setup skipped for now</p>
                  <p className="leading-relaxed">
                    Your store will launch in <strong>Payout Pending</strong> mode. Customers can browse your menu, and online checkout activates as soon as you verify your bank in Settings &rarr; Banking &amp; Payouts.
                  </p>
                </div>
              )}

              {fieldErrors.bank && (
                <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                  {fieldErrors.bank}
                </p>
              )}

              <div className="pt-3 border-t-2 border-black/10 dark:border-[#262626]">
                <label className="flex items-center gap-2.5 text-sm font-semibold text-gray-800 dark:text-[#E5E5E5] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={skipBankSetup}
                    onChange={(e) => {
                      setSkipBankSetup(e.target.checked);
                      clearFieldError('bank');
                    }}
                    className="w-5 h-5 accent-[#FA6131] rounded cursor-pointer"
                  />
                  <span>Skip bank setup for now (add later in Settings)</span>
                </label>
              </div>
            </div>
          )}

          {/* STEP 4: Starter Menu */}
          {currentStep === 4 && (
            <div className="space-y-5">
              <div className="border-b-2 border-black/10 dark:border-[#262626] pb-3.5 flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-black text-gray-950 dark:text-[#FAFAFA] flex items-center gap-2">
                    <ChefHat size={20} className="text-[#FA6131] stroke-[2.5]" />
                    <span>Starter Menu</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-[#A3A3A3] mt-1 font-medium">
                    Add a few popular dishes to start. You can edit your full menu anytime from your dashboard.
                  </p>
                </div>
                <span className="shrink-0 text-xs font-display font-black px-2.5 py-1 rounded-md border-2 border-black bg-[#FFE600] text-black">
                  {menuItems.length} {menuItems.length === 1 ? 'Item' : 'Items'}
                </span>
              </div>

              {/* 1-Tap Popular Dishes */}
              <div className="rounded-2xl border-2 border-black/15 dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#111111] p-4 space-y-2.5">
                <span className="font-display text-xs font-black uppercase tracking-wider text-gray-700 dark:text-[#B5B5B5] flex items-center gap-1.5">
                  <Sparkles size={13} className="text-[#FA6131]" />
                  <span>1-Tap Popular Dishes</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {STARTER_MENU_PRESETS.map((preset) => {
                    const alreadyAdded = menuItems.some(
                      (i) => i.name.toLowerCase() === preset.name.toLowerCase()
                    );
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => handleAddPresetItem(preset)}
                        disabled={alreadyAdded}
                        className={`text-xs font-display font-bold px-3 py-2 rounded-xl border-2 transition-all flex items-center gap-1.5 ${
                          alreadyAdded
                            ? 'bg-gray-100 dark:bg-[#1A1A1A] border-black/10 dark:border-[#262626] text-gray-500 cursor-default'
                            : 'bg-white dark:bg-[#171717] border-black dark:border-[#333333] text-gray-950 dark:text-[#FAFAFA] hover:bg-[#FFE600] hover:text-black cursor-pointer'
                        }`}
                      >
                        <span>{preset.name}</span>
                        <span className="text-[11px] font-mono opacity-75">₦{preset.price}</span>
                        {alreadyAdded ? <Check size={13} className="text-[#128C7E] dark:text-[#25D366]" /> : <Plus size={13} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editable Items */}
              <div className="space-y-3">
                {menuItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border-2 border-black/20 dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#111111] p-3.5 flex items-center gap-2.5"
                  >
                    <span className="text-xs font-display font-black text-gray-500 w-5 text-center shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <input
                        type="text"
                        placeholder="Dish name (e.g. Jollof Rice)"
                        value={item.name}
                        onChange={(e) => handleCustomItemChange(idx, 'name', e.target.value)}
                        className="w-full bg-transparent text-sm font-bold text-gray-950 dark:text-[#FAFAFA] placeholder:text-gray-500 focus:outline-none"
                      />
                    </div>
                    <div className="relative w-28 shrink-0">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500">₦</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="Price"
                        value={item.price}
                        onChange={(e) => handleCustomItemChange(idx, 'price', e.target.value)}
                        className="w-full bg-white dark:bg-[#171717] border-2 border-black/80 dark:border-[#333333] rounded-xl pl-6 pr-2.5 py-2 text-sm font-bold text-gray-950 dark:text-[#FAFAFA] focus:outline-none focus:border-[#FA6131]"
                      />
                    </div>
                    {menuItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMenuItem(idx)}
                        aria-label="Remove dish"
                        className="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddNewMenuItem}
                className="w-full py-3 rounded-xl bg-[#FAF7EE] dark:bg-[#111111] hover:bg-gray-100 dark:hover:bg-[#1C1C1C] border-2 border-dashed border-black/30 dark:border-[#3A3A3A] text-xs font-display font-bold text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus size={15} />
                <span>Add Another Dish</span>
              </button>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t-2 border-black/10 dark:border-[#262626]">
            {currentStep > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setFieldErrors({});
                  setCurrentStep((prev) => prev - 1);
                }}
                className="px-5 py-3 min-h-[44px] rounded-xl bg-[#FAF7EE] dark:bg-[#111111] hover:bg-gray-100 dark:hover:bg-[#222222] border-2 border-black dark:border-[#333333] text-sm font-display font-bold text-gray-950 dark:text-[#FAFAFA] shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#2A2A2A] transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ChevronLeft size={17} className="stroke-[2.5]" />
                <span>Back</span>
              </button>
            ) : (
              <Link
                to="/vendor/login"
                className="text-xs font-display font-bold text-gray-600 dark:text-[#A3A3A3] hover:text-black dark:hover:text-white underline underline-offset-4"
              >
                Already registered? Sign in
              </Link>
            )}

            {currentStep < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="px-6 py-3 min-h-[44px] rounded-xl bg-[#FA6131] hover:bg-[#ff7244] text-white text-sm font-display font-extrabold uppercase tracking-wide border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Continue</span>
                <ChevronRight size={17} className="stroke-[2.5]" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="px-7 py-3.5 min-h-[46px] rounded-xl bg-[#FA6131] hover:bg-[#ff7244] text-white text-sm font-display font-extrabold uppercase tracking-wide border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center gap-2 disabled:opacity-60 disabled:shadow-none cursor-pointer"
              >
                {loading ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />}
                <span>{loading ? 'Launching Kitchen...' : 'Launch My Kitchen'}</span>
              </button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
};

export default OnboardVendorForm;
