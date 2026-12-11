import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  QrCode,
  MessageCircle,
  Wallet,
  ShieldCheck,
  TrendingUp,
  Clock,
  Zap,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Check,
  Rocket,
  Mail,
  Store,
  Utensils,
  ShoppingBag,
  ChefHat,
  XCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import bukkaScreenshot from '../../assets/bukkaaiscreenshot.webp';
import bukkaScreenshot2 from '../../assets/bukkaaiscreenshot2.webp';
import {
  SUPPORT_EMAIL,
  buildBotWhatsAppUrl,
  buildSupportWhatsAppUrl,
} from '../../config/constants';
import { usePageMeta } from '../../hooks/usePageMeta';
import { trackEvent } from '../../utils/analytics';

const DEMO_WA_URL = buildBotWhatsAppUrl(
  'Hi Auntie Chioma, I want to see Bukka AI in action!'
);

const SUPPORT_WA_URL = buildSupportWhatsAppUrl(
  'Hi Bukka AI team, I run a food business and would like help setting up my store.'
);

const businessTypes = [
  {
    title: 'Restaurants',
    description: 'Take dine-in, pickup, and WhatsApp delivery orders without counter chaos.',
    icon: Utensils,
    tint: 'bg-[#FFE600] text-black',
  },
  {
    title: 'Bukkas & Canteens',
    description: 'Cut lunch-hour queues and stop verifying bank transfer screenshots by hand.',
    icon: Store,
    tint: 'bg-[#2CD6EB] text-black',
  },
  {
    title: 'Takeaways & Cloud Kitchens',
    description: 'Drop your link in Instagram bio or WhatsApp Status and take pre-paid orders.',
    icon: ShoppingBag,
    tint: 'bg-[#25D366] text-black',
  },
  {
    title: 'Home-Based Food Vendors',
    description: 'Turn tray, bowl, and daily meal DMs into clean, confirmed paid tickets.',
    icon: ChefHat,
    tint: 'bg-[#FF80BF] text-black',
  },
];

const steps = [
  {
    stepNumber: '01',
    title: 'Share Your Link or QR',
    description:
      'Post your store link on WhatsApp Status and Instagram bio, or print your downloadable QR code for your counter or dining tables.',
    icon: QrCode,
    bgColor: 'bg-[#FEF08A] dark:bg-[#171717]',
    iconBg: 'bg-[#FFE600] text-black',
    badgeBg: 'bg-[#FFE600] text-black',
  },
  {
    stepNumber: '02',
    title: 'Auntie Chioma Takes the Order',
    description:
      'Your AI assistant chats in natural English or Pidgin, suggests cold drinks and extras, and sends customers straight to verified checkout.',
    icon: MessageCircle,
    bgColor: 'bg-[#BAE6FD] dark:bg-[#171717]',
    iconBg: 'bg-[#2CD6EB] text-black',
    badgeBg: 'bg-[#2CD6EB] text-black',
  },
  {
    stepNumber: '03',
    title: 'Cook on Verified Alerts',
    description:
      'Paid orders ping your WhatsApp and vendor dashboard immediately. Start cooking with confidence and receive daily settlement or withdraw anytime.',
    icon: Wallet,
    bgColor: 'bg-[#BBF7D0] dark:bg-[#171717]',
    iconBg: 'bg-[#25D366] text-black',
    badgeBg: 'bg-[#25D366] text-black',
  },
];

const highlights = [
  {
    title: 'Zero fake transfer anxiety',
    description:
      'Orders only hit your kitchen after payment webhooks confirm real funds. No more squinting at edited transfer screenshots.',
    icon: ShieldCheck,
    tag: 'SECURITY',
    tagColor: 'bg-[#25D366] text-black',
  },
  {
    title: 'Faster queues, happier customers',
    description:
      'Skip repetitive "how much is rice?" DMs and eliminate peak-hour bottlenecks at your counter or WhatsApp inbox.',
    icon: Clock,
    tag: 'SPEED',
    tagColor: 'bg-[#FFE600] text-black',
  },
  {
    title: 'Upsell built-in with every meal',
    description:
      'Auntie Chioma naturally suggests chilled drinks, extra proteins, and sides while taking each customer order.',
    icon: TrendingUp,
    tag: 'REVENUE',
    tagColor: 'bg-[#FA6131] text-white',
  },
  {
    title: 'Works with the phone you have',
    description:
      'No tablet, POS machine, or special hardware required. Manage live orders and menu stock right from your phone.',
    icon: Zap,
    tag: 'SIMPLE',
    tagColor: 'bg-[#2CD6EB] text-black',
  },
];

const faqs = [
  {
    question: 'Do I need a new WhatsApp number?',
    answer:
      'No. You keep your existing WhatsApp number. Customers chat with Auntie Chioma through your store link or QR code, and verified paid order alerts land straight in your WhatsApp after a 1-tap /link pairing.',
  },
  {
    question: 'How and when do I get paid?',
    answer:
      'Customers pay through verified Bachs checkout before your kitchen receives the order. Verified earnings settle daily to your Nigerian bank account, or you can request an instant PIN-authorized bank withdrawal from your vendor dashboard.',
  },
  {
    question: 'How much does Bukka AI cost?',
    answer:
      'Bukka AI is free for food businesses during our early vendor pilot: ₦0 setup fee, ₦0 monthly subscription, and 0% menu commission. Customers pay a transparent ₦50 checkout fee at payment.',
  },
  {
    question: 'Can I update my menu and prices anytime?',
    answer:
      'Yes. You have full control from your vendor dashboard to add dishes, adjust prices, set delivery or packaging fees, and toggle sold-out items in real time.',
  },
];

const ScreenshotCarousel = ({ screenshots }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % screenshots.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isHovered, screenshots.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? screenshots.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % screenshots.length);
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center max-w-xs sm:max-w-sm mx-auto w-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Solid Ink Floating Badges */}
      <div className="absolute -top-2.5 right-1 sm:-right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 bg-[#25D366] text-black font-display font-black text-[10px] sm:text-xs uppercase tracking-wider rounded-md sm:rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_#000] sm:shadow-[3px_3px_0px_0px_#000] rotate-2 sm:rotate-3">
        <MessageCircle size={12} className="stroke-[2.5]" />
        <span>Live in WhatsApp</span>
      </div>
      <div className="absolute bottom-14 left-1 sm:-left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 bg-[#FFE600] text-black font-display font-black text-[10px] sm:text-xs uppercase tracking-wider rounded-md sm:rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_#000] sm:shadow-[3px_3px_0px_0px_#000] -rotate-2 sm:-rotate-3">
        <Zap size={12} className="stroke-[2.5]" />
        <span>Verified Bank Alerts</span>
      </div>

      <div className="relative w-full flex justify-center items-center py-2">
        <div className="relative w-full max-w-[260px] sm:max-w-[295px] p-1.5 rounded-[2rem] border-3 sm:border-4 border-black dark:border-[#333333] shadow-[4px_4px_0px_0px_#000] sm:shadow-[6px_6px_0px_0px_#000] md:shadow-[8px_8px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#2A2A2A] sm:dark:shadow-[8px_8px_0px_0px_#2A2A2A] bg-[#FAF7EE] dark:bg-[#111111]">
          <div className="overflow-hidden rounded-[1.55rem] sm:rounded-[1.7rem]">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {screenshots.map((img, idx) => (
                <div
                  key={idx}
                  className="w-full flex-shrink-0 flex justify-center items-center"
                >
                  <img
                    src={img}
                    alt={`Bukka AI WhatsApp Ordering Preview ${idx + 1}`}
                    width={600}
                    height={1286}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-full h-auto block object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Controls Below Phone Frame (Zero Overlap Over Chat Bubbles) */}
      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous screenshot"
          className="min-w-[40px] min-h-[40px] rounded-lg bg-white dark:bg-[#1C1C1C] text-black dark:text-white border-2 border-black dark:border-[#3A3A3A] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] dark:hover:shadow-[1px_1px_0px_0px_#2A2A2A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center justify-center transition-all cursor-pointer"
        >
          <ChevronLeft size={18} className="stroke-[2.5]" />
        </button>

        <div className="flex items-center gap-1">
          {screenshots.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className="p-2 min-w-[32px] min-h-[32px] flex items-center justify-center cursor-pointer"
            >
              <span
                className={`block h-3 rounded-md border-2 border-black dark:border-[#3A3A3A] transition-all duration-200 ${
                  currentIndex === idx
                    ? 'w-8 bg-[#D63F12] shadow-[1.5px_1.5px_0px_0px_#000] dark:shadow-[1.5px_1.5px_0px_0px_#2A2A2A]'
                    : 'w-3 bg-white dark:bg-[#1C1C1C] hover:bg-gray-200 dark:hover:bg-[#2A2A2A]'
                }`}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next screenshot"
          className="min-w-[40px] min-h-[40px] rounded-lg bg-white dark:bg-[#1C1C1C] text-black dark:text-white border-2 border-black dark:border-[#3A3A3A] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000] dark:hover:shadow-[1px_1px_0px_0px_#2A2A2A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center justify-center transition-all cursor-pointer"
        >
          <ChevronRight size={18} className="stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};

const LandingPage = () => {
  const screenshots = [bukkaScreenshot, bukkaScreenshot2];
  const { hash, key } = useLocation();

  usePageMeta({
    title: 'Bukka AI | WhatsApp Sales Assistant for Nigerian Food Businesses',
    description:
      'More paid food orders. Less WhatsApp stress. Meet Auntie Chioma, your AI WhatsApp assistant for Nigerian restaurants, bukkas, cloud kitchens, and home food vendors.',
    canonicalPath: '/',
  });

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const timer = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [hash, key]);

  return (
    <main id="main-content" className="bg-[#FAF7EE] dark:bg-[#0D0D0D] text-gray-950 dark:text-[#FAFAFA] min-h-screen selection:bg-[#FFE600] selection:text-black">

      {/* 1. Hero Section */}
      <section className="pt-12 pb-12 sm:pt-16 sm:pb-16 md:pt-20 md:pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[1.18fr_0.82fr] lg:gap-8 xl:gap-10 items-center">
            <div>
              {/* Solid Sticker Badge */}
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-lg border-2 border-black bg-[#FFE600] text-black font-display font-black text-[11px] sm:text-xs uppercase tracking-wider shadow-[2.5px_2.5px_0px_0px_#000] sm:shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#2A2A2A] mb-5 sm:mb-6">
                <Sparkles size={13} className="fill-black shrink-0" />
                <span>WHATSAPP SALES ASSISTANT FOR NIGERIAN FOOD BUSINESSES</span>
              </div>

              {/* High-Impact Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-display font-black tracking-tight text-gray-950 dark:text-[#FAFAFA] leading-[1.22] text-balance">
                More Paid Food Orders.{' '}
                <span className="relative inline-block sm:whitespace-nowrap px-2.5 sm:px-3.5 py-0.5 sm:py-1 mx-0.5 sm:mx-1 bg-[#2CD6EB] text-black border-2 sm:border-3 border-black rounded-lg sm:rounded-xl shadow-[3px_3px_0px_0px_#000] sm:shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] -rotate-1">
                  Less WhatsApp Stress.
                </span>
              </h1>

              {/* Subheadline */}
              <p className="mt-5 sm:mt-6 text-gray-800 dark:text-[#B5B5B5] text-base sm:text-lg md:text-xl max-w-2xl leading-relaxed font-medium">
                Meet <span className="font-bold text-gray-950 dark:text-white">Auntie Chioma</span>, your AI WhatsApp assistant that replies to customers in English or Pidgin, builds accurate orders, and confirms bank payments before your kitchen starts cooking. Built for restaurants, bukkas, cloud kitchens, and home food vendors.
              </p>

              {/* Tactile CTAs: Self-Serve Primary + Live Demo Secondary */}
              <div className="mt-7 sm:mt-8 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
                  <Link
                    to="/onboard"
                    onClick={() => trackEvent('hero_start_store_click')}
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap min-h-[50px] font-display font-extrabold text-sm sm:text-[15px] uppercase tracking-wide bg-[#D63F12] hover:bg-[#BF360E] text-white px-5 sm:px-6 py-3.5 rounded-xl border-2 border-black dark:border-white/25 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] dark:hover:shadow-[2px_2px_0px_0px_#FFE600] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer"
                  >
                    <span>Start Your Free Store</span>
                    <ArrowRight size={18} className="stroke-[2.5] shrink-0" />
                  </Link>
                  <a
                    href={DEMO_WA_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('hero_whatsapp_demo_click')}
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap min-h-[50px] font-display font-bold text-sm sm:text-[15px] text-gray-950 dark:text-[#FAFAFA] bg-white dark:bg-[#171717] hover:bg-[#F3ECE0] dark:hover:bg-[#222222] px-5 sm:px-6 py-3.5 rounded-xl border-2 border-black dark:border-[#404040] shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#333333] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] dark:hover:shadow-[2px_2px_0px_0px_#333333] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer"
                  >
                    <MessageCircle size={18} className="text-[#128C7E] dark:text-[#25D366] stroke-[2.5] shrink-0" />
                    <span>Try Live WhatsApp Demo</span>
                  </a>
                </div>
                <p className="text-xs text-gray-600 dark:text-[#8A8A8A] font-medium flex items-center gap-1.5 pt-0.5">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#25D366] shrink-0"></span>
                  <span>Free for vendors during pilot • No POS hardware needed • Works with your Nigerian bank</span>
                </p>
              </div>

              {/* Truthful Feature Chips */}
              <div className="mt-7 sm:mt-9 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl border-2 border-black dark:border-[#333333] bg-white dark:bg-[#171717] text-black dark:text-[#FAFAFA] shadow-[1.5px_1.5px_0px_0px_#000] sm:shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A]">
                  <MessageCircle size={16} className="text-[#25D366] stroke-[2.5]" />
                  <span className="font-display font-extrabold text-xs sm:text-sm">WhatsApp Ordering</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl border-2 border-black bg-[#FFE600] text-black shadow-[1.5px_1.5px_0px_0px_#000] sm:shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A]">
                  <Sparkles size={15} className="text-black fill-black" />
                  <span className="font-display font-extrabold text-xs sm:text-sm">English &amp; Pidgin</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl border-2 border-black bg-[#2CD6EB] text-black shadow-[1.5px_1.5px_0px_0px_#000] sm:shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A]">
                  <ShieldCheck size={16} className="stroke-[2.5]" />
                  <span className="font-display font-extrabold text-xs sm:text-sm">Verified Payment Workflow</span>
                </div>
              </div>
            </div>

            {/* Carousel Column */}
            <ScreenshotCarousel screenshots={screenshots} />
          </div>
        </div>
      </section>

      {/* Marquee Ticker Banner */}
      <div className="overflow-hidden bg-[#FFE600] text-black border-y-3 border-black py-3 select-none">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-8 font-display font-black uppercase text-sm md:text-base tracking-wider">
          <span>✦ ZERO FAKE TRANSFERS</span>
          <span>✦ ENGLISH &amp; PIDGIN AI</span>
          <span>✦ VERIFIED BANK PAYOUTS</span>
          <span>✦ NO POS HARDWARE NEEDED</span>
          <span>✦ SHAREABLE LINK &amp; COUNTER QR</span>
          <span>✦ BUILT FOR NIGERIAN FOOD BUSINESSES</span>
          <span>✦ ZERO FAKE TRANSFERS</span>
          <span>✦ ENGLISH &amp; PIDGIN AI</span>
          <span>✦ VERIFIED BANK PAYOUTS</span>
          <span>✦ NO POS HARDWARE NEEDED</span>
          <span>✦ SHAREABLE LINK &amp; COUNTER QR</span>
          <span>✦ BUILT FOR NIGERIAN FOOD BUSINESSES</span>
        </div>
      </div>

      {/* 1.5 Problem -> Solution & Who It's Built For */}
      <section className="py-14 sm:py-20 bg-white dark:bg-[#141414] border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          {/* Problem vs Solution Contrast */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#1B1B1B] p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#000]">
              <span className="inline-block px-2.5 py-1 rounded-md border-2 border-black bg-white dark:bg-[#111111] text-black dark:text-[#FAFAFA] font-display font-black text-xs uppercase tracking-wider mb-4">
                THE DAILY HEADACHE
              </span>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-gray-950 dark:text-[#FAFAFA] leading-tight">
                Manual WhatsApp DMs cost you orders every rush hour
              </h2>
              <ul className="mt-5 space-y-3 text-sm sm:text-base text-gray-800 dark:text-[#B5B5B5] font-medium">
                <li className="flex items-start gap-2.5">
                  <XCircle size={18} className="text-[#FA6131] shrink-0 mt-0.5 stroke-[2.5]" />
                  <span>Answering &ldquo;how much is Jollof?&rdquo; fifty times while trying to cook.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <XCircle size={18} className="text-[#FA6131] shrink-0 mt-0.5 stroke-[2.5]" />
                  <span>Orders buried in chat threads, wrong totals, and forgotten drinks or packs.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <XCircle size={18} className="text-[#FA6131] shrink-0 mt-0.5 stroke-[2.5]" />
                  <span>Unverified transfer screenshots and paying 20–30% commissions on delivery apps.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-[#BBF7D0] dark:bg-[#171717] p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#000]">
              <span className="inline-block px-2.5 py-1 rounded-md border-2 border-black bg-[#25D366] text-black font-display font-black text-xs uppercase tracking-wider mb-4">
                WITH BUKKA AI
              </span>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-gray-950 dark:text-[#FAFAFA] leading-tight">
                Structured, paid orders straight from WhatsApp
              </h2>
              <ul className="mt-5 space-y-3 text-sm sm:text-base text-gray-900 dark:text-[#E5E5E5] font-medium">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={18} className="text-black dark:text-[#25D366] shrink-0 mt-0.5 stroke-[2.5]" />
                  <span>Auntie Chioma replies instantly in English or Pidgin and builds the exact cart.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={18} className="text-black dark:text-[#25D366] shrink-0 mt-0.5 stroke-[2.5]" />
                  <span>Customers pay through verified checkout, with no app downloads required.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={18} className="text-black dark:text-[#25D366] shrink-0 mt-0.5 stroke-[2.5]" />
                  <span>Your kitchen only receives confirmed, paid tickets, with 0% vendor commission during pilot.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Who It's Built For */}
          <div>
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="font-display font-black text-2xl sm:text-3xl text-gray-950 dark:text-[#FAFAFA]">
                Built for every Nigerian food business
              </h2>
              <p className="mt-2 text-sm sm:text-base text-gray-700 dark:text-[#A3A3A3] font-medium">
                Whether customers walk up to your counter or order from your WhatsApp Status and Instagram bio.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {businessTypes.map((biz) => (
                <div
                  key={biz.title}
                  className="rounded-2xl border-2 border-black dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#1B1B1B] p-5 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#000]"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000] mb-3.5 ${biz.tint}`}
                  >
                    <biz.icon size={20} className="stroke-[2.5]" />
                  </div>
                  <h3 className="font-display font-black text-base text-gray-950 dark:text-[#FAFAFA] mb-1">
                    {biz.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
                    {biz.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. How It Works Section */}
      <section id="how-it-works" className="scroll-mt-20 py-14 sm:py-20 md:py-24 bg-[#FAF7EE] dark:bg-[#0D0D0D] border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
            <span className="inline-block px-3 py-1 rounded-md border-2 border-black bg-[#2CD6EB] text-black font-display font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] mb-3">
              THE 3-STEP FLOW
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-black tracking-tight text-gray-950 dark:text-[#FAFAFA] text-balance">
              How Bukka AI Works
            </h2>
            <p className="mt-4 text-gray-700 dark:text-[#B5B5B5] text-base sm:text-lg font-medium">
              From shareable store link or counter QR to verified bank payout, Auntie Chioma keeps every order organised.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {steps.map((step) => (
              <div
                key={step.title}
                className={`rounded-2xl border-3 border-black dark:border-[#2E2E2E] ${step.bgColor} p-6 sm:p-7 shadow-[4px_4px_0px_0px_#000] sm:shadow-[6px_6px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 transition-all flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5 sm:mb-6">
                    <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 border-black ${step.iconBg} flex items-center justify-center shadow-[2px_2px_0px_0px_#000]`}>
                      <step.icon size={26} className="stroke-[2.5]" />
                    </div>
                    <span className={`px-2.5 py-1 rounded-md border-2 border-black font-display font-black text-xs tracking-wider shadow-[1.5px_1.5px_0px_0px_#000] ${step.badgeBg}`}>
                      STEP {step.stepNumber}
                    </span>
                  </div>
                  <h3 className="font-display font-black text-xl sm:text-2xl text-black dark:text-[#FAFAFA] mb-2 sm:mb-3">
                    {step.title}
                  </h3>
                  <p className="font-sans text-gray-800 dark:text-[#B5B5B5] font-medium leading-relaxed text-sm sm:text-base">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5 Verified Payments & Payouts Strip */}
      <section className="py-12 sm:py-16 bg-white dark:bg-[#141414] border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#1B1B1B] p-6 sm:p-10 shadow-[4px_4px_0px_0px_#000] sm:shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#000]">

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b-2 border-black/15 dark:border-[#2A2A2A]">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#25D366] text-black font-display font-black text-xs uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_#000] mb-3">
                  <ShieldCheck size={14} className="stroke-[2.5]" />
                  Verified Payment Workflow
                </span>
                <h2 className="text-2xl sm:text-3xl font-display font-black text-gray-950 dark:text-[#FAFAFA]">
                  Built to End Fake Transfer Panic Forever
                </h2>
                <p className="text-gray-700 dark:text-[#B5B5B5] text-sm sm:text-base font-medium mt-1.5 max-w-xl">
                  Every online order is verified by server payment webhooks before it reaches your kitchen queue.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto bg-white dark:bg-[#111111] border-2 border-black dark:border-[#333333] rounded-xl px-4 py-2.5 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]">
                <span className="text-xs font-display font-extrabold uppercase text-gray-600 dark:text-[#8A8A8A]">Checkout</span>
                <span className="font-display font-black text-sm text-[#128C7E] dark:text-[#25D366] tracking-wider">Webhook Verified</span>
              </div>
            </div>

            {/* 4 Accurate Payout & Security Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
              <div className="bg-white dark:bg-[#121212] border-2 border-black dark:border-[#2E2E2E] rounded-xl p-4 shadow-[2px_2px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#000]">
                <div className="w-8 h-8 rounded-lg bg-[#BBF7D0] border-2 border-black text-black flex items-center justify-center font-black text-xs tabular-nums mb-2.5">
                  01
                </div>
                <h3 className="font-display font-black text-sm text-gray-950 dark:text-[#FAFAFA] mb-1">
                  All Major Nigerian Banks
                </h3>
                <p className="text-xs text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
                  Connect commercial or fintech accounts including Zenith, GTBank, Access, OPay, Moniepoint, and Kuda.
                </p>
              </div>

              <div className="bg-white dark:bg-[#121212] border-2 border-black dark:border-[#2E2E2E] rounded-xl p-4 shadow-[2px_2px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#000]">
                <div className="w-8 h-8 rounded-lg bg-[#FEF08A] border-2 border-black text-black flex items-center justify-center font-black text-xs tabular-nums mb-2.5">
                  02
                </div>
                <h3 className="font-display font-black text-sm text-gray-950 dark:text-[#FAFAFA] mb-1">
                  Zero Fake Transfer Alerts
                </h3>
                <p className="text-xs text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
                  Tickets only appear after payment confirmation from Bachs webhooks. No edited screenshot trickery.
                </p>
              </div>

              <div className="bg-white dark:bg-[#121212] border-2 border-black dark:border-[#2E2E2E] rounded-xl p-4 shadow-[2px_2px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#000]">
                <div className="w-8 h-8 rounded-lg bg-[#BAE6FD] border-2 border-black text-black flex items-center justify-center font-black text-xs tabular-nums mb-2.5">
                  03
                </div>
                <h3 className="font-display font-black text-sm text-gray-950 dark:text-[#FAFAFA] mb-1">
                  Daily Settlement or Instant Withdrawal
                </h3>
                <p className="text-xs text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
                  Receive automatic daily payouts to your bank, or withdraw available earnings anytime with your 4-digit PIN.
                </p>
              </div>

              <div className="bg-white dark:bg-[#121212] border-2 border-black dark:border-[#2E2E2E] rounded-xl p-4 shadow-[2px_2px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#000]">
                <div className="w-8 h-8 rounded-lg bg-[#FED7AA] border-2 border-black text-black flex items-center justify-center font-black text-xs tabular-nums mb-2.5">
                  04
                </div>
                <h3 className="font-display font-black text-sm text-gray-950 dark:text-[#FAFAFA] mb-1">
                  NDPA Data Protection
                </h3>
                <p className="text-xs text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
                  Built with Nigerian Data Protection Act transparency, order audit receipts, and data deletion controls.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Simple Pilot Pricing & Payouts */}
      <section id="pricing" className="scroll-mt-20 py-16 md:py-24 bg-[#FAF7EE] dark:bg-[#0D0D0D] border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block px-3 py-1 rounded-md border-2 border-black bg-[#FFE600] text-black font-display font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] mb-3">
              SIMPLE PILOT PRICING
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-black tracking-tight text-gray-950 dark:text-[#FAFAFA] text-balance">
              Free for food businesses during our pilot
            </h2>
            <p className="mt-3 text-gray-700 dark:text-[#B5B5B5] text-base sm:text-lg font-medium">
              Keep 100% of your menu price. No setup fees, no monthly subscription, and no 25% delivery-app commissions.
            </p>
          </div>

          <div className="rounded-3xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-7 sm:p-10 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#2A2A2A]">
            <div className="grid lg:grid-cols-[1fr_1.15fr] gap-8 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border-2 border-black bg-[#25D366] text-black font-display font-black text-xs uppercase tracking-wider">
                  Early Vendor Pilot
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display font-black text-5xl sm:text-6xl tabular-nums text-gray-950 dark:text-[#FAFAFA]">
                    ₦0
                  </span>
                  <span className="font-display font-bold text-base text-gray-600 dark:text-[#A3A3A3]">
                    / month for vendors
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-[#B5B5B5] font-medium leading-relaxed">
                  Customers pay a small, clearly itemized <strong className="text-gray-950 dark:text-white">₦50 checkout fee</strong> at payment so your kitchen keeps its full menu price.
                </p>
                <div className="pt-2">
                  <Link
                    to="/onboard"
                    onClick={() => trackEvent('pricing_start_store_click')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 whitespace-nowrap min-h-[50px] font-display font-extrabold text-sm sm:text-[15px] uppercase tracking-wide bg-[#D63F12] hover:bg-[#BF360E] text-white px-6 py-3.5 rounded-xl border-2 border-black dark:border-white/25 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] dark:hover:shadow-[2px_2px_0px_0px_#FFE600] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer"
                  >
                    <span>Start Your Free Store</span>
                    <ArrowRight size={18} className="stroke-[2.5] shrink-0" />
                  </Link>
                </div>
              </div>

              <ul className="space-y-3 text-sm sm:text-base font-medium text-gray-800 dark:text-[#E5E5E5] pt-6 border-t-2 border-black/10 dark:border-[#2A2A2A] lg:pt-0 lg:border-t-0 lg:border-l-2 lg:border-black/10 lg:dark:border-[#2A2A2A] lg:pl-8">
                <li className="flex items-start gap-2.5">
                  <Check size={18} className="text-[#128C7E] dark:text-[#25D366] shrink-0 mt-0.5 stroke-[3]" />
                  <span>₦0 setup fee and 0% commission on your food prices</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={18} className="text-[#128C7E] dark:text-[#25D366] shrink-0 mt-0.5 stroke-[3]" />
                  <span>Auntie Chioma English &amp; Pidgin WhatsApp ordering assistant</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={18} className="text-[#128C7E] dark:text-[#25D366] shrink-0 mt-0.5 stroke-[3]" />
                  <span>Shareable web menu link + downloadable counter/table QR code</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={18} className="text-[#128C7E] dark:text-[#25D366] shrink-0 mt-0.5 stroke-[3]" />
                  <span>Daily bank settlement or instant PIN-authorized dashboard withdrawal</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={18} className="text-[#128C7E] dark:text-[#25D366] shrink-0 mt-0.5 stroke-[3]" />
                  <span>No lock-in contract. Pause or close your store anytime.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Features & FAQs Section */}
      <section id="features" className="scroll-mt-20 py-16 md:py-24 bg-white dark:bg-[#141414] border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-14 items-start">

            {/* Left Column: Heading & FAQ */}
            <div>
              <span className="inline-block px-3 py-1 rounded-md border-2 border-black bg-[#FF80BF] text-black font-display font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] mb-3">
                BUILT FOR BUSY KITCHENS
              </span>
              <h2 className="text-3xl md:text-5xl font-display font-black tracking-tight text-gray-950 dark:text-[#FAFAFA] leading-[1.15] text-balance">
                Turn WhatsApp into your fastest sales channel
              </h2>
              <p className="mt-5 text-gray-700 dark:text-[#B5B5B5] text-lg font-medium leading-relaxed">
                We combine conversational AI, verified payment checkout, and live queue tracking so
                you can focus on cooking great food instead of chasing chats.
              </p>

              {/* FAQ Accordion */}
              <div id="faq" className="scroll-mt-24 mt-10 space-y-4">
                <h3 className="font-display font-black text-xl text-gray-950 dark:text-[#FAFAFA] mb-4">
                  Frequently Asked Questions
                </h3>
                {faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-xl border-3 border-black dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#1B1B1B] p-4 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#000] transition-all cursor-pointer"
                  >
                    <summary className="list-none font-display font-bold text-gray-950 dark:text-[#FAFAFA] flex items-center justify-between gap-3 text-base">
                      <span>{faq.question}</span>
                      <div className="w-7 h-7 shrink-0 rounded-md border-2 border-black bg-[#FFE600] text-black flex items-center justify-center shadow-[1px_1px_0px_0px_#000] group-open:rotate-180 transition-transform">
                        <ChevronDown size={18} className="stroke-[3]" />
                      </div>
                    </summary>
                    <p className="mt-3 text-sm text-gray-700 dark:text-[#B5B5B5] font-medium leading-relaxed pt-3 border-t-2 border-black/10 dark:border-[#262626]">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>

            {/* Right Column: 4 Feature Highlight Cards */}
            <div className="grid sm:grid-cols-2 gap-5">
              {highlights.map((highlight) => (
                <div
                  key={highlight.title}
                  className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#1B1B1B] p-6 flex flex-col justify-between shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl border-2 border-black dark:border-[#333333] bg-white dark:bg-[#111111] text-black dark:text-[#FAFAFA] flex items-center justify-center shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]">
                        <highlight.icon className="stroke-[2.5]" size={24} />
                      </div>
                      <span className={`px-2.5 py-0.5 rounded text-[11px] font-display font-black tracking-wider border-2 border-black shadow-[1px_1px_0px_0px_#000] ${highlight.tagColor}`}>
                        {highlight.tag}
                      </span>
                    </div>
                    <h3 className="font-display font-black text-lg text-gray-950 dark:text-[#FAFAFA] mb-2 leading-snug">
                      {highlight.title}
                    </h3>
                    <p className="font-sans text-sm text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
                      {highlight.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* 5. Honest Early Vendor Pilot & Direct Support (Replaces Placeholder Testimonials) */}
      <section className="py-16 md:py-24 bg-[#FAF7EE] dark:bg-[#0D0D0D] border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block px-3 py-1 rounded-md border-2 border-black bg-[#25D366] text-black font-display font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] mb-3">
              EARLY VENDOR PILOT
            </span>
            <h2 className="text-3xl md:text-5xl font-display font-black tracking-tight text-gray-950 dark:text-[#FAFAFA] text-balance">
              Test it yourself before you switch
            </h2>
            <p className="mt-4 text-gray-700 dark:text-[#B5B5B5] text-base sm:text-lg font-medium">
              We&apos;re onboarding Nigerian food businesses directly during our early pilot. No hype, just a working WhatsApp assistant you can try in 30 seconds.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-6 sm:p-7 shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#2A2A2A] flex flex-col justify-between gap-4">
              <div>
                <div className="w-11 h-11 rounded-xl border-2 border-black bg-[#25D366] text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000] mb-4">
                  <MessageCircle size={22} className="stroke-[2.5]" />
                </div>
                <h3 className="font-display font-black text-xl text-gray-950 dark:text-[#FAFAFA] mb-2">
                  Try Auntie Chioma Live
                </h3>
                <p className="text-sm text-gray-700 dark:text-[#B5B5B5] font-medium leading-relaxed">
                  Chat with our live WhatsApp demo assistant in English or Pidgin to see exactly what your customers experience.
                </p>
              </div>
              <a
                href={DEMO_WA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] py-2 whitespace-nowrap font-display font-extrabold text-sm text-[#D63F12] dark:text-[#FA6131] hover:underline underline-offset-4"
              >
                <span>Open WhatsApp Demo</span>
                <ArrowRight size={15} className="stroke-[2.5] shrink-0" />
              </a>
            </div>

            <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-6 sm:p-7 shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#2A2A2A] flex flex-col justify-between gap-4">
              <div>
                <div className="w-11 h-11 rounded-xl border-2 border-black bg-[#FFE600] text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000] mb-4">
                  <Mail size={22} className="stroke-[2.5]" />
                </div>
                <h3 className="font-display font-black text-xl text-gray-950 dark:text-[#FAFAFA] mb-2">
                  Direct Onboarding Support
                </h3>
                <p className="text-sm text-gray-700 dark:text-[#B5B5B5] font-medium leading-relaxed">
                  Need help digitizing your menu or linking your bank account? Reach our team directly by email or WhatsApp support.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-display font-extrabold">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="inline-flex items-center min-h-[44px] py-2 whitespace-nowrap text-gray-950 dark:text-[#FAFAFA] hover:underline underline-offset-4"
                >
                  {SUPPORT_EMAIL}
                </a>
                <a
                  href={SUPPORT_WA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center min-h-[44px] py-2 whitespace-nowrap text-[#128C7E] dark:text-[#25D366] hover:underline underline-offset-4"
                >
                  WhatsApp Support
                </a>
              </div>
            </div>

            <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-6 sm:p-7 shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#2A2A2A] flex flex-col justify-between gap-4">
              <div>
                <div className="w-11 h-11 rounded-xl border-2 border-black bg-[#2CD6EB] text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000] mb-4">
                  <ShieldCheck size={22} className="stroke-[2.5]" />
                </div>
                <h3 className="font-display font-black text-xl text-gray-950 dark:text-[#FAFAFA] mb-2">
                  Clear Legal &amp; Data Terms
                </h3>
                <p className="text-sm text-gray-700 dark:text-[#B5B5B5] font-medium leading-relaxed">
                  Review our NDPA-aligned privacy policy, customer fee disclosures, and vendor terms upfront, with no fine-print surprises.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-display font-extrabold">
                <Link
                  to="/privacy"
                  className="inline-flex items-center min-h-[44px] py-2 whitespace-nowrap text-gray-950 dark:text-[#FAFAFA] hover:underline underline-offset-4"
                >
                  Privacy Policy
                </Link>
                <Link
                  to="/terms"
                  className="inline-flex items-center min-h-[44px] py-2 whitespace-nowrap text-gray-950 dark:text-[#FAFAFA] hover:underline underline-offset-4"
                >
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Final Billboard CTA Section */}
      <section className="py-16 md:py-24 bg-[#FAF7EE] dark:bg-[#0D0D0D]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="relative rounded-3xl border-4 border-black bg-[#D63F12] text-white p-7 sm:p-10 md:p-14 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#FFE600] text-center overflow-hidden">

            {/* Top Sticker Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FFE600] text-black font-display font-black text-xs uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_#000] mb-5">
              <Rocket size={13} className="stroke-[2.5] shrink-0" />
              <span>EARLY VENDOR PILOT • FREE ACCESS</span>
            </div>

            <h2 className="text-3xl md:text-5xl lg:text-6xl font-display font-black tracking-tight text-white leading-tight max-w-2xl mx-auto text-balance">
              Ready to turn WhatsApp chats into paid orders?
            </h2>

            <p className="mt-4 text-white/95 text-base sm:text-lg md:text-xl font-medium max-w-xl mx-auto">
              Create your digital menu, share your store link or QR code, and let Auntie Chioma handle orders while you cook.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link
                to="/onboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 whitespace-nowrap min-h-[54px] px-6 sm:px-8 py-3.5 sm:py-4 font-display font-black text-base sm:text-lg uppercase tracking-wide bg-white hover:bg-[#FFE600] text-black rounded-xl border-3 border-black shadow-[4px_4px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all cursor-pointer"
              >
                <span>Start Your Free Store</span>
                <ArrowRight size={20} className="stroke-[2.5] shrink-0" />
              </Link>
            </div>

            {/* Micro guarantee badge */}
            <div className="mt-6 flex items-center justify-center gap-2 text-xs sm:text-sm font-display font-bold text-white/95">
              <Check size={16} className="stroke-[3] shrink-0" />
              <span>₦0 vendor pilot fee • Set up in minutes • Daily settlement or instant withdrawal</span>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
};

export default LandingPage;
