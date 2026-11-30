import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  X,
} from 'lucide-react';
import {
  getApiErrorCode,
  getApiErrorMessage,
} from '../../services/api';

const PIN_LENGTH = 4;

const PinAuthorizeModal = ({
  isOpen,
  onClose,
  title = 'Authorize Action',
  description = 'Enter your 4-digit action PIN to confirm this change.',
  confirmLabel = 'Confirm with PIN',
  onAuthorize,
}) => {
  const [pinDigits, setPinDigits] = useState(() => Array(PIN_LENGTH).fill(''));
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [errorCode, setErrorCode] = useState(null);

  const pinRefs = useRef([]);

  useEffect(() => {
    if (isOpen) {
      setPinDigits(Array(PIN_LENGTH).fill(''));
      setShowPin(false);
      setSubmitting(false);
      setError(null);
      setErrorCode(null);
      const timer = setTimeout(() => {
        pinRefs.current[0]?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const pinValue = pinDigits.join('');
  const canSubmit = !submitting && pinValue.length === PIN_LENGTH;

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

  const handlePinPaste = (e) => {
    const pasted = e.clipboardData?.getData('text') || '';
    const digits = pasted.replace(/\D/g, '');
    if (!digits) return;
    e.preventDefault();
    applyDigitsFrom(0, digits.slice(0, PIN_LENGTH));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit || !onAuthorize) return;

    setSubmitting(true);
    setError(null);
    setErrorCode(null);

    try {
      await onAuthorize(pinValue);
    } catch (err) {
      const code = getApiErrorCode(err);
      setErrorCode(code);
      setError(
        getApiErrorMessage(err, 'Invalid 4-digit PIN. Please try again.')
      );
      if (code === 'INVALID_PIN') {
        setPinDigits(Array(PIN_LENGTH).fill(''));
        requestAnimationFrame(() => focusPinBox(0));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-authorize-title"
    >
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-xs"
        onClick={() => !submitting && onClose?.()}
      />

      <div className="relative w-full max-w-sm bg-[#171B26] border border-white/10 rounded-2xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.55)] z-10 space-y-5 text-white">
        <button
          type="button"
          onClick={() => !submitting && onClose?.()}
          disabled={submitting}
          aria-label="Close PIN authorization dialog"
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors disabled:opacity-40 cursor-pointer"
        >
          <X size={16} />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div className="w-10 h-10 rounded-xl bg-[#FA6131]/15 border border-[#FA6131]/25 text-[#FA6131] flex items-center justify-center shrink-0">
            <KeyRound size={20} />
          </div>
          <div>
            <h3 id="pin-authorize-title" className="text-base font-bold text-white leading-snug">
              {title}
            </h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/25 text-red-300 px-3.5 py-3 rounded-xl text-xs leading-relaxed"
          >
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-400" />
            <div className="space-y-1">
              <p>{error}</p>
              {errorCode === 'PIN_NOT_SET' && (
                <Link
                  to="/vendor/settings?tab=security"
                  onClick={() => onClose?.()}
                  className="inline-block font-semibold text-white underline underline-offset-4"
                >
                  Set up your 4-digit PIN in Security settings
                </Link>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span
                id="pin-authorize-input-label"
                className="text-xs font-semibold uppercase tracking-wider text-gray-300"
              >
                4-Digit Action PIN
              </span>
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-pressed={showPin}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-300 hover:text-white transition-colors cursor-pointer"
              >
                {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>{showPin ? 'Hide' : 'Show'}</span>
              </button>
            </div>

            <div
              role="group"
              aria-labelledby="pin-authorize-input-label"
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
                  autoComplete="off"
                  aria-label={`Action PIN digit ${index + 1}`}
                  value={digit}
                  onChange={(e) => handlePinChange(index, e.target.value)}
                  onKeyDown={(e) => handlePinKeyDown(index, e)}
                  onPaste={handlePinPaste}
                  onFocus={(e) => e.target.select()}
                  disabled={submitting}
                  className="w-full h-14 bg-[#0f1118] border border-white/15 rounded-xl text-center text-xl font-bold tabular-nums text-white caret-[#FA6131] placeholder:text-gray-600 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors disabled:opacity-50"
                  placeholder="•"
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onClose?.()}
              disabled={submitting}
              className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-xs font-semibold transition-colors disabled:opacity-40 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-1 py-3 rounded-xl bg-[#FA6131] hover:bg-[#e85525] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>{confirmLabel}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PinAuthorizeModal;
