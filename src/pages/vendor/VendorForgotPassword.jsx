import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
} from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { getApiErrorMessage } from '../../services/api';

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
            Reset Your Password
          </h1>
          <p className="text-sm text-gray-400 mt-2 leading-relaxed">
            Enter your email or WhatsApp phone number and we&apos;ll email you a 30-minute reset link.
          </p>
        </div>

        <div className="bg-[#171B26] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
          {submitted ? (
            <div className="space-y-5 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 size={24} />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-bold text-white">Check your inbox</h2>
                <p className="text-sm text-gray-300 leading-relaxed">
                  If an account with a recovery email matches{' '}
                  <span className="font-semibold text-white">{identifier.trim()}</span>, we&apos;ve
                  sent a password reset link from{' '}
                  <span className="font-semibold text-white">hello@bukkaai.com</span>. The link
                  expires in 30 minutes.
                </p>
              </div>
              <div className="pt-2 space-y-3">
                <Link
                  to="/vendor/login"
                  className="w-full bg-[#FA6131] hover:bg-[#e85525] text-white py-3.5 rounded-xl font-semibold text-sm flex justify-center items-center transition-colors"
                >
                  Return to Sign In
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setError(null);
                  }}
                  className="text-xs font-medium text-gray-400 hover:text-white transition-colors cursor-pointer"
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
                  className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/25 text-red-300 px-4 py-3 rounded-xl text-sm leading-snug"
                >
                  <AlertCircle size={17} className="shrink-0 mt-0.5 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="forgot-identifier"
                  className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2"
                >
                  Email or WhatsApp Phone
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Mail size={18} />
                  </div>
                  <input
                    id="forgot-identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="kitchen@example.com or 0803 123 4567"
                    className="w-full bg-[#0f1118] border border-white/15 rounded-xl pl-11 pr-4 py-3.5 text-base text-white caret-[#FA6131] placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131] focus:ring-2 focus:ring-[#FA6131]/30 transition-colors"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full bg-[#FA6131] hover:bg-[#e85525] active:bg-[#d94b1e] text-white py-3.5 rounded-xl font-semibold text-base flex justify-center items-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-[#FA6131] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6131] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171B26] cursor-pointer"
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

              <p className="text-xs text-gray-400 leading-relaxed pt-2 border-t border-white/10">
                No email on your vendor account yet? Email{' '}
                <a
                  href="mailto:hello@bukkaai.com?subject=Vendor%20Password%20Reset"
                  className="text-gray-200 hover:text-white underline underline-offset-4"
                >
                  hello@bukkaai.com
                </a>{' '}
                from your registered business contact and we&apos;ll help you regain access.
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default VendorForgotPassword;
