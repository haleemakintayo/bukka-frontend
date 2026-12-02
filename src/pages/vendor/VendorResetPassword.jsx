import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { getApiErrorMessage } from '../../services/api';
import VendorAuthShell from '../../components/vendor/VendorAuthShell';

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
    <VendorAuthShell
      backTo="/vendor/login"
      backLabel="Back to Vendor Sign In"
      title="Create New Password"
      subtitle="Choose a strong password for your Bukka AI vendor dashboard."
    >
      {!token ? (
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-[#261414] border-2 border-black dark:border-red-500/40 flex items-center justify-center mx-auto text-red-700 dark:text-red-400 shadow-[2px_2px_0px_0px_#000]">
            <AlertCircle size={24} className="stroke-[2.5]" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-black text-gray-950 dark:text-[#FAFAFA]">
              Reset link missing
            </h2>
            <p className="text-sm text-gray-700 dark:text-[#B5B5B5] leading-relaxed">
              Open the full reset link from your email, or request a new one below.
            </p>
          </div>
          <Link
            to="/vendor/forgot-password"
            className="w-full font-display font-extrabold text-sm uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white py-3.5 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] flex justify-center items-center transition-all"
          >
            Request New Reset Link
          </Link>
        </div>
      ) : success ? (
        <div className="space-y-5 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#25D366] border-2 border-black flex items-center justify-center mx-auto text-black shadow-[2px_2px_0px_0px_#000]">
            <CheckCircle2 size={24} className="stroke-[2.5]" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-black text-gray-950 dark:text-[#FAFAFA]">
              Password updated
            </h2>
            <p className="text-sm text-gray-700 dark:text-[#B5B5B5] leading-relaxed">
              Your new password is active. Sign in now to manage your kitchen orders and payouts.
            </p>
          </div>
          <Link
            to="/vendor/login"
            className="w-full font-display font-extrabold text-sm uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white py-3.5 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] flex justify-center items-center transition-all"
          >
            Sign In Now
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 bg-red-50 dark:bg-[#261414] border-2 border-red-600/40 dark:border-red-500/40 text-red-800 dark:text-red-200 px-4 py-3 rounded-xl text-sm font-medium leading-snug"
            >
              <AlertCircle size={17} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <div className="space-y-1">
                <p>{error}</p>
                <Link
                  to="/vendor/forgot-password"
                  className="inline-block text-xs font-bold text-red-900 dark:text-white underline underline-offset-4"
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
                className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5]"
              >
                New Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-[#B5B5B5] hover:text-black dark:hover:text-white transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>{showPassword ? 'Hide' : 'Show'}</span>
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500 dark:text-[#8A8A8A]">
                <Lock size={18} />
              </div>
              <input
                id="reset-new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full bg-[#FAF7EE] dark:bg-[#111111] border-2 border-black/80 dark:border-[#333333] rounded-xl pl-11 pr-4 py-3.5 text-base text-gray-950 dark:text-[#FAFAFA] caret-[#FA6131] placeholder:text-gray-500 dark:placeholder:text-[#737373] focus:outline-none focus:border-[#FA6131] focus:ring-3 focus:ring-[#FA6131]/20 transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reset-confirm-password"
              className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-2"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500 dark:text-[#8A8A8A]">
                <Lock size={18} />
              </div>
              <input
                id="reset-confirm-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                className="w-full bg-[#FAF7EE] dark:bg-[#111111] border-2 border-black/80 dark:border-[#333333] rounded-xl pl-11 pr-4 py-3.5 text-base text-gray-950 dark:text-[#FAFAFA] caret-[#FA6131] placeholder:text-gray-500 dark:placeholder:text-[#737373] focus:outline-none focus:border-[#FA6131] focus:ring-3 focus:ring-[#FA6131]/20 transition-colors"
                required
              />
            </div>
          </div>

          {/* Password Strength Checklist */}
          <ul className="space-y-1 text-xs font-medium">
            <li className={`flex items-center gap-2 ${rules.minLength ? 'text-emerald-700 dark:text-[#25D366]' : 'text-gray-600 dark:text-[#8A8A8A]'}`}>
              <Check size={13} className={rules.minLength ? 'opacity-100 stroke-[3]' : 'opacity-40'} />
              <span>At least 8 characters</span>
            </li>
            <li className={`flex items-center gap-2 ${rules.hasLetter && rules.hasDigit ? 'text-emerald-700 dark:text-[#25D366]' : 'text-gray-600 dark:text-[#8A8A8A]'}`}>
              <Check size={13} className={rules.hasLetter && rules.hasDigit ? 'opacity-100 stroke-[3]' : 'opacity-40'} />
              <span>Includes at least one letter and one number</span>
            </li>
            {confirmPassword.length > 0 && (
              <li className={`flex items-center gap-2 ${passwordsMatch ? 'text-emerald-700 dark:text-[#25D366]' : 'text-red-700 dark:text-red-400'}`}>
                <Check size={13} className={passwordsMatch ? 'opacity-100 stroke-[3]' : 'opacity-40'} />
                <span>{passwordsMatch ? 'Passwords match' : 'Passwords do not match'}</span>
              </li>
            )}
          </ul>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full font-display font-extrabold text-base uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white py-3.5 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#000] dark:hover:shadow-[2px_2px_0px_0px_#FFE600] active:translate-x-1 active:translate-y-1 active:shadow-none flex justify-center items-center gap-2 transition-all disabled:opacity-45 disabled:shadow-none dark:disabled:shadow-none disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 cursor-pointer"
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
    </VendorAuthShell>
  );
};

export default VendorResetPassword;
