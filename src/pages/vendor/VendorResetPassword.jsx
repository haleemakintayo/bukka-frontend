import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { getApiErrorMessage } from '../../services/api';

const checkPasswordRules = (pwd) => ({
  minLength: pwd.length >= 8,
  hasLetter: /[A-Za-z]/.test(pwd),
  hasDigit: /\d/.test(pwd),
});

const VendorResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') || '').trim();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const rules = checkPasswordRules(newPassword);
  const isStrong = rules.minLength && rules.hasLetter && rules.hasDigit;
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const canSubmit = !loading && Boolean(token) && isStrong && passwordsMatch;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError(null);
    try {
      await vendorService.resetPassword(token, newPassword);
      setSuccess(true);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'This reset link is invalid or has expired. Please request a fresh reset link.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f1118] text-white selection:bg-[#FA6131]/30 selection:text-white">
      <header className="w-full max-w-md mx-auto px-5 pt-6">
        <Link
          to="/vendor/login"
          className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6131] rounded-md py-1"
        >
          <ArrowLeft size={15} />
          <span>Back to Vendor Sign In</span>
        </Link>
      </header>

      <main className="flex-1 flex flex-col justify-center px-5 py-8 w-full max-w-md mx-auto">
        <div className="mb-8 text-center">
          <img
            src="/bukkaai-logo-light.png"
            alt="Bukka AI"
            className="h-11 w-auto mx-auto mb-5"
          />
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Create New Password
          </h1>
          <p className="text-sm text-gray-400 mt-2 leading-relaxed">
            Choose a strong password for your Bukka AI vendor dashboard.
          </p>
        </div>

        <div className="bg-[#171B26] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
          {!token ? (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/25 flex items-center justify-center mx-auto text-red-400">
                <AlertCircle size={24} />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-white">Reset link missing</h2>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Open the full reset link from your email, or request a new one below.
                </p>
              </div>
              <Link
                to="/vendor/forgot-password"
                className="w-full bg-[#FA6131] hover:bg-[#e85525] text-white py-3.5 rounded-xl font-semibold text-sm flex justify-center items-center transition-colors"
              >
                Request New Reset Link
              </Link>
            </div>
          ) : success ? (
            <div className="space-y-5 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 size={24} />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-white">Password updated</h2>
                <p className="text-sm text-gray-300 leading-relaxed">
                  Your new password is active. Sign in now to manage your kitchen orders and payouts.
                </p>
              </div>
              <Link
                to="/vendor/login"
                className="w-full bg-[#FA6131] hover:bg-[#e85525] text-white py-3.5 rounded-xl font-semibold text-sm flex justify-center items-center transition-colors"
              >
                Sign In Now
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/25 text-red-300 px-4 py-3 rounded-xl text-sm leading-snug"
                >
                  <AlertCircle size={17} className="shrink-0 mt-0.5 text-red-400" />
                  <div className="space-y-1">
                    <p>{error}</p>
                    <Link
                      to="/vendor/forgot-password"
                      className="inline-block text-xs font-semibold text-white underline underline-offset-4"
                    >
                      Request a new reset link
                    </Link>
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="reset-new-password"
                    className="text-xs font-semibold uppercase tracking-wider text-gray-300"
                  >
                    New Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-pressed={showPassword}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Lock size={18} />
                  </div>
                  <input
                    id="reset-new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full bg-[#0f1118] border border-white/15 rounded-xl pl-11 pr-4 py-3.5 text-base text-white caret-[#FA6131] placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Lock size={18} />
                  </div>
                  <input
                    id="reset-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full bg-[#0f1118] border border-white/15 rounded-xl pl-11 pr-4 py-3.5 text-base text-white caret-[#FA6131] placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                    required
                  />
                </div>
              </div>

              {/* Password Strength Checklist */}
              <ul className="space-y-1 text-xs">
                <li className={`flex items-center gap-2 ${rules.minLength ? 'text-emerald-400' : 'text-gray-400'}`}>
                  <Check size={13} className={rules.minLength ? 'opacity-100' : 'opacity-35'} />
                  <span>At least 8 characters</span>
                </li>
                <li className={`flex items-center gap-2 ${rules.hasLetter && rules.hasDigit ? 'text-emerald-400' : 'text-gray-400'}`}>
                  <Check size={13} className={rules.hasLetter && rules.hasDigit ? 'opacity-100' : 'opacity-35'} />
                  <span>Includes at least one letter and one number</span>
                </li>
                {confirmPassword.length > 0 && (
                  <li className={`flex items-center gap-2 ${passwordsMatch ? 'text-emerald-400' : 'text-red-400'}`}>
                    <Check size={13} className={passwordsMatch ? 'opacity-100' : 'opacity-35'} />
                    <span>{passwordsMatch ? 'Passwords match' : 'Passwords do not match'}</span>
                  </li>
                )}
              </ul>

              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full bg-[#FA6131] hover:bg-[#e85525] active:bg-[#d94b1e] text-white py-3.5 rounded-xl font-semibold text-base flex justify-center items-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-[#FA6131] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6131] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171B26] cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    <span>Updating password...</span>
                  </>
                ) : (
                  <span>Update Password</span>
                )}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default VendorResetPassword;
