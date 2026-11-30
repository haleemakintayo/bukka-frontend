import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { getApiErrorCode, getApiErrorMessage } from '../../services/api';
import PinAuthorizeModal from './PinAuthorizeModal';

const WEAK_PINS = new Set([
  '0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999',
  '1234', '4321', '0123', '9876', '2580', '1212',
]);

const isStrongPassword = (pwd) =>
  pwd.length >= 8 && /[A-Za-z]/.test(pwd) && /\d/.test(pwd);

const VendorSecurityPanel = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Set / Change PIN form
  const [pinAuthPassword, setPinAuthPassword] = useState('');
  const [pinCurrentPin, setPinCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [savingPin, setSavingPin] = useState(false);
  const [pinFeedback, setPinFeedback] = useState(null);

  // Change Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState(null);

  // Recovery Email form
  const [emailInput, setEmailInput] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState(null);

  // Reusable PIN modal state
  const [pinModal, setPinModal] = useState({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm with PIN',
    onAuthorize: null,
  });

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await vendorService.getSecurityStatus();
      setStatus(data);
      setEmailInput(data?.email || '');
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load security settings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const closePinModal = () =>
    setPinModal((prev) => ({ ...prev, open: false, onAuthorize: null }));

  // ── 1. Set / Change Action PIN ───────────────────────────────────────────
  const isNewPinWeak = newPin.length === 4 && WEAK_PINS.has(newPin);
  const pinsMatch = newPin.length === 4 && newPin === confirmPin;

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setPinFeedback(null);

    if (isNewPinWeak) {
      setPinFeedback({ type: 'error', msg: 'Please choose a stronger 4-digit PIN (avoid 1234, 0000, etc.).' });
      return;
    }
    if (!pinsMatch) {
      setPinFeedback({ type: 'error', msg: 'New PIN and confirmation do not match.' });
      return;
    }

    setSavingPin(true);
    try {
      const payload = { new_pin: newPin };
      if (status?.has_password) {
        payload.current_password = pinAuthPassword;
      } else if (status?.has_pin) {
        payload.current_pin = pinCurrentPin;
      }

      const res = await vendorService.setPin(payload);
      setPinFeedback({
        type: 'success',
        msg: res?.message || 'Your 4-digit action PIN has been updated.',
      });
      setPinAuthPassword('');
      setPinCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      await loadStatus();
    } catch (err) {
      setPinFeedback({
        type: 'error',
        msg: getApiErrorMessage(err, 'Could not update your 4-digit PIN.'),
      });
    } finally {
      setSavingPin(false);
    }
  };

  // ── 2. Change Password ───────────────────────────────────────────────────
  const executePasswordChange = async (pin = null) => {
    setSavingPassword(true);
    setPasswordFeedback(null);
    try {
      const res = await vendorService.changePassword(
        { current_password: currentPassword, new_password: newPassword },
        pin
      );
      setPasswordFeedback({
        type: 'success',
        msg: res?.message || 'Password updated successfully.',
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      closePinModal();
      await loadStatus();
    } catch (err) {
      if (pin) {
        // Let PinAuthorizeModal display PIN errors inline
        throw err;
      }
      if (getApiErrorCode(err) === 'PIN_REQUIRED') {
        setPinModal({
          open: true,
          title: 'Authorize Password Change',
          description: 'Enter your 4-digit action PIN to confirm changing your sign-in password.',
          confirmLabel: 'Update Password',
          onAuthorize: (enteredPin) => executePasswordChange(enteredPin),
        });
        return;
      }
      setPasswordFeedback({
        type: 'error',
        msg: getApiErrorMessage(err, 'Could not update your password.'),
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPasswordFeedback(null);
    if (!isStrongPassword(newPassword)) {
      setPasswordFeedback({
        type: 'error',
        msg: 'New password must be at least 8 characters and include a letter and a number.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', msg: 'New passwords do not match.' });
      return;
    }

    if (status?.has_pin) {
      setPinModal({
        open: true,
        title: 'Authorize Password Change',
        description: 'Enter your 4-digit action PIN to confirm changing your sign-in password.',
        confirmLabel: 'Update Password',
        onAuthorize: (enteredPin) => executePasswordChange(enteredPin),
      });
    } else {
      executePasswordChange(null);
    }
  };

  // ── 3. Update Recovery Email ─────────────────────────────────────────────
  const executeEmailUpdate = async (pin = null) => {
    setSavingEmail(true);
    setEmailFeedback(null);
    try {
      const payload = { email: emailInput.trim().toLowerCase() };
      if (emailPassword) payload.current_password = emailPassword;

      const res = await vendorService.updateEmail(payload, pin);
      setEmailFeedback({
        type: 'success',
        msg: res?.message || 'Recovery email updated.',
      });
      setEmailPassword('');
      closePinModal();
      await loadStatus();
    } catch (err) {
      if (pin) {
        throw err;
      }
      if (getApiErrorCode(err) === 'PIN_REQUIRED') {
        setPinModal({
          open: true,
          title: 'Authorize Email Change',
          description: 'Enter your 4-digit action PIN to update your recovery email.',
          confirmLabel: 'Update Email',
          onAuthorize: (enteredPin) => executeEmailUpdate(enteredPin),
        });
        return;
      }
      setEmailFeedback({
        type: 'error',
        msg: getApiErrorMessage(err, 'Could not update recovery email.'),
      });
    } finally {
      setSavingEmail(false);
    }
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    setEmailFeedback(null);
    const trimmed = emailInput.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailFeedback({ type: 'error', msg: 'Please enter a valid email address.' });
      return;
    }
    if (!status?.has_password && status?.has_pin) {
      setPinModal({
        open: true,
        title: 'Authorize Email Change',
        description: 'Enter your 4-digit action PIN to update your recovery email.',
        confirmLabel: 'Update Email',
        onAuthorize: (enteredPin) => executeEmailUpdate(enteredPin),
      });
    } else {
      executeEmailUpdate(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#171B26] border border-white/10 rounded-2xl p-6 flex items-center gap-3">
        <Loader2 size={16} className="animate-spin text-gray-400" />
        <span className="text-xs text-gray-400">Loading security settings...</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="bg-[#171B26] border border-red-500/25 rounded-2xl p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs text-red-300">
          <AlertCircle size={16} className="text-red-400 shrink-0" />
          <span>{loadError}</span>
        </div>
        <button
          type="button"
          onClick={loadStatus}
          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-white cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const isPinLocked =
    status?.pin_locked_until && new Date(status.pin_locked_until) > new Date();

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <div className="bg-[#171B26] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-white/5">
          <div className="w-8 h-8 rounded-xl bg-[#FA6131]/15 border border-[#FA6131]/25 text-[#FA6131] flex items-center justify-center">
            <ShieldCheck size={16} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">Security &amp; Access</h3>
            <p className="text-[11px] text-gray-400">
              Your password signs you in; your 4-digit PIN authorizes payouts, alert phone changes, and paid order cancellations.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-[#0F1219] border border-white/10 rounded-2xl p-3.5 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Sign-In Password</p>
            <p className="text-sm font-bold text-white flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  status?.has_password ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {status?.has_password ? 'Active' : 'Not set'}
            </p>
            <p className="text-[11px] text-gray-400">
              {status?.password_set_at
                ? `Updated ${new Date(status.password_set_at).toLocaleDateString()}`
                : 'Used with your phone or email to log in.'}
            </p>
          </div>

          <div className="bg-[#0F1219] border border-white/10 rounded-2xl p-3.5 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">4-Digit Action PIN</p>
            <p className="text-sm font-bold text-white flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isPinLocked
                    ? 'bg-red-400'
                    : status?.has_pin
                    ? 'bg-emerald-400'
                    : 'bg-amber-400'
                }`}
              />
              {isPinLocked ? 'Temporarily locked' : status?.has_pin ? 'Active' : 'Not set'}
            </p>
            <p className="text-[11px] text-gray-400">
              {isPinLocked
                ? 'Too many failed attempts. Wait 15 minutes.'
                : 'Required for bank and sensitive kitchen changes.'}
            </p>
          </div>

          <div className="bg-[#0F1219] border border-white/10 rounded-2xl p-3.5 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Recovery Email</p>
            <p className="text-sm font-bold text-white truncate">
              {status?.email || 'Not set'}
            </p>
            <p className="text-[11px] text-gray-400">
              Receives password reset links &amp; security alerts.
            </p>
          </div>
        </div>
      </div>

      {/* Forms Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Set or Change 4-Digit Action PIN */}
        <form
          onSubmit={handlePinSubmit}
          className="bg-[#171B26] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-white/5">
            <KeyRound size={16} className="text-[#FA6131]" />
            <h4 className="text-sm font-extrabold text-white">
              {status?.has_pin ? 'Change 4-Digit Action PIN' : 'Set 4-Digit Action PIN'}
            </h4>
          </div>

          {pinFeedback && (
            <div
              role="alert"
              className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-start gap-2 border ${
                pinFeedback.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                  : 'bg-red-500/10 border-red-500/25 text-red-300'
              }`}
            >
              {pinFeedback.type === 'success' ? (
                <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
              ) : (
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
              )}
              <span>{pinFeedback.msg}</span>
            </div>
          )}

          {status?.has_password ? (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Current Account Password
              </label>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={pinAuthPassword}
                onChange={(e) => setPinAuthPassword(e.target.value)}
                placeholder="Verify with your password"
                className="w-full bg-[#0F1219] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131]"
              />
            </div>
          ) : status?.has_pin ? (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Current 4-Digit PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={pinCurrentPin}
                onChange={(e) => setPinCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-full bg-[#0F1219] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold tabular-nums tracking-[0.35em] text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131]"
              />
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                New 4-Digit PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-full bg-[#0F1219] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold tabular-nums tracking-[0.35em] text-center text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Confirm PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-full bg-[#0F1219] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold tabular-nums tracking-[0.35em] text-center text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131]"
              />
            </div>
          </div>

          {isNewPinWeak && (
            <p className="text-[11px] text-red-400">
              Avoid trivial PINs like 1234, 0000, or repeated digits.
            </p>
          )}

          <button
            type="submit"
            disabled={
              savingPin ||
              newPin.length !== 4 ||
              !pinsMatch ||
              isNewPinWeak ||
              (status?.has_password && !pinAuthPassword)
            }
            className="w-full py-2.5 rounded-xl bg-[#FA6131] hover:bg-[#e85525] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {savingPin ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            <span>{status?.has_pin ? 'Update Action PIN' : 'Save Action PIN'}</span>
          </button>
        </form>

        {/* 2. Change Sign-In Password */}
        <form
          onSubmit={handlePasswordSubmit}
          className="bg-[#171B26] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Lock size={16} className="text-[#2CD6EB]" />
              <h4 className="text-sm font-extrabold text-white">Change Sign-In Password</h4>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((p) => !p)}
              className="inline-flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-white cursor-pointer"
            >
              {showPasswords ? <EyeOff size={13} /> : <Eye size={13} />}
              <span>{showPasswords ? 'Hide' : 'Show'}</span>
            </button>
          </div>

          {passwordFeedback && (
            <div
              role="alert"
              className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-start gap-2 border ${
                passwordFeedback.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                  : 'bg-red-500/10 border-red-500/25 text-red-300'
              }`}
            >
              {passwordFeedback.type === 'success' ? (
                <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
              ) : (
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
              )}
              <span>{passwordFeedback.msg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
              Current Password
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full bg-[#0F1219] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#2CD6EB]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                New Password
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, letter + number"
                className="w-full bg-[#0F1219] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#2CD6EB]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Confirm New Password
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full bg-[#0F1219] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#2CD6EB]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={
              savingPassword ||
              !currentPassword ||
              !isStrongPassword(newPassword) ||
              newPassword !== confirmPassword
            }
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {savingPassword ? <Loader2 size={14} className="animate-spin" /> : <Lock size={14} />}
            <span>{status?.has_pin ? 'Update Password (PIN Required)' : 'Update Password'}</span>
          </button>
        </form>
      </div>

      {/* 3. Recovery Email */}
      <form
        onSubmit={handleEmailSubmit}
        className="bg-[#171B26] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-white/5">
          <Mail size={16} className="text-emerald-400" />
          <div>
            <h4 className="text-sm font-extrabold text-white">Recovery Email Address</h4>
            <p className="text-[11px] text-gray-400">
              Used for password reset links and notifications when bank details or passwords change.
            </p>
          </div>
        </div>

        {emailFeedback && (
          <div
            role="alert"
            className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-start gap-2 border ${
              emailFeedback.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                : 'bg-red-500/10 border-red-500/25 text-red-300'
            }`}
          >
            {emailFeedback.type === 'success' ? (
              <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
            )}
            <span>{emailFeedback.msg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
              Email Address
            </label>
            <input
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="kitchen@example.com"
              className="w-full bg-[#0F1219] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-emerald-400"
            />
          </div>
          {status?.has_password && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                Current Password
              </label>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                placeholder="Confirm with your password"
                className="w-full bg-[#0F1219] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingEmail || !emailInput.trim() || (status?.has_password && !emailPassword)}
            className="px-5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {savingEmail ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            <span>Save Recovery Email</span>
          </button>
        </div>
      </form>

      <PinAuthorizeModal
        isOpen={pinModal.open}
        onClose={closePinModal}
        title={pinModal.title}
        description={pinModal.description}
        confirmLabel={pinModal.confirmLabel}
        onAuthorize={pinModal.onAuthorize}
      />
    </div>
  );
};

export default VendorSecurityPanel;
