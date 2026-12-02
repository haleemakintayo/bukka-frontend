import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
} from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { getApiErrorMessage } from '../../services/api';
import VendorAuthShell from '../../components/vendor/VendorAuthShell';

const VendorForgotPassword = () => {
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const canSubmit = !loading && identifier.trim().length >= 3;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError(null);
    try {
      await vendorService.forgotPassword(identifier.trim());
      setSubmitted(true);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Could not process your request right now. Please try again in a moment.'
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
      title="Reset Your Password"
      subtitle="Enter your email or WhatsApp phone number and we'll email you a 30-minute reset link."
    >
      {submitted ? (
        <div className="space-y-5 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#25D366] border-2 border-black flex items-center justify-center mx-auto text-black shadow-[2px_2px_0px_0px_#000]">
            <CheckCircle2 size={24} className="stroke-[2.5]" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-lg font-black text-gray-950 dark:text-[#FAFAFA]">
              Check your inbox
            </h2>
            <p className="text-sm text-gray-700 dark:text-[#B5B5B5] leading-relaxed">
              If an account with a recovery email matches{' '}
              <span className="font-bold text-gray-950 dark:text-white">{identifier.trim()}</span>, we&apos;ve
              sent a password reset link from{' '}
              <span className="font-bold text-gray-950 dark:text-white">hello@bukkaai.com</span>. The link
              expires in 30 minutes.
            </p>
          </div>
          <div className="pt-2 space-y-3">
            <Link
              to="/vendor/login"
              className="w-full font-display font-extrabold text-sm uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white py-3.5 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] flex justify-center items-center transition-all"
            >
              Return to Sign In
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setError(null);
              }}
              className="text-xs font-semibold text-gray-600 dark:text-[#8A8A8A] hover:text-black dark:hover:text-white transition-colors cursor-pointer"
            >
              Try a different email or phone number
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 bg-red-50 dark:bg-[#261414] border-2 border-red-600/40 dark:border-red-500/40 text-red-800 dark:text-red-200 px-4 py-3 rounded-xl text-sm font-medium leading-snug"
            >
              <AlertCircle size={17} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="forgot-identifier"
              className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-2"
            >
              Email or WhatsApp Phone
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500 dark:text-[#8A8A8A]">
                <Mail size={18} />
              </div>
              <input
                id="forgot-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="kitchen@example.com or 0803 123 4567"
                className="w-full bg-[#FAF7EE] dark:bg-[#111111] border-2 border-black/80 dark:border-[#333333] rounded-xl pl-11 pr-4 py-3.5 text-base text-gray-950 dark:text-[#FAFAFA] caret-[#FA6131] placeholder:text-gray-500 dark:placeholder:text-[#737373] focus:outline-none focus:border-[#FA6131] focus:ring-3 focus:ring-[#FA6131]/20 transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full font-display font-extrabold text-base uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white py-3.5 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#000] dark:hover:shadow-[2px_2px_0px_0px_#FFE600] active:translate-x-1 active:translate-y-1 active:shadow-none flex justify-center items-center gap-2 transition-all disabled:opacity-45 disabled:shadow-none dark:disabled:shadow-none disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                <span>Sending reset link...</span>
              </>
            ) : (
              <span>Send Reset Link</span>
            )}
          </button>

          <p className="text-xs text-gray-600 dark:text-[#8A8A8A] leading-relaxed pt-3 border-t-2 border-black/10 dark:border-[#262626]">
            No email on your vendor account yet? Email{' '}
            <a
              href="mailto:hello@bukkaai.com?subject=Vendor%20Password%20Reset"
              className="font-semibold text-gray-950 dark:text-white underline underline-offset-4"
            >
              hello@bukkaai.com
            </a>{' '}
            from your registered business contact and we&apos;ll help you regain access.
          </p>
        </form>
      )}
    </VendorAuthShell>
  );
};

export default VendorForgotPassword;
