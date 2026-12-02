import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  QrCode,
  MessageCircle,
  Wallet,
  ShieldCheck,
  TrendingUp,
  Clock,
  Star,
  Zap,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Check,
  Rocket,
} from 'lucide-react';
import bukkaScreenshot from '../../assets/bukkaaiscreenshot.png';
import bukkaScreenshot2 from '../../assets/bukkaaiscreenshot2.png';

const steps = [
  {
    stepNumber: '01',
    title: 'Student Scans QR',
    description:
      'Place our smart acrylic QR code on your tables. Students scan to open WhatsApp instantly with no app downloads required.',
    icon: QrCode,
    bgColor: 'bg-[#FEF08A] dark:bg-[#171717]',
    iconBg: 'bg-[#FFE600] text-black',
    badgeBg: 'bg-[#FFE600] text-black',
  },
  {
    stepNumber: '02',
    title: 'AI Takes the Order',
    description:
      'Auntie Chioma chats in relatable Pidgin or English, calculates combos, cross-sells cold drinks, and builds the verified cart.',
    icon: MessageCircle,
    bgColor: 'bg-[#BAE6FD] dark:bg-[#171717]',
    iconBg: 'bg-[#2CD6EB] text-black',
    badgeBg: 'bg-[#2CD6EB] text-black',
  },
  {
    stepNumber: '03',
    title: 'Green Alert Payments',
    description:
      'Funds are routed directly to your bank account. You only hear the ring and cook when the verified alert drops.',
    icon: Wallet,
    bgColor: 'bg-[#BBF7D0] dark:bg-[#171717]',
    iconBg: 'bg-[#25D366] text-black',
    badgeBg: 'bg-[#25D366] text-black',
  },
];

const highlights = [
  {
    title: 'Zero fake transfer anxiety',
    description: 'Instant automated reconciliation. Only prepare food after the real green alert confirms.',
    icon: ShieldCheck,
    tag: 'SECURITY',
    tagColor: 'bg-[#25D366] text-black',
  },
  {
    title: 'Faster queues, happier students',
    description: 'Dramatically reduce customer wait time and eliminate lunch-hour bottlenecks at your front counter.',
    icon: Clock,
    tag: 'SPEED',
    tagColor: 'bg-[#FFE600] text-black',
  },
  {
    title: 'Upsell built-in with every meal',
    description: 'Auntie Chioma automatically suggests chilled drinks, extra proteins, and combos right in chat.',
    icon: TrendingUp,
    tag: 'REVENUE',
    tagColor: 'bg-[#FA6131] text-white',
  },
  {
    title: 'Works on any WhatsApp',
    description: 'No tablet, POS hardware, or complex POS machine needed. Just the WhatsApp already in your pocket.',
    icon: Zap,
    tag: 'SIMPLE',
    tagColor: 'bg-[#2CD6EB] text-black',
  },
];

const testimonials = [
  {
    name: 'Aunty Sade',
    role: 'Main Gate Bukka',
    campus: 'Unilag',
    quote:
      'My WhatsApp used to be pure chaos. Now orders are clean, paid, and ready before I even shout. It has saved me from fake alert boys!',
  },
  {
    name: 'Tosin',
    role: 'Hall 3 Canteen',
    campus: 'OAU',
    quote:
      'Students order in Pidgin and it just works seamlessly. The AI even reminds them to add extra meat and Chapman to their order.',
  },
  {
    name: 'Bayo',
    role: 'Campus Grill House',
    campus: 'FUTA',
    quote:
      'We stopped cooking on promises. Every order printed on our queue is a verified green alert. Orders move so much faster.',
  },
];

const faqs = [
  {
    question: 'Do I need a new WhatsApp number?',
    answer: 'No! We connect directly to your existing business or personal WhatsApp number and configure Auntie Chioma for your menu.',
  },
  {
    question: 'How do I get paid for orders?',
    answer: 'All payments are processed securely and deposited straight into your Nigerian bank account with instant settlement.',
  },
  {
    question: 'Can I update my menu and prices anytime?',
    answer: 'Yes. You have full control from your vendor portal to add dishes, change prices, or toggle sold-out items in real time.',
  },
  {
    question: 'What if a student wants something not on the menu?',
    answer: 'Auntie Chioma politely explains what is available today and recommends the closest matching delicious combo.',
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
      className="relative flex flex-col items-center justify-center max-w-xs sm:max-w-sm mx-auto w-full group/carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Solid Ink Floating Badges */}
      <div className="absolute -top-2.5 right-1 sm:-right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 bg-[#25D366] text-black font-display font-black text-[10px] sm:text-xs uppercase tracking-wider rounded-md sm:rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_#000] sm:shadow-[3px_3px_0px_0px_#000] rotate-2 sm:rotate-3">
        <MessageCircle size={12} className="stroke-[2.5]" />
        <span>Live in WhatsApp</span>
      </div>
      <div className="absolute -bottom-2 left-1 sm:-left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 bg-[#FFE600] text-black font-display font-black text-[10px] sm:text-xs uppercase tracking-wider rounded-md sm:rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_#000] sm:shadow-[3px_3px_0px_0px_#000] -rotate-2 sm:-rotate-3">
        <Zap size={12} className="stroke-[2.5]" />
        <span>Direct Bank Alerts</span>
      </div>

      <div className="relative w-full flex justify-center items-center py-2">
        <div className="relative w-full max-w-[260px] sm:max-w-[295px] overflow-hidden rounded-[2rem] border-3 sm:border-4 border-black dark:border-[#333333] shadow-[4px_4px_0px_0px_#000] sm:shadow-[6px_6px_0px_0px_#000] md:shadow-[8px_8px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#2A2A2A] sm:dark:shadow-[8px_8px_0px_0px_#2A2A2A] bg-white dark:bg-[#171717]">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {screenshots.map((img, idx) => (
              <div key={idx} className="w-full flex-shrink-0 flex justify-center items-center bg-[#FAF7EE] dark:bg-[#111111] p-1.5">
                <img
                  src={img}
                  alt={`Bukka AI App Preview ${idx + 1}`}
                  className="w-full h-auto object-contain rounded-[1.6rem] sm:rounded-[1.8rem]"
                />
              </div>
            ))}
          </div>

          {/* Carousel Arrows */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous screenshot"
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white dark:bg-[#1C1C1C] text-black dark:text-white border-2 border-black dark:border-[#3A3A3A] shadow-[1.5px_1.5px_0px_0px_#000] sm:shadow-[2px_2px_0px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none flex items-center justify-center transition-all cursor-pointer z-10"
          >
            <ChevronLeft size={18} className="stroke-[2.5]" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next screenshot"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white dark:bg-[#1C1C1C] text-black dark:text-white border-2 border-black dark:border-[#3A3A3A] shadow-[1.5px_1.5px_0px_0px_#000] sm:shadow-[2px_2px_0px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none flex items-center justify-center transition-all cursor-pointer z-10"
          >
            <ChevronRight size={18} className="stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Dot Indicators */}
      <div className="mt-4 sm:mt-5 flex items-center gap-2">
        {screenshots.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2.5 sm:h-3 rounded-md border-2 border-black dark:border-[#3A3A3A] transition-all duration-200 cursor-pointer ${
              currentIndex === idx
                ? 'w-7 sm:w-8 bg-[#FA6131] shadow-[1.5px_1.5px_0px_0px_#000] sm:shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A]'
                : 'w-2.5 sm:w-3 bg-white dark:bg-[#1C1C1C] hover:bg-gray-200 dark:hover:bg-[#2A2A2A]'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const LandingPage = () => {
  const screenshots = [bukkaScreenshot, bukkaScreenshot2];

  return (
    <div className="bg-[#FAF7EE] dark:bg-[#0D0D0D] text-gray-950 dark:text-[#FAFAFA] min-h-screen selection:bg-[#FFE600] selection:text-black">
      
      {/* 1. Hero Section */}
      <section className="pt-14 pb-12 sm:pt-20 sm:pb-20 md:pt-24 md:pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] items-center">
            <div>
              {/* Solid Sticker Badge */}
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-lg border-2 border-black bg-[#FFE600] text-black font-display font-black text-[11px] sm:text-xs uppercase tracking-wider shadow-[2.5px_2.5px_0px_0px_#000] sm:shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#2A2A2A] mb-5 sm:mb-6">
                <Sparkles size={13} className="fill-black" />
                <span>WHATSAPP SALES ASSISTANT FOR FOOD BUSINESSES</span>
              </div>

              {/* High-Impact Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-display font-black tracking-tight text-gray-950 dark:text-[#FAFAFA] leading-[1.22] text-balance">
                More Food Orders.{' '}
                <span className="relative inline-block sm:whitespace-nowrap px-2.5 sm:px-3.5 py-0.5 sm:py-1 mx-0.5 sm:mx-1 bg-[#2CD6EB] text-black border-2 sm:border-3 border-black rounded-lg sm:rounded-xl shadow-[3px_3px_0px_0px_#000] sm:shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] -rotate-1">
                  Less WhatsApp Stress.
                </span>
              </h1>

              {/* Body Text */}
              <p className="mt-5 sm:mt-6 text-gray-800 dark:text-[#B5B5B5] text-base sm:text-lg md:text-xl max-w-2xl leading-relaxed font-medium">
                Meet <span className="font-bold text-gray-950 dark:text-white">Auntie Chioma</span>, your AI sales assistant that answers customer enquiries, helps customers place orders, and keeps everything organised—so you can focus on making great food.
              </p>

              {/* Tactile CTAs */}
              <div className="mt-7 sm:mt-8 space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                  <a
                    href="https://wa.me/2349060251750?text=Hi%20Auntie%20Chioma,%20I%20want%20to%20see%20Bukka%20AI%20in%20action!"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 font-display font-extrabold text-base sm:text-lg uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white px-6 py-3 sm:px-8 sm:py-3.5 rounded-xl border-2 sm:border-3 border-black shadow-[3px_3px_0px_0px_#000] sm:shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
                  >
                    <MessageCircle size={20} className="stroke-[2.5]" />
                    <span>See Bukka AI in Action</span>
                  </a>
                  <a
                    href="#how-it-works"
                    className="inline-flex items-center justify-center font-display font-bold text-base sm:text-lg text-black dark:text-[#FAFAFA] bg-white dark:bg-[#171717] hover:bg-gray-100 dark:hover:bg-[#222222] px-6 py-3 sm:px-8 sm:py-3.5 rounded-xl border-2 sm:border-3 border-black dark:border-[#333333] shadow-[3px_3px_0px_0px_#000] sm:shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
                  >
                    How It Works
                  </a>
                </div>
                <p className="text-xs text-gray-600 dark:text-[#8A8A8A] font-medium flex items-center gap-1.5 pt-0.5">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#25D366] animate-pulse"></span>
                  <span>Opens live Auntie Chioma test experience in WhatsApp • Free demo ordering</span>
                </p>
              </div>

              {/* Solid Feature Chips */}
              <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl border-2 border-black dark:border-[#333333] bg-white dark:bg-[#171717] text-black dark:text-[#FAFAFA] shadow-[1.5px_1.5px_0px_0px_#000] sm:shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A]">
                  <MessageCircle size={16} className="text-[#25D366] stroke-[2.5]" />
                  <span className="font-display font-extrabold text-xs sm:text-sm">WhatsApp-Based Ordering</span>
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
          <span>✦ 100% PIDGIN &amp; ENGLISH AI</span>
          <span>✦ DIRECT BANK SETTLEMENT</span>
          <span>✦ NO EXTRA HARDWARE NEEDED</span>
          <span>✦ SMART TABLE ACRYLIC QR</span>
          <span>✦ 45-SECOND CHECKOUT</span>
          <span>✦ BUILT FOR NIGERIAN CAMPUSES</span>
          <span>✦ ZERO FAKE TRANSFERS</span>
          <span>✦ 100% PIDGIN &amp; ENGLISH AI</span>
          <span>✦ DIRECT BANK SETTLEMENT</span>
          <span>✦ NO EXTRA HARDWARE NEEDED</span>
          <span>✦ SMART TABLE ACRYLIC QR</span>
          <span>✦ 45-SECOND CHECKOUT</span>
          <span>✦ BUILT FOR NIGERIAN CAMPUSES</span>
        </div>
      </div>

      {/* 2. How It Works Section */}
      <section id="how-it-works" className="py-14 sm:py-20 md:py-28 bg-[#FAF7EE] dark:bg-[#0D0D0D] border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="inline-block px-3 py-1 rounded-md border-2 border-black bg-[#2CD6EB] text-black font-display font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] mb-3">
              THE 3-STEP FLOW
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-black tracking-tight text-gray-950 dark:text-[#FAFAFA] text-balance">
              How Bukka AI Works
            </h2>
            <p className="mt-4 text-gray-700 dark:text-[#B5B5B5] text-base sm:text-lg font-medium">
              From table scan to direct bank alert, Auntie Chioma handles every interaction smoothly with zero new apps or hardware.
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

      {/* 2.5 Financial Security & Settlement Strip */}
      <section className="py-12 sm:py-16 bg-white dark:bg-[#141414] border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#1B1B1B] p-6 sm:p-10 shadow-[4px_4px_0px_0px_#000] sm:shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#000]">
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b-2 border-black/15 dark:border-[#2A2A2A]">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#25D366] text-black font-display font-black text-xs uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_#000] mb-3">
                  <ShieldCheck size={14} className="stroke-[2.5]" />
                  Bank-Grade Settlement Guarantee
                </span>
                <h3 className="text-2xl sm:text-3xl font-display font-black text-gray-950 dark:text-[#FAFAFA]">
                  Built to End Fake Transfer Panic Forever
                </h3>
                <p className="text-gray-700 dark:text-[#B5B5B5] text-sm sm:text-base font-medium mt-1.5 max-w-xl">
                  Every food order is authenticated in real time with instant verified bank alerts before printing to your kitchen.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto bg-white dark:bg-[#111111] border-2 border-black dark:border-[#333333] rounded-xl px-4 py-2.5 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]">
                <span className="text-xs font-display font-extrabold uppercase text-gray-600 dark:text-[#8A8A8A]">Security</span>
                <span className="font-display font-black text-sm text-[#128C7E] dark:text-[#25D366] tracking-wider">100% Verified</span>
              </div>
            </div>

            {/* 4 Security Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
              <div className="bg-white dark:bg-[#121212] border-2 border-black dark:border-[#2E2E2E] rounded-xl p-4 shadow-[2px_2px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#000]">
                <div className="w-8 h-8 rounded-lg bg-[#BBF7D0] border-2 border-black text-black flex items-center justify-center font-black text-xs tabular-nums mb-2.5">
                  01
                </div>
                <h4 className="font-display font-black text-sm text-gray-950 dark:text-[#FAFAFA] mb-1">
                  Direct Bank Payouts
                </h4>
                <p className="text-xs text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
                  Money routes directly to any commercial or fintech bank (Zenith, GTB, OPay, Moniepoint, Kuda).
                </p>
              </div>

              <div className="bg-white dark:bg-[#121212] border-2 border-black dark:border-[#2E2E2E] rounded-xl p-4 shadow-[2px_2px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#000]">
                <div className="w-8 h-8 rounded-lg bg-[#FEF08A] border-2 border-black text-black flex items-center justify-center font-black text-xs tabular-nums mb-2.5">
                  02
                </div>
                <h4 className="font-display font-black text-sm text-gray-950 dark:text-[#FAFAFA] mb-1">
                  Zero Fake Alerts
                </h4>
                <p className="text-xs text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
                  Orders only generate when server webhooks confirm real funds. No fake screenshot trickery.
                </p>
              </div>

              <div className="bg-white dark:bg-[#121212] border-2 border-black dark:border-[#2E2E2E] rounded-xl p-4 shadow-[2px_2px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#000]">
                <div className="w-8 h-8 rounded-lg bg-[#BAE6FD] border-2 border-black text-black flex items-center justify-center font-black text-xs tabular-nums mb-2.5">
                  03
                </div>
                <h4 className="font-display font-black text-sm text-gray-950 dark:text-[#FAFAFA] mb-1">
                  Zero Holding of Cash
                </h4>
                <p className="text-xs text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
                  You don&apos;t wait weeks for your payout. Automatic settlement straight to your registered bank account.
                </p>
              </div>

              <div className="bg-white dark:bg-[#121212] border-2 border-black dark:border-[#2E2E2E] rounded-xl p-4 shadow-[2px_2px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#000]">
                <div className="w-8 h-8 rounded-lg bg-[#FED7AA] border-2 border-black text-black flex items-center justify-center font-black text-xs tabular-nums mb-2.5">
                  04
                </div>
                <h4 className="font-display font-black text-sm text-gray-950 dark:text-[#FAFAFA] mb-1">
                  NDPA Data Compliance
                </h4>
                <p className="text-xs text-gray-700 dark:text-[#A3A3A3] font-medium leading-relaxed">
                  Full merchant data privacy and encrypted customer order history with complete audit receipts.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Features / Why Bukka AI Section */}
      <section id="features" className="py-20 md:py-28 bg-[#FAF7EE] dark:bg-[#0D0D0D] border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            
            {/* Left Column: Heading & FAQ */}
            <div>
              <span className="inline-block px-3 py-1 rounded-md border-2 border-black bg-[#FF80BF] text-black font-display font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] mb-3">
                BUILT FOR KITCHEN MASTERY
              </span>
              <h2 className="text-3xl md:text-5xl font-display font-black tracking-tight text-gray-950 dark:text-[#FAFAFA] leading-[1.15] text-balance">
                Turn WhatsApp into your fastest sales channel
              </h2>
              <p className="mt-6 text-gray-700 dark:text-[#B5B5B5] text-lg font-medium leading-relaxed">
                We combine conversational AI, instant payment reconciliation, and live queue tracking so
                you can focus on cooking hot meals, not texting back and forth.
              </p>
              
              {/* FAQ Accordion */}
              <div className="mt-12 space-y-4">
                <h3 className="font-display font-black text-xl text-gray-950 dark:text-[#FAFAFA] mb-4 flex items-center gap-2">
                  <span>Frequently Asked Questions</span>
                </h3>
                {faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-4 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] transition-all cursor-pointer"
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
                  className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-6 flex flex-col justify-between shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#2A2A2A] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl border-2 border-black dark:border-[#333333] bg-[#FAF7EE] dark:bg-[#111111] text-black dark:text-[#FAFAFA] flex items-center justify-center shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#000]">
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

      {/* 4. Testimonials Section */}
      <section id="testimonials" className="py-20 md:py-28 bg-[#FAF7EE] dark:bg-[#141414] border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block px-3 py-1 rounded-md border-2 border-black bg-[#25D366] text-black font-display font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] mb-3">
              CAMPUS TESTED &amp; APPROVED
            </span>
            <h2 className="text-3xl md:text-5xl font-display font-black tracking-tight text-gray-950 dark:text-[#FAFAFA] text-balance">
              Vendors Love the Clarity
            </h2>
            <p className="mt-4 text-gray-700 dark:text-[#B5B5B5] text-lg font-medium">
              Real bukkas making real money with zero WhatsApp order confusion.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.name}
                className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#1B1B1B] p-7 flex flex-col justify-between shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
              >
                <div>
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FFE600] text-black border-2 border-black shadow-[2px_2px_0px_0px_#000] mb-5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={14} className="fill-black text-black" />
                    ))}
                  </div>
                  <p className="font-sans text-gray-800 dark:text-[#E5E5E5] leading-relaxed text-base font-medium">
                    &ldquo;{testimonial.quote}&rdquo;
                  </p>
                </div>
                
                <div className="mt-8 pt-4 border-t-2 border-black/10 dark:border-[#2A2A2A] flex items-center justify-between">
                  <div>
                    <div className="font-display font-black text-gray-950 dark:text-[#FAFAFA] text-lg">
                      {testimonial.name}
                    </div>
                    <div className="text-xs font-bold text-gray-600 dark:text-[#8A8A8A] mt-0.5">
                      {testimonial.role}
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded-md border-2 border-black bg-[#2CD6EB] text-black font-display font-extrabold text-[11px] uppercase tracking-wider shadow-[2px_2px_0px_0px_#000]">
                    {testimonial.campus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Neo-Brutalist Billboard CTA Section */}
      <section className="py-20 md:py-28 bg-[#FAF7EE] dark:bg-[#0D0D0D]">
        <div className="max-w-5xl mx-auto px-6">
          <div className="relative rounded-3xl border-4 border-black bg-[#FA6131] text-white p-8 md:p-14 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#FFE600] text-center overflow-hidden">
            
            {/* Top Sticker Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FFE600] text-black font-display font-black text-xs uppercase tracking-wider border-2 border-black shadow-[2px_2px_0px_0px_#000] mb-5">
              <Rocket size={13} className="stroke-[2.5]" />
              <span>ONBOARD IN 5 MINUTES</span>
            </div>

            <h2 className="text-3xl md:text-5xl lg:text-6xl font-display font-black tracking-tight text-white leading-tight max-w-2xl mx-auto text-balance">
              Ready to scale your Bukka revenue?
            </h2>
            
            <p className="mt-4 text-orange-50 text-lg md:text-xl font-medium max-w-xl mx-auto">
              Equip your tables with smart QR codes and let Auntie Chioma handle the crowd while your bank collects green alerts.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link
                to="/onboard"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 font-display font-black text-lg bg-white hover:bg-[#FFE600] text-black rounded-xl border-3 border-black shadow-[4px_4px_0px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
              >
                <Wallet size={22} className="stroke-[2.5]" />
                <span>Set Up Your Kitchen</span>
                <Zap size={18} className="stroke-[2.5] fill-current" />
              </Link>
            </div>

            {/* Micro guarantee badge */}
            <div className="mt-6 flex items-center justify-center gap-2 text-xs font-display font-bold text-orange-100">
              <Check size={16} className="stroke-[3]" />
              <span>Zero setup fees • Cancel anytime • Direct bank payouts</span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default LandingPage;
