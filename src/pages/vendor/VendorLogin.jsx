import React, { useRef, useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useVendorAuth } from '../../context/VendorAuthContext';
import { getApiErrorMessage } from '../../services/api';
import { GENERAL_WHATSAPP_NUMBER } from '../public/VendorDirectory';

const PIN_LENGTH = 4;

const VendorLogin = () => {
  const [phone, setPhone] = useState('');
  const [pinDigits, setPinDigits] = useState(() => Array(PIN_LENGTH).fill(''));
  const [showPin, setShowPin] = useState(false);
  const [showPinHelp, setShowPinHelp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const pinRefs = useRef([]);
  const { login, vendorToken } = useVendorAuth();
  const navigate = useNavigate();

  if (vendorToken) {
    return <Navigate to="/vendor/dashboard" replace />;
  }

  const pinValue = pinDigits.join('');
  const phoneDigitsCount = phone.replace(/\D/g, '').length;
  const canSubmit = !loading && phoneDigitsCount >= 10 && pinValue.length === PIN_LENGTH;

  const focusPinBox = (index) => {
    const clamped = Math.max(0, Math.min(index, PIN_LENGTH - 1));
    pinRefs.current[clamped]?.focus();
  };

  const applyDigitsFrom = (startIndex, rawText) => {
    const digits = rawText.replace(/\D/g, '');
    if (!digits) return;

    setPinDigits((prev) => {
      const next = [...prev];
      let cursor = startIndex;
      for (const ch of digits) {
        if (cursor >= PIN_LENGTH) break;
        next[cursor] = ch;
        cursor += 1;
      }
      return next;
    });

    const nextFocus = Math.min(startIndex + digits.length, PIN_LENGTH - 1);
    requestAnimationFrame(() => focusPinBox(nextFocus));
  };

  const handlePinChange = (index, rawValue) => {
    const cleaned = rawValue.replace(/\D/g, '');
    if (!cleaned) {
      setPinDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      applyDigitsFrom(index, cleaned);
      return;
    }

    setPinDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });

    if (index < PIN_LENGTH - 1) {
      focusPinBox(index + 1);
    }
  };

  const handlePinKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (pinDigits[index]) {
        e.preventDefault();
        setPinDigits((prev) => {
          const next = [...prev];
          next[index] = '';
          return next;
        });
      } else if (index > 0) {
        e.preventDefault();
        setPinDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
        focusPinBox(index - 1);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      focusPinBox(index - 1);
    } else if (e.key === 'ArrowRight' && index < PIN_LENGTH - 1) {
      e.preventDefault();
      focusPinBox(index + 1);
    }
  };

  const handlePinPaste = (index, e) => {
    const pasted = e.clipboardData?.getData('text') || '';
    const digits = pasted.replace(/\D/g, '');
    if (!digits) return;
    e.preventDefault();
    applyDigitsFrom(0, digits.slice(0, PIN_LENGTH));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError(null);
    try {
      const normalizedPhone = phone.replace(/[^\d+]/g, '');
      await login({ phone_number: normalizedPhone, pin: pinValue });
      navigate('/vendor/dashboard');
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Could not sign in. Check your WhatsApp number and 4-digit PIN, then try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const setPinWhatsAppUrl = `https://wa.me/${GENERAL_WHATSAPP_NUMBER}?text=${encodeURIComponent('/setpin ')}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#0f1118] text-white selection:bg-[#FA6131]/30 selection:text-white">
      {/* Top Bar */}
      <header className="w-full max-w-md mx-auto px-5 pt-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6131] rounded-md py-1"
        >
          <ArrowLeft size={15} />
          <span>Back to Bukka AI</span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center px-5 py-8 w-full max-w-md mx-auto">
        <div className="mb-8 text-center">
          <img
            src="/bukkaai-logo-light.png"
            alt="Bukka AI"
            className="h-11 w-auto mx-auto mb-5"
          />
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Vendor Sign In
          </h1>
          <p className="text-sm text-gray-400 mt-2 leading-relaxed">
            Manage incoming orders, menu stock, and daily payouts.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-[#171B26] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-[0_16px_40px_rgba(0,0,0,0.4)] space-y-6"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/25 text-red-300 px-4 py-3 rounded-xl text-sm leading-snug"
            >
              <AlertCircle size={17} className="shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* WhatsApp Phone Number */}
          <div>
            <label
              htmlFor="vendor-phone"
              className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2"
            >
              WhatsApp Phone Number
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Phone size={18} />
              </div>
              <input
                id="vendor-phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0803 123 4567"
                className="w-full bg-[#0f1118] border border-white/15 rounded-xl pl-11 pr-4 py-3.5 text-base tabular-nums text-white caret-[#FA6131] placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                required
              />
            </div>
            <p className="text-xs text-gray-400 mt-1.5">
              Works with 080... or +234... formats.
            </p>
          </div>

          {/* 4-Digit Kitchen PIN */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span
                id="vendor-pin-label"
                className="text-xs font-semibold uppercase tracking-wider text-gray-300"
              >
                4-Digit Kitchen PIN
              </span>
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-pressed={showPin}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-300 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6131] rounded px-1 py-0.5 cursor-pointer"
              >
                {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>{showPin ? 'Hide' : 'Show'}</span>
              </button>
            </div>

            <div
              role="group"
              aria-labelledby="vendor-pin-label"
              className="grid grid-cols-4 gap-3"
            >
              {pinDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    pinRefs.current[index] = el;
                  }}
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  autoComplete={index === 0 ? 'one-time-code' : 'off'}
                  aria-label={`PIN digit ${index + 1}`}
                  value={digit}
                  onChange={(e) => handlePinChange(index, e.target.value)}
                  onKeyDown={(e) => handlePinKeyDown(index, e)}
                  onPaste={(e) => handlePinPaste(index, e)}
                  onFocus={(e) => e.target.select()}
                  className="w-full h-14 bg-[#0f1118] border border-white/15 rounded-xl text-center text-xl font-bold tabular-nums text-white caret-[#FA6131] placeholder:text-gray-600 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                  placeholder="•"
                />
              ))}
            </div>
          </div>

          {/* Primary Submit */}
          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full bg-[#FA6131] hover:bg-[#e85525] active:bg-[#d94b1e] text-white py-3.5 rounded-xl font-semibold text-base flex justify-center items-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-[#FA6131] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6131] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171B26] cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In to Kitchen</span>
            )}
          </button>

          {/* Collapsible Forgot PIN Disclosure */}
          <div className="pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowPinHelp((prev) => !prev)}
              aria-expanded={showPinHelp}
              className="w-full flex items-center justify-between text-xs font-medium text-gray-300 hover:text-white py-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6131] rounded cursor-pointer"
            >
              <span>Forgot your 4-digit PIN?</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${showPinHelp ? 'rotate-180' : ''}`}
              />
            </button>

            {showPinHelp && (
              <div className="mt-3 pt-3 border-t border-white/5 space-y-2.5 text-xs text-gray-300 leading-relaxed">
                <p>
                  Reset your PIN straight from your registered WhatsApp number by sending{' '}
                  <code className="px-1.5 py-0.5 rounded bg-[#0f1118] border border-white/10 text-white font-mono">
                    /setpin 1234
                  </code>{' '}
                  (with your chosen 4 digits) to Bukka AI.
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-0.5">
                  <a
                    href={setPinWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#25D366] hover:underline underline-offset-4"
                  >
                    <MessageCircle size={14} />
                    <span>Reset via WhatsApp</span>
                  </a>
                  <a
                    href="mailto:hello@bukkaai.com?subject=Vendor%20PIN%20Reset"
                    className="font-medium text-gray-300 hover:text-white underline underline-offset-4"
                  >
                    Email hello@bukkaai.com
                  </a>
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Bottom Onboarding Link */}
        <p className="mt-6 text-center text-xs text-gray-400">
          New vendor?{' '}
          <Link
            to="/onboard"
            className="inline-flex items-center gap-1 font-semibold text-[#FA6131] hover:underline underline-offset-4"
          >
            <span>Set up your store</span>
            <ArrowRight size={13} />
          </Link>
        </p>
      </main>
    </div>
  );
};

export default VendorLogin;
