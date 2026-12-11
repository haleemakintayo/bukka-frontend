import React, { useRef, useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useVendorAuth } from '../../context/VendorAuthContext';
import {
  getApiErrorCode,
  getApiErrorDetail,
  getApiErrorMessage,
} from '../../services/api';
import VendorAuthShell from '../../components/vendor/VendorAuthShell';
import { usePageMeta } from '../../hooks/usePageMeta';

const PIN_LENGTH = 4;

const checkPasswordRules = (pwd) => ({
  minLength: pwd.length >= 8,
  hasLetter: /[A-Za-z]/.test(pwd),
  hasDigit: /\d/.test(pwd),
});

const looksLikePhone = (value) => {
  const trimmed = value.trim();
  return trimmed.length > 0 && !trimmed.includes('@') && /\d{4,}/.test(trimmed.replace(/\D/g, ''));
};

const getInputClass = (hasError) =>
  `w-full bg-[#FAF7EE] dark:bg-[#111111] border-2 rounded-xl py-3.5 text-base text-gray-950 dark:text-[#FAFAFA] caret-[#FA6131] placeholder:text-gray-500 dark:placeholder:text-[#737373] focus:outline-none focus:ring-3 transition-colors ${
    hasError
      ? 'border-red-600 dark:border-red-500 focus:border-red-600 focus:ring-red-500/20'
      : 'border-black/80 dark:border-[#333333] focus:border-[#FA6131] focus:ring-[#FA6131]/20'
  }`;

const primaryButtonClass =
  'w-full font-display font-extrabold text-base uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white py-3.5 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#000] dark:hover:shadow-[2px_2px_0px_0px_#FFE600] active:translate-x-1 active:translate-y-1 active:shadow-none flex justify-center items-center gap-2 transition-all disabled:opacity-60 disabled:shadow-none dark:disabled:shadow-none disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 cursor-pointer';

const VendorLogin = () => {
  const [mode, setMode] = useState('sign-in'); // 'sign-in' | 'upgrade'
  const [upgradeStep, setUpgradeStep] = useState(1); // 1: Verify store (Phone + PIN) | 2: Create Password

  // Standard password sign-in state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Legacy PIN -> Password upgrade state
  const [upgradePhone, setUpgradePhone] = useState('');
  const [upgradeVendorName, setUpgradeVendorName] = useState('');
  const [upgradeHasEmail, setUpgradeHasEmail] = useState(false);
  const [upgradeEmail, setUpgradeEmail] = useState('');
  const [pinDigits, setPinDigits] = useState(() => Array(PIN_LENGTH).fill(''));
  const [showPin, setShowPin] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [infoNotice, setInfoNotice] = useState(null);

  const identifierRef = useRef(null);
  const passwordRef = useRef(null);
  const upgradePhoneRef = useRef(null);
  const newPasswordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const pinRefs = useRef([]);

  const { login, upgradePassword, vendorToken } = useVendorAuth();
  const navigate = useNavigate();

  usePageMeta({
    title: 'Vendor Sign In | Bukka AI',
    description: 'Sign in to your Bukka AI vendor kitchen dashboard.',
    noIndex: true,
  });

  if (vendorToken) {
    return <Navigate to="/vendor/dashboard" replace />;
  }

  const pinValue = pinDigits.join('');
  const pwdRules = checkPasswordRules(newPassword);
  const isNewPasswordStrong = pwdRules.minLength && pwdRules.hasLetter && pwdRules.hasDigit;
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // Dynamic icon for identifier input
  const IdentifierIcon = identifier.includes('@')
    ? Mail
    : looksLikePhone(identifier)
      ? Phone
      : User;

  // ── PIN Box Helpers ──────────────────────────────────────────────────────
  const focusPinBox = (index) => {
    const clamped = Math.max(0, Math.min(index, PIN_LENGTH - 1));
    pinRefs.current[clamped]?.focus();
  };

  const applyDigitsFrom = (startIndex, rawText) => {
    const digits = rawText.replace(/\D/g, '');
    if (!digits) return;

    clearFieldError('pin');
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
    clearFieldError('pin');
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
      clearFieldError('pin');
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

  // ── Mode Switching ───────────────────────────────────────────────────────
  const switchToUpgradeMode = ({ vendorName = '', hasEmail = false, prefillPhone = '', notice = null } = {}) => {
    setError(null);
    setFieldErrors({});
    setInfoNotice(notice);
    setUpgradeVendorName(vendorName);
    setUpgradeHasEmail(Boolean(hasEmail));
    if (prefillPhone) {
      setUpgradePhone(prefillPhone);
    } else if (looksLikePhone(identifier)) {
      setUpgradePhone(identifier.trim());
    }
    setPinDigits(Array(PIN_LENGTH).fill(''));
    setNewPassword('');
    setConfirmPassword('');
    setUpgradeStep(1);
    setMode('upgrade');
  };

  const switchToSignInMode = () => {
    setError(null);
    setFieldErrors({});
    setInfoNotice(null);
    setUpgradeStep(1);
    setMode('sign-in');
  };

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const nextErrors = {};
    if (identifier.trim().length < 3) {
      nextErrors.identifier = 'Enter your registered WhatsApp phone number or email.';
    }
    if (!password) {
      nextErrors.password = 'Enter your password to sign in.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError(null);
      if (nextErrors.identifier) identifierRef.current?.focus();
      else if (nextErrors.password) passwordRef.current?.focus();
      return;
    }

    setLoading(true);
    setError(null);
    setFieldErrors({});
    setInfoNotice(null);

    try {
      const cleanedIdentifier = identifier.trim();
      await login({ identifier: cleanedIdentifier, password });
      navigate('/vendor/dashboard');
    } catch (err) {
      const code = getApiErrorCode(err);
      if (code === 'PASSWORD_SETUP_REQUIRED') {
        const detail = getApiErrorDetail(err) || {};
        switchToUpgradeMode({
          vendorName: detail.vendor_name || '',
          hasEmail: Boolean(detail.has_email),
          prefillPhone: looksLikePhone(identifier) ? identifier.trim() : '',
          notice:
            detail.message ||
            'Your account still uses a 4-digit PIN only. Verify your PIN below to set a password.',
        });
        return;
      }

      setError(
        getApiErrorMessage(
          err,
          'Could not sign in. Check your phone/email and password, then try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradeStepOneNext = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (upgradePhone.replace(/\D/g, '').length < 10) {
      nextErrors.upgradePhone = 'Enter a valid 10–11 digit WhatsApp phone number.';
    }
    if (pinValue.length < PIN_LENGTH) {
      nextErrors.pin = 'Enter all 4 digits of your current PIN.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      if (nextErrors.upgradePhone) upgradePhoneRef.current?.focus();
      else if (nextErrors.pin) focusPinBox(pinDigits.findIndex((d) => !d));
      return;
    }

    setFieldErrors({});
    setError(null);
    setUpgradeStep(2);
    requestAnimationFrame(() => newPasswordRef.current?.focus());
  };

  const handleUpgradeSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const nextErrors = {};
    if (!isNewPasswordStrong) {
      nextErrors.newPassword = 'Use at least 8 characters with both a letter and a number.';
    }
    if (!passwordsMatch) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      if (nextErrors.newPassword) newPasswordRef.current?.focus();
      else if (nextErrors.confirmPassword) confirmPasswordRef.current?.focus();
      return;
    }

    setLoading(true);
    setError(null);
    setFieldErrors({});

    try {
      const normalizedPhone = upgradePhone.replace(/[^\d+]/g, '');
      const payload = {
        phone_number: normalizedPhone,
        current_pin: pinValue,
        new_password: newPassword,
      };
      if (upgradeEmail.trim()) {
        payload.email = upgradeEmail.trim();
      }
      await upgradePassword(payload);
      navigate('/vendor/dashboard');
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Could not verify your PIN or set your password. Double-check your details and try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <VendorAuthShell
      backTo="/"
      backLabel="Back to Bukka AI"
      title={mode === 'sign-in' ? 'Vendor Sign In' : 'Set Your Account Password'}
      subtitle={
        mode === 'sign-in'
          ? 'Sign in to manage orders, menu stock, and payouts.'
          : upgradeStep === 1
            ? 'Step 1 of 2: Confirm your store phone number and 4-digit PIN.'
            : 'Step 2 of 2: Choose a password for faster, safer sign-ins.'
      }
      footer={
        <p className="text-center text-sm font-medium text-gray-700 dark:text-[#A3A3A3]">
          New vendor?{' '}
          <Link
            to="/onboard"
            className="inline-flex items-center gap-1 font-display font-bold text-[#D94C20] dark:text-[#FA6131] hover:underline underline-offset-4"
          >
            <span>Set up your store</span>
            <ArrowRight size={14} className="stroke-[2.5]" />
          </Link>
        </p>
      }
    >
      {mode === 'sign-in' ? (
        <form onSubmit={handleSignInSubmit} noValidate className="space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 bg-red-50 dark:bg-[#261414] border-2 border-red-600/40 dark:border-red-500/40 text-red-800 dark:text-red-200 px-4 py-3 rounded-xl text-sm font-medium leading-snug"
            >
              <AlertCircle size={17} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* WhatsApp Phone or Email */}
          <div>
            <label
              htmlFor="vendor-identifier"
              className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-2"
            >
              WhatsApp Phone or Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500 dark:text-[#8A8A8A]">
                <IdentifierIcon size={18} />
              </div>
              <input
                ref={identifierRef}
                id="vendor-identifier"
                type="text"
                autoComplete="username"
                aria-invalid={Boolean(fieldErrors.identifier)}
                aria-describedby={fieldErrors.identifier ? 'vendor-identifier-error' : undefined}
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  clearFieldError('identifier');
                }}
                placeholder="0803 123 4567 or email"
                className={`${getInputClass(fieldErrors.identifier)} pl-11 pr-4`}
                required
              />
            </div>
            {fieldErrors.identifier && (
              <p id="vendor-identifier-error" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                {fieldErrors.identifier}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="vendor-password"
                className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5]"
              >
                Password
              </label>
              <Link
                to="/vendor/forgot-password"
                className="font-display text-xs font-bold text-[#D94C20] dark:text-[#FA6131] hover:underline underline-offset-4 rounded"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500 dark:text-[#8A8A8A]">
                <Lock size={18} />
              </div>
              <input
                ref={passwordRef}
                id="vendor-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'vendor-password-error' : undefined}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError('password');
                }}
                placeholder="Enter your password"
                className={`${getInputClass(fieldErrors.password)} pl-11 pr-12`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-500 dark:text-[#8A8A8A] hover:text-gray-950 dark:hover:text-white transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="vendor-password-error" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Vivid Primary Submit */}
          <button type="submit" disabled={loading} className={primaryButtonClass}>
            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In to Kitchen</span>
            )}
          </button>

          {/* Single Clean Legacy PIN Upgrade Link */}
          <div className="pt-4 border-t-2 border-black/10 dark:border-[#262626] text-center">
            <button
              type="button"
              onClick={() => switchToUpgradeMode()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white transition-colors rounded px-1.5 py-1 cursor-pointer"
            >
              <KeyRound size={14} className="text-[#D94C20] dark:text-[#FFE600] shrink-0" />
              <span>Using a 4-digit PIN only? Set your password</span>
              <ArrowRight size={13} className="shrink-0" />
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          {/* 2-Step Progress Indicator */}
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2">
              <span
                className={`w-6 h-6 rounded-md border-2 border-black font-display font-black text-xs flex items-center justify-center shrink-0 ${
                  upgradeStep === 1
                    ? 'bg-[#FFE600] text-black'
                    : 'bg-[#25D366] text-black'
                }`}
              >
                {upgradeStep > 1 ? <Check size={13} className="stroke-[3]" /> : '1'}
              </span>
              <span className="font-display font-bold text-xs text-gray-950 dark:text-[#FAFAFA]">
                Verify Store
              </span>
            </div>
            <div className="h-0.5 w-6 bg-black/20 dark:bg-[#333333]" />
            <div className="flex-1 flex items-center gap-2">
              <span
                className={`w-6 h-6 rounded-md border-2 font-display font-black text-xs flex items-center justify-center shrink-0 ${
                  upgradeStep === 2
                    ? 'border-black bg-[#FFE600] text-black'
                    : 'border-black/25 dark:border-[#333333] bg-[#FAF7EE] dark:bg-[#111111] text-gray-500 dark:text-[#737373]'
                }`}
              >
                2
              </span>
              <span
                className={`font-display font-bold text-xs ${
                  upgradeStep === 2
                    ? 'text-gray-950 dark:text-[#FAFAFA]'
                    : 'text-gray-500 dark:text-[#737373]'
                }`}
              >
                New Password
              </span>
            </div>
          </div>

          {upgradeStep === 1 ? (
            <form onSubmit={handleUpgradeStepOneNext} noValidate className="space-y-5">
              {/* Compact Context Banner */}
              <div className="flex items-start gap-2.5 bg-[#FEF08A] dark:bg-[#FFE600] border-2 border-black text-black px-3.5 py-2.5 rounded-xl text-xs font-semibold leading-relaxed shadow-[2px_2px_0px_0px_#000]">
                <ShieldCheck size={16} className="shrink-0 mt-0.5 text-black stroke-[2.5]" />
                <div>
                  {upgradeVendorName && (
                    <p className="font-display font-black text-black mb-0.5">
                      {upgradeVendorName}
                    </p>
                  )}
                  <p>
                    {infoNotice ||
                      'Your 4-digit PIN stays active for payout approvals after you add a password.'}
                  </p>
                </div>
              </div>

              {/* Registered WhatsApp Phone */}
              <div>
                <label
                  htmlFor="upgrade-phone"
                  className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-2"
                >
                  WhatsApp Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500 dark:text-[#8A8A8A]">
                    <Phone size={18} />
                  </div>
                  <input
                    ref={upgradePhoneRef}
                    id="upgrade-phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    aria-invalid={Boolean(fieldErrors.upgradePhone)}
                    value={upgradePhone}
                    onChange={(e) => {
                      setUpgradePhone(e.target.value);
                      clearFieldError('upgradePhone');
                    }}
                    placeholder="0803 123 4567"
                    className={`${getInputClass(fieldErrors.upgradePhone)} pl-11 pr-4 tabular-nums`}
                    required
                  />
                </div>
                {fieldErrors.upgradePhone && (
                  <p className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.upgradePhone}
                  </p>
                )}
              </div>

              {/* Current 4-Digit PIN */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    id="upgrade-pin-label"
                    className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5]"
                  >
                    Current 4-Digit PIN
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    aria-pressed={showPin}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{showPin ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                <div
                  role="group"
                  aria-labelledby="upgrade-pin-label"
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
                      aria-label={`Current PIN digit ${index + 1}`}
                      value={digit}
                      onChange={(e) => handlePinChange(index, e.target.value)}
                      onKeyDown={(e) => handlePinKeyDown(index, e)}
                      onPaste={(e) => handlePinPaste(index, e)}
                      onFocus={(e) => e.target.select()}
                      className={`w-full h-14 bg-[#FAF7EE] dark:bg-[#111111] border-2 rounded-xl text-center text-xl font-display font-black tabular-nums text-gray-950 dark:text-[#FAFAFA] caret-[#FA6131] placeholder:text-gray-400 dark:placeholder:text-[#525252] focus:outline-none focus:ring-3 transition-colors ${
                        fieldErrors.pin
                          ? 'border-red-600 dark:border-red-500 focus:border-red-600 focus:ring-red-500/20'
                          : 'border-black/80 dark:border-[#333333] focus:border-[#FA6131] focus:ring-[#FA6131]/20'
                      }`}
                      placeholder="•"
                    />
                  ))}
                </div>
                {fieldErrors.pin && (
                  <p className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.pin}
                  </p>
                )}
              </div>

              <button type="submit" className={primaryButtonClass}>
                <span>Continue</span>
                <ArrowRight size={18} className="stroke-[2.5]" />
              </button>

              <div className="pt-3 border-t-2 border-black/10 dark:border-[#262626] text-center">
                <button
                  type="button"
                  onClick={switchToSignInMode}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Back to Password Sign In</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleUpgradeSubmit} noValidate className="space-y-4">
              {/* Verified Store Chip */}
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#FAF7EE] dark:bg-[#111111] border-2 border-black/15 dark:border-[#2A2A2A] text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Phone size={14} className="text-[#25D366] shrink-0" />
                  <span className="font-display font-bold tabular-nums text-gray-950 dark:text-[#FAFAFA] truncate">
                    {upgradePhone}
                  </span>
                  <span className="text-gray-500 dark:text-[#737373]">• PIN ready</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setFieldErrors({});
                    setUpgradeStep(1);
                  }}
                  className="font-display font-bold text-[#D94C20] dark:text-[#FA6131] hover:underline shrink-0 cursor-pointer"
                >
                  Edit
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 bg-red-50 dark:bg-[#261414] border-2 border-red-600/40 dark:border-red-500/40 text-red-800 dark:text-red-200 px-4 py-3 rounded-xl text-sm font-medium leading-snug"
                >
                  <AlertCircle size={17} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                  <div className="space-y-1">
                    <p>{error}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setUpgradeStep(1);
                      }}
                      className="text-xs font-bold underline underline-offset-4 cursor-pointer"
                    >
                      Check phone number or PIN
                    </button>
                  </div>
                </div>
              )}

              {/* New Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="upgrade-new-password"
                    className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5]"
                  >
                    New Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-pressed={showNewPassword}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{showNewPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500 dark:text-[#8A8A8A]">
                    <Lock size={18} />
                  </div>
                  <input
                    ref={newPasswordRef}
                    id="upgrade-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    aria-invalid={Boolean(fieldErrors.newPassword)}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      clearFieldError('newPassword');
                    }}
                    placeholder="At least 8 characters"
                    className={`${getInputClass(fieldErrors.newPassword)} pl-11 pr-4 py-3`}
                    required
                  />
                </div>
                {fieldErrors.newPassword && (
                  <p className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.newPassword}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="upgrade-confirm-password"
                  className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500 dark:text-[#8A8A8A]">
                    <Lock size={18} />
                  </div>
                  <input
                    ref={confirmPasswordRef}
                    id="upgrade-confirm-password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearFieldError('confirmPassword');
                    }}
                    placeholder="Re-enter your password"
                    className={`${getInputClass(fieldErrors.confirmPassword)} pl-11 pr-4 py-3`}
                    required
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Live Password Rules */}
              <ul className="space-y-1 text-xs font-medium">
                <li className={`flex items-center gap-2 ${pwdRules.minLength ? 'text-emerald-700 dark:text-[#25D366]' : 'text-gray-600 dark:text-[#8A8A8A]'}`}>
                  <Check size={13} className={pwdRules.minLength ? 'opacity-100 stroke-[3]' : 'opacity-40'} />
                  <span>At least 8 characters</span>
                </li>
                <li className={`flex items-center gap-2 ${pwdRules.hasLetter && pwdRules.hasDigit ? 'text-emerald-700 dark:text-[#25D366]' : 'text-gray-600 dark:text-[#8A8A8A]'}`}>
                  <Check size={13} className={pwdRules.hasLetter && pwdRules.hasDigit ? 'opacity-100 stroke-[3]' : 'opacity-40'} />
                  <span>Includes at least one letter and one number</span>
                </li>
              </ul>

              {/* Optional Recovery Email */}
              <div>
                <label
                  htmlFor="upgrade-email"
                  className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-1.5"
                >
                  Recovery Email{' '}
                  <span className="font-sans text-gray-600 dark:text-[#8A8A8A] font-normal normal-case">
                    {upgradeHasEmail ? '(optional, on file)' : '(optional, for resets)'}
                  </span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500 dark:text-[#8A8A8A]">
                    <Mail size={18} />
                  </div>
                  <input
                    id="upgrade-email"
                    type="email"
                    autoComplete="email"
                    value={upgradeEmail}
                    onChange={(e) => setUpgradeEmail(e.target.value)}
                    placeholder="kitchen@example.com"
                    className={`${getInputClass(false)} pl-11 pr-4 py-3`}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className={primaryButtonClass}>
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    <span>Setting password...</span>
                  </>
                ) : (
                  <span>Set Password &amp; Sign In</span>
                )}
              </button>
            </form>
          )}
        </div>
      )}
    </VendorAuthShell>
  );
};

export default VendorLogin;
