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

const PIN_LENGTH = 4;

const checkPasswordRules = (pwd) => ({
  minLength: pwd.length >= 8,
  hasLetter: /[A-Za-z]/.test(pwd),
  hasDigit: /\d/.test(pwd),
});

const looksLikePhone = (value) => {
  const trimmed = value.trim();
  return trimmed.length > 0 && !trimmed.includes('@') && /\d{7,}/.test(trimmed.replace(/\D/g, ''));
};

const VendorLogin = () => {
  const [mode, setMode] = useState('sign-in'); // 'sign-in' | 'upgrade'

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
  const [infoNotice, setInfoNotice] = useState(null);

  const pinRefs = useRef([]);
  const { login, upgradePassword, vendorToken } = useVendorAuth();
  const navigate = useNavigate();

  if (vendorToken) {
    return <Navigate to="/vendor/dashboard" replace />;
  }

  const pinValue = pinDigits.join('');
  const pwdRules = checkPasswordRules(newPassword);
  const isNewPasswordStrong = pwdRules.minLength && pwdRules.hasLetter && pwdRules.hasDigit;
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const canSignIn = !loading && identifier.trim().length >= 3 && password.length > 0;
  const canUpgrade =
    !loading &&
    upgradePhone.replace(/\D/g, '').length >= 10 &&
    pinValue.length === PIN_LENGTH &&
    isNewPasswordStrong &&
    passwordsMatch;

  // ── PIN Box Helpers ──────────────────────────────────────────────────────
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

  // ── Mode Switching ───────────────────────────────────────────────────────
  const switchToUpgradeMode = ({ vendorName = '', hasEmail = false, prefillPhone = '', notice = null } = {}) => {
    setError(null);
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
    setMode('upgrade');
  };

  const switchToSignInMode = () => {
    setError(null);
    setInfoNotice(null);
    setMode('sign-in');
  };

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    if (!canSignIn) return;

    setLoading(true);
    setError(null);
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

  const handleUpgradeSubmit = async (e) => {
    e.preventDefault();
    if (!canUpgrade) return;

    setLoading(true);
    setError(null);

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
            {mode === 'sign-in' ? 'Vendor Sign In' : 'Set Your Account Password'}
          </h1>
          <p className="text-sm text-gray-400 mt-2 leading-relaxed">
            {mode === 'sign-in'
              ? 'Manage incoming orders, menu stock, and daily payouts.'
              : 'Verify your existing 4-digit PIN once to switch to password sign-in.'}
          </p>
        </div>

        {mode === 'sign-in' ? (
          <form
            onSubmit={handleSignInSubmit}
            noValidate
            className="bg-[#171B26] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-[0_16px_40px_rgba(0,0,0,0.4)] space-y-5"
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

            {/* WhatsApp Phone or Email */}
            <div>
              <label
                htmlFor="vendor-identifier"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2"
              >
                WhatsApp Phone or Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User size={18} />
                </div>
                <input
                  id="vendor-identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="0803 123 4567 or kitchen@example.com"
                  className="w-full bg-[#0f1118] border border-white/15 rounded-xl pl-11 pr-4 py-3.5 text-base text-white caret-[#FA6131] placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="vendor-password"
                  className="text-xs font-semibold uppercase tracking-wider text-gray-300"
                >
                  Password
                </label>
                <Link
                  to="/vendor/forgot-password"
                  className="text-xs font-medium text-[#FA6131] hover:underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6131] rounded"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock size={18} />
                </div>
                <input
                  id="vendor-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-[#0f1118] border border-white/15 rounded-xl pl-11 pr-12 py-3.5 text-base text-white caret-[#FA6131] placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Primary Submit */}
            <button
              type="submit"
              disabled={!canSignIn}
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

            {/* Legacy PIN-Only Upgrade Entry */}
            <div className="pt-3 border-t border-white/10 text-center">
              <button
                type="button"
                onClick={() => switchToUpgradeMode()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-300 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6131] rounded px-1 py-1 cursor-pointer"
              >
                <KeyRound size={14} className="text-[#FA6131]" />
                <span>Have a 4-digit PIN but no password yet?</span>
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleUpgradeSubmit}
            noValidate
            className="bg-[#171B26] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-[0_16px_40px_rgba(0,0,0,0.4)] space-y-5"
          >
            {/* Context Banner */}
            <div className="flex items-start gap-2.5 bg-[#FA6131]/10 border border-[#FA6131]/25 text-gray-200 px-4 py-3 rounded-xl text-xs leading-relaxed">
              <ShieldCheck size={17} className="shrink-0 mt-0.5 text-[#FA6131]" />
              <div>
                {upgradeVendorName && (
                  <p className="font-semibold text-white mb-0.5">{upgradeVendorName}</p>
                )}
                <p>
                  {infoNotice ||
                    'Your 4-digit PIN will remain active for approving payouts and sensitive actions after you create your password.'}
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/25 text-red-300 px-4 py-3 rounded-xl text-sm leading-snug"
              >
                <AlertCircle size={17} className="shrink-0 mt-0.5 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            {/* Registered WhatsApp Phone */}
            <div>
              <label
                htmlFor="upgrade-phone"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2"
              >
                WhatsApp Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Phone size={18} />
                </div>
                <input
                  id="upgrade-phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={upgradePhone}
                  onChange={(e) => setUpgradePhone(e.target.value)}
                  placeholder="0803 123 4567"
                  className="w-full bg-[#0f1118] border border-white/15 rounded-xl pl-11 pr-4 py-3 text-base tabular-nums text-white caret-[#FA6131] placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                  required
                />
              </div>
            </div>

            {/* Current 4-Digit PIN */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span
                  id="upgrade-pin-label"
                  className="text-xs font-semibold uppercase tracking-wider text-gray-300"
                >
                  Current 4-Digit PIN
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
                    className="w-full h-13 bg-[#0f1118] border border-white/15 rounded-xl text-center text-xl font-bold tabular-nums text-white caret-[#FA6131] placeholder:text-gray-600 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                    placeholder="•"
                  />
                ))}
              </div>
            </div>

            {/* Recovery Email */}
            <div>
              <label
                htmlFor="upgrade-email"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2"
              >
                Recovery Email{' '}
                <span className="text-gray-500 font-normal normal-case">
                  {upgradeHasEmail ? '(optional — already on file)' : '(recommended for password resets)'}
                </span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail size={18} />
                </div>
                <input
                  id="upgrade-email"
                  type="email"
                  autoComplete="email"
                  value={upgradeEmail}
                  onChange={(e) => setUpgradeEmail(e.target.value)}
                  placeholder="kitchen@example.com"
                  className="w-full bg-[#0f1118] border border-white/15 rounded-xl pl-11 pr-4 py-3 text-base text-white caret-[#FA6131] placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                />
              </div>
            </div>

            {/* New Password */}
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="upgrade-new-password"
                    className="text-xs font-semibold uppercase tracking-wider text-gray-300"
                  >
                    New Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-pressed={showNewPassword}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{showNewPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Lock size={18} />
                  </div>
                  <input
                    id="upgrade-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full bg-[#0f1118] border border-white/15 rounded-xl pl-11 pr-4 py-3 text-base text-white caret-[#FA6131] placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="upgrade-confirm-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Lock size={18} />
                  </div>
                  <input
                    id="upgrade-confirm-password"
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full bg-[#0f1118] border border-white/15 rounded-xl pl-11 pr-4 py-3 text-base text-white caret-[#FA6131] placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                    required
                  />
                </div>
              </div>

              {/* Compact Password Strength Checklist */}
              <ul className="space-y-1 pt-1 text-xs">
                <li className={`flex items-center gap-2 ${pwdRules.minLength ? 'text-emerald-400' : 'text-gray-400'}`}>
                  <Check size={13} className={pwdRules.minLength ? 'opacity-100' : 'opacity-35'} />
                  <span>At least 8 characters</span>
                </li>
                <li className={`flex items-center gap-2 ${pwdRules.hasLetter && pwdRules.hasDigit ? 'text-emerald-400' : 'text-gray-400'}`}>
                  <Check size={13} className={pwdRules.hasLetter && pwdRules.hasDigit ? 'opacity-100' : 'opacity-35'} />
                  <span>Includes at least one letter and one number</span>
                </li>
                {confirmPassword.length > 0 && (
                  <li className={`flex items-center gap-2 ${passwordsMatch ? 'text-emerald-400' : 'text-red-400'}`}>
                    <Check size={13} className={passwordsMatch ? 'opacity-100' : 'opacity-35'} />
                    <span>{passwordsMatch ? 'Passwords match' : 'Passwords do not match'}</span>
                  </li>
                )}
              </ul>
            </div>

            <button
              type="submit"
              disabled={!canUpgrade}
              className="w-full bg-[#FA6131] hover:bg-[#e85525] active:bg-[#d94b1e] text-white py-3.5 rounded-xl font-semibold text-base flex justify-center items-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-[#FA6131] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6131] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171B26] cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  <span>Setting password...</span>
                </>
              ) : (
                <span>Set Password &amp; Sign In</span>
              )}
            </button>

            <div className="pt-2 border-t border-white/10 text-center">
              <button
                type="button"
                onClick={switchToSignInMode}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-300 hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Back to Password Sign In</span>
              </button>
            </div>
          </form>
        )}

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
