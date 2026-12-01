import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronDown,
  Loader2,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { getApiErrorMessage } from '../../services/api';

let cachedBanksList = null;

const BankAccountSelector = ({
  bankCode = '',
  accountNumber = '',
  accountName = '',
  verified = false,
  onChange,
  disabled = false,
}) => {
  const [banks, setBanks] = useState(() => cachedBanksList || []);
  const [loadingBanks, setLoadingBanks] = useState(!cachedBanksList);
  const [bankQuery, setBankQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState(null);

  const dropdownRef = useRef(null);
  const lastResolvedKeyRef = useRef('');

  useEffect(() => {
    if (cachedBanksList) return;
    let active = true;
    setLoadingBanks(true);
    vendorService
      .getBanks('NG')
      .then((res) => {
        const list = Array.isArray(res?.banks) ? res.banks : [];
        if (list.length > 0) {
          cachedBanksList = list;
          if (active) setBanks(list);
        }
      })
      .catch(() => {
        // non-fatal; list remains empty until retry
      })
      .finally(() => {
        if (active) setLoadingBanks(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const selectedBank = useMemo(
    () => banks.find((b) => String(b.code) === String(bankCode)) || null,
    [banks, bankCode]
  );

  const filteredBanks = useMemo(() => {
    const q = bankQuery.trim().toLowerCase();
    if (!q) return banks;
    return banks.filter(
      (b) =>
        b.name.toLowerCase().includes(q) || String(b.code).toLowerCase().includes(q)
    );
  }, [banks, bankQuery]);

  const runResolve = useCallback(
    async (num, code, bankNameLabel) => {
      if (num.length !== 10 || !code) return;
      const key = `${code}:${num}`;
      lastResolvedKeyRef.current = key;
      setResolving(true);
      setResolveError(null);
      try {
        const res = await vendorService.resolveBank(num, code);
        if (lastResolvedKeyRef.current !== key) return;
        const resolvedName = (res?.account_name || '').trim();
        if (res?.resolved !== false && resolvedName) {
          onChange?.({
            bankCode: code,
            bankName: bankNameLabel,
            accountNumber: num,
            accountName: resolvedName,
            verified: true,
          });
        } else {
          setResolveError('Could not verify this account. Check the bank and 10-digit account number.');
          onChange?.({
            bankCode: code,
            bankName: bankNameLabel,
            accountNumber: num,
            accountName: '',
            verified: false,
          });
        }
      } catch (err) {
        if (lastResolvedKeyRef.current !== key) return;
        setResolveError(
          getApiErrorMessage(
            err,
            'Could not verify this account number. Double-check the bank and try again.'
          )
        );
        onChange?.({
          bankCode: code,
          bankName: bankNameLabel,
          accountNumber: num,
          accountName: '',
          verified: false,
        });
      } finally {
        if (lastResolvedKeyRef.current === key) {
          setResolving(false);
        }
      }
    },
    [onChange]
  );

  const handleSelectBank = (bank) => {
    setDropdownOpen(false);
    setBankQuery('');
    setResolveError(null);
    onChange?.({
      bankCode: bank.code,
      bankName: bank.name,
      accountNumber,
      accountName: '',
      verified: false,
    });
    if (accountNumber.length === 10) {
      runResolve(accountNumber, bank.code, bank.name);
    }
  };

  const handleAccountNumberChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    setResolveError(null);
    onChange?.({
      bankCode,
      bankName: selectedBank?.name || '',
      accountNumber: digits,
      accountName: '',
      verified: false,
    });
    if (digits.length === 10 && bankCode) {
      runResolve(digits, bankCode, selectedBank?.name || '');
    }
  };

  return (
    <div className="space-y-4">
      {/* Searchable Bank Selector */}
      <div className="space-y-1.5" ref={dropdownRef}>
        <label className="text-xs font-semibold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
          <Building2 size={13} className="text-emerald-400" />
          Select Bank <span className="text-[#FA6131]">*</span>
        </label>

        <div className="relative">
          <button
            type="button"
            disabled={disabled || loadingBanks}
            onClick={() => setDropdownOpen((o) => !o)}
            className="w-full bg-[#0f1118] border border-white/15 hover:border-white/25 rounded-xl px-3.5 py-3 text-left text-sm font-semibold text-white flex items-center justify-between gap-2 focus:outline-none focus:border-[#FA6131] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <span className={selectedBank ? 'text-white truncate' : 'text-gray-500'}>
              {loadingBanks
                ? 'Loading Nigerian banks...'
                : selectedBank
                ? selectedBank.name
                : 'Search & select your bank (e.g. OPay, GTBank, Kuda)...'}
            </span>
            {loadingBanks ? (
              <Loader2 size={15} className="animate-spin text-gray-400 shrink-0" />
            ) : (
              <ChevronDown
                size={16}
                className={`text-gray-400 shrink-0 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
              />
            )}
          </button>

          {dropdownOpen && !loadingBanks && (
            <div className="absolute left-0 right-0 mt-1.5 z-40 bg-[#171B26] border border-white/15 rounded-xl shadow-[0_16px_40px_rgba(0,0,0,0.6)] overflow-hidden">
              <div className="p-2 border-b border-white/10 flex items-center gap-2 bg-[#0f1118]">
                <Search size={14} className="text-gray-400 shrink-0 ml-1" />
                <input
                  type="text"
                  autoFocus
                  value={bankQuery}
                  onChange={(e) => setBankQuery(e.target.value)}
                  placeholder="Type bank name (OPay, GTBank, PalmPay, Access...)"
                  className="w-full bg-transparent text-xs text-white placeholder:text-gray-500 focus:outline-none py-1"
                />
                {bankQuery && (
                  <button
                    type="button"
                    onClick={() => setBankQuery('')}
                    className="text-gray-500 hover:text-white p-0.5 cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="max-h-56 overflow-y-auto divide-y divide-white/5">
                {filteredBanks.length === 0 ? (
                  <p className="px-3.5 py-4 text-xs text-gray-500 text-center">
                    No banks match &ldquo;{bankQuery}&rdquo;
                  </p>
                ) : (
                  filteredBanks.map((bank) => {
                    const isSelected = String(bank.code) === String(bankCode);
                    return (
                      <button
                        key={`${bank.code}-${bank.name}`}
                        type="button"
                        onClick={() => handleSelectBank(bank)}
                        className={`w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#FA6131]/15 text-white'
                            : 'text-gray-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="truncate">{bank.name}</span>
                        {isSelected && <CheckCircle2 size={14} className="text-[#FA6131] shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 10-Digit NUBAN Account Number */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
            10-Digit Account Number (NUBAN) <span className="text-[#FA6131]">*</span>
          </label>
          <span className="text-[11px] font-mono text-gray-500">
            {accountNumber.length}/10
          </span>
        </div>
        <input
          type="text"
          inputMode="numeric"
          maxLength={10}
          disabled={disabled}
          value={accountNumber}
          onChange={handleAccountNumberChange}
          placeholder="0123456789"
          className="w-full bg-[#0f1118] border border-white/15 rounded-xl px-4 py-3 text-base font-bold tabular-nums tracking-wider text-white placeholder:text-gray-600 focus:outline-none focus:border-[#FA6131] transition-colors disabled:opacity-50"
        />
      </div>

      {/* Live Verification Status Card */}
      {resolving && (
        <div className="flex items-center gap-2.5 bg-[#0f1118] border border-white/10 rounded-xl px-4 py-3 text-xs text-gray-300">
          <Loader2 size={15} className="animate-spin text-[#2CD6EB] shrink-0" />
          <span>Verifying account holder name with Bachs...</span>
        </div>
      )}

      {!resolving && verified && accountName && (
        <div className="flex items-center justify-between gap-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
              <CheckCircle2 size={12} />
              Verified Account Holder
            </p>
            <p className="text-sm font-bold text-white truncate mt-0.5">{accountName}</p>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 shrink-0">
            Live Match
          </span>
        </div>
      )}

      {!resolving && resolveError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 bg-red-500/10 border border-red-500/25 text-red-300 rounded-xl px-4 py-3 text-xs"
        >
          <div className="flex items-start gap-2">
            <AlertCircle size={15} className="text-red-400 shrink-0 mt-0.5" />
            <span>{resolveError}</span>
          </div>
          {accountNumber.length === 10 && bankCode && (
            <button
              type="button"
              onClick={() => runResolve(accountNumber, bankCode, selectedBank?.name || '')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold shrink-0 cursor-pointer"
            >
              <RefreshCw size={12} />
              Retry
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default BankAccountSelector;
