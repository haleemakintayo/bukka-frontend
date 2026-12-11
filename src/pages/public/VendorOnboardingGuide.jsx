import React from 'react';
import {
  CheckCircle2,
  Store,
  ListPlus,
  CreditCard,
  ArrowRight,
  MessageCircle,
  Package,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';

const steps = [
  {
    step: '01',
    title: 'Store Profile & WhatsApp',
    desc: 'Enter your kitchen name, WhatsApp number, email, password, and 4-digit security PIN.',
    icon: Store,
    tint: 'bg-[#FFE600] text-black',
  },
  {
    step: '02',
    title: 'Menu & Delivery Setup',
    desc: 'Add starter dishes, configure delivery or pickup, and set your takeaway container fee.',
    icon: ListPlus,
    tint: 'bg-[#2CD6EB] text-black',
  },
  {
    step: '03',
    title: '1-Tap WhatsApp Link',
    desc: 'Pair our bot to your WhatsApp phone in one tap to receive verified paid order alerts.',
    icon: MessageCircle,
    tint: 'bg-[#25D366] text-black',
  },
];

export default function VendorOnboardingGuide() {
  const demoPairingCode = '8f3a9b21';

  usePageMeta({
    title: 'Vendor Setup Guide | Bukka AI',
    description:
      'Step-by-step guide to setting up your Nigerian food business on Bukka AI for WhatsApp ordering and verified bank payouts.',
    canonicalPath: '/guide',
  });

  return (
    <main className="min-h-screen bg-[#FAF7EE] dark:bg-[#0D0D0D] py-12 sm:py-16 px-4 sm:px-6 font-sans text-gray-950 dark:text-[#FAFAFA] transition-colors">
      <div className="max-w-5xl mx-auto space-y-10">

        {/* Hero Card */}
        <section className="rounded-3xl border-3 border-black dark:border-[#2E2E2E] bg-[#FA6131] p-8 md:p-12 text-white shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#FFE600]">
          <div className="inline-flex items-center px-3 py-1 rounded-md border-2 border-black bg-[#FFE600] text-black text-xs font-display font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] mb-4">
            WhatsApp-First Ordering
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-black tracking-tight mb-4 text-balance">
            Getting Started with Bukka AI
          </h1>
          <p className="text-orange-50 max-w-2xl text-base md:text-lg leading-relaxed font-medium">
            Setting up your kitchen takes just a few minutes. Customers order directly through WhatsApp or your web menu, and you receive verified order alerts on WhatsApp with daily bank settlement or instant dashboard withdrawal.
          </p>
          <div className="pt-6">
            <Link
              to="/onboard"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-white hover:bg-[#FFE600] text-black font-display font-black text-sm uppercase tracking-wide border-2 border-black shadow-[4px_4px_0px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
            >
              <span>Launch Your Kitchen Now</span>
              <ArrowRight size={16} className="stroke-[2.5]" />
            </Link>
          </div>
        </section>

        {/* Stepper Overview */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-black text-gray-950 dark:text-[#FAFAFA]">
            Three steps to go live
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-6 shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#2A2A2A] flex items-start gap-4"
              >
                <div
                  className={`w-12 h-12 rounded-xl border-2 border-black flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_#000] ${s.tint}`}
                >
                  <s.icon className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <p className="font-display text-xs font-black text-[#FA6131] uppercase tracking-wider mb-1">
                    Step {s.step}
                  </p>
                  <h3 className="font-display font-black text-base mb-1 text-gray-950 dark:text-[#FAFAFA]">
                    {s.title}
                  </h3>
                  <p className="text-gray-700 dark:text-[#A3A3A3] text-xs sm:text-sm leading-relaxed font-medium">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Details Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-7 sm:p-8 space-y-4 shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#2A2A2A]">
            <div className="w-12 h-12 rounded-xl border-2 border-black bg-[#FFE600] text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
              <CreditCard className="w-6 h-6 stroke-[2.5]" />
            </div>
            <h2 className="font-display text-xl font-black tracking-tight text-gray-950 dark:text-[#FAFAFA]">
              1. Profile &amp; Verified Bank Payouts
            </h2>
            <p className="text-gray-700 dark:text-[#B5B5B5] text-sm leading-relaxed font-medium">
              Enter your business name, WhatsApp operating number, and your <strong>Nigerian Bank Account</strong> (GTBank, Access, Kuda, OPay, PalmPay, Moniepoint, and more).
            </p>
            <p className="text-gray-700 dark:text-[#B5B5B5] text-sm leading-relaxed font-medium">
              When customers pay through verified checkout, funds settle daily to your account or can be withdrawn anytime with your 4-digit PIN.
            </p>
          </div>

          <div className="rounded-3xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-7 sm:p-8 space-y-4 shadow-[5px_5px_0px_0px_#000] dark:shadow-[5px_5px_0px_0px_#2A2A2A]">
            <div className="w-12 h-12 rounded-xl border-2 border-black bg-[#2CD6EB] text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
              <Package className="w-6 h-6 stroke-[2.5]" />
            </div>
            <h2 className="font-display text-xl font-black tracking-tight text-gray-950 dark:text-[#FAFAFA]">
              2. Takeaway Packs &amp; Delivery Options
            </h2>
            <p className="text-gray-700 dark:text-[#B5B5B5] text-sm leading-relaxed font-medium">
              Configure your <strong>Takeaway Pack Fee</strong> (e.g. ₦150, ₦200) to be added automatically at checkout.
            </p>
            <p className="text-gray-700 dark:text-[#B5B5B5] text-sm leading-relaxed font-medium">
              You can also set delivery zone fees or offer direct kitchen pickup for walk-in customers.
            </p>
          </div>
        </section>

        {/* Step 3 - 1-Tap WhatsApp Linking */}
        <section className="rounded-3xl border-3 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] p-7 sm:p-10 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#2A2A2A] space-y-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl border-2 border-black bg-[#25D366] text-black flex items-center justify-center shadow-[3px_3px_0px_0px_#000] shrink-0">
              <MessageCircle className="w-7 h-7 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-black tracking-tight text-gray-950 dark:text-[#FAFAFA]">
                3. 1-Tap WhatsApp Linking
              </h2>
              <p className="text-gray-600 dark:text-[#A3A3A3] text-sm font-medium mt-0.5">
                Your automated kitchen order alert system.
              </p>
            </div>
          </div>

          <p className="text-sm md:text-base text-gray-700 dark:text-[#B5B5B5] font-medium leading-relaxed max-w-3xl">
            Bukka AI delivers paid order alerts right where you spend your day: <strong className="text-gray-950 dark:text-white">WhatsApp</strong>. You do not need to keep a browser tab open to know when a paid order arrives.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="rounded-2xl border-2 border-black/15 dark:border-[#2E2E2E] bg-[#FAF7EE] dark:bg-[#111111] p-6 space-y-4">
              <h3 className="font-display font-black text-base text-[#FA6131]">
                How 1-Tap Linking Works
              </h3>
              <ul className="space-y-3.5 text-xs md:text-sm text-gray-800 dark:text-[#E5E5E5] font-medium">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-md border-2 border-black bg-[#FFE600] text-black flex items-center justify-center shrink-0 font-display font-black text-xs mt-0.5">
                    1
                  </span>
                  <p>After completing the onboarding form, you receive a unique pairing code.</p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-md border-2 border-black bg-[#2CD6EB] text-black flex items-center justify-center shrink-0 font-display font-black text-xs mt-0.5">
                    2
                  </span>
                  <p>Tap the green <strong>&ldquo;Connect WhatsApp in 1 Tap&rdquo;</strong> button.</p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-md border-2 border-black bg-[#25D366] text-black flex items-center justify-center shrink-0 font-display font-black text-xs mt-0.5">
                    3
                  </span>
                  <p>
                    WhatsApp opens with{' '}
                    <code className="bg-black text-[#25D366] px-2 py-0.5 rounded font-mono text-xs">
                      /link {demoPairingCode}
                    </code>{' '}
                    pre-filled. Press send and you are connected.
                  </p>
                </li>
              </ul>

              <div className="p-3.5 rounded-xl border-2 border-black bg-[#BBF7D0] text-black flex items-center gap-2.5 text-xs font-semibold">
                <CheckCircle2 className="w-5 h-5 shrink-0 stroke-[2.5]" />
                <p>
                  Your kitchen immediately receives paid order pings, customer phone numbers, and delivery or pickup details.
                </p>
              </div>
            </div>

            {/* Mock WhatsApp Chat Preview */}
            <div className="rounded-2xl border-2 border-black dark:border-[#333333] bg-[#111111] text-white p-5 flex flex-col space-y-4 shadow-[4px_4px_0px_0px_#000]">
              <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                <div className="w-8 h-8 rounded-lg border-2 border-black bg-[#25D366] text-black flex items-center justify-center font-display font-black text-xs">
                  B
                </div>
                <div>
                  <p className="font-display font-bold text-xs text-white">Bukka AI Order Alerts</p>
                  <p className="text-[11px] text-[#25D366] font-semibold">Online · WhatsApp Business</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-end">
                  <div className="bg-[#005c4b] text-white px-3.5 py-2 rounded-2xl rounded-tr-sm text-xs font-mono">
                    /link {demoPairingCode}
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="bg-[#202c33] text-white px-3.5 py-2.5 rounded-2xl rounded-tl-sm text-xs border border-white/10 max-w-[90%] leading-relaxed">
                    <strong>Store linked successfully.</strong>
                    <br /><br />
                    New paid orders from your customers will appear here instantly with contact, delivery or pickup, and payment confirmation details.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="flex justify-center pt-2 pb-4">
          <Link
            to="/onboard"
            className="inline-flex items-center gap-2.5 bg-[#FA6131] hover:bg-[#ff7244] text-white px-8 py-4 rounded-xl font-display font-black text-base uppercase tracking-wide border-3 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
          >
            <span>Start Your Free Store</span>
            <ArrowRight size={18} className="stroke-[2.5]" />
          </Link>
        </div>

      </div>
    </main>
  );
}
