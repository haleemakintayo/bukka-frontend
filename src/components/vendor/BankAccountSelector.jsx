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
        <label className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] flex items-center gap-1.5">
          <Building2 size={14} className="text-[#128C7E] dark:text-[#25D366]" />
          <span>Select Bank</span> <span className="text-[#FA6131]">*</span>
        </label>

        <div className="relative">
          <button
            type="button"
            disabled={disabled || loadingBanks}
            onClick={() => setDropdownOpen((o) => !o)}
            className="w-full bg-[#FAF7EE] dark:bg-[#111111] border-2 border-black/80 dark:border-[#333333] hover:border-black dark:hover:border-[#525252] rounded-xl px-4 py-3 text-left text-base font-semibold text-gray-950 dark:text-[#FAFAFA] flex items-center justify-between gap-2 focus:outline-none focus:border-[#FA6131] focus:ring-3 focus:ring-[#FA6131]/20 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <span className={selectedBank ? 'text-gray-950 dark:text-[#FAFAFA] truncate' : 'text-gray-500 dark:text-[#737373]'}>
              {loadingBanks
                ? 'Loading Nigerian banks...'
                : selectedBank
                ? selectedBank.name
                : 'Search & select your bank (OPay, GTBank, Kuda)...'}
            </span>
            {loadingBanks ? (
              <Loader2 size={16} className="animate-spin text-gray-500 dark:text-[#8A8A8A] shrink-0" />
            ) : (
              <ChevronDown
                size={17}
                className={`text-gray-600 dark:text-[#8A8A8A] shrink-0 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
              />
            )}
          </button>

          {dropdownOpen && !loadingBanks && (
            <div className="absolute left-0 right-0 mt-1.5 z-40 bg-white dark:bg-[#171717] border-2 border-black dark:border-[#333333] rounded-xl shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#000] overflow-hidden">
              <div className="p-2.5 border-b-2 border-black/10 dark:border-[#262626] flex items-center gap-2 bg-[#FAF7EE] dark:bg-[#111111]">
                <Search size={15} className="text-gray-500 dark:text-[#8A8A8A] shrink-0 ml-1" />
                <input
                  type="text"
                  autoFocus
                  value={bankQuery}
                  onChange={(e) => setBankQuery(e.target.value)}
                  placeholder="Type bank name (OPay, GTBank, PalmPay, Access...)"
                  className="w-full bg-transparent text-sm text-gray-950 dark:text-[#FAFAFA] placeholder:text-gray-500 dark:placeholder:text-[#737373] focus:outline-none py-1"
                />
                {bankQuery && (
                  <button
                    type="button"
                    onClick={() => setBankQuery('')}
                    aria-label="Clear bank search"
                    className="text-gray-500 hover:text-black dark:hover:text-white p-1 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="max-h-56 overflow-y-auto divide-y divide-black/10 dark:divide-[#262626]">
                {filteredBanks.length === 0 ? (
                  <p className="px-3.5 py-4 text-xs font-medium text-gray-600 dark:text-[#8A8A8A] text-center">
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
                        className={`w-full px-4 py-2.5 text-left text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#FFE600] text-black font-bold'
                            : 'text-gray-800 dark:text-[#E5E5E5] hover:bg-[#FAF7EE] dark:hover:bg-[#222222]'
                        }`}
                      >
                        <span className="truncate">{bank.name}</span>
                        {isSelected && <CheckCircle2 size={15} className="text-black shrink-0" />}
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
          <label className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5]">
            10-Digit Account Number (NUBAN) <span className="text-[#FA6131]">*</span>
          </label>
          <span className="text-xs font-mono font-bold text-gray-600 dark:text-[#8A8A8A]">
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
          className="w-full bg-[#FAF7EE] dark:bg-[#111111] border-2 border-black/80 dark:border-[#333333] rounded-xl px-4 py-3 text-base font-bold tabular-nums tracking-wider text-gray-950 dark:text-[#FAFAFA] placeholder:text-gray-500 dark:placeholder:text-[#737373] focus:outline-none focus:border-[#FA6131] focus:ring-3 focus:ring-[#FA6131]/20 transition-colors disabled:opacity-50"
        />
      </div>

      {/* Live Verification Status Card */}
      {resolving && (
        <div className="flex items-center gap-2.5 bg-[#FAF7EE] dark:bg-[#111111] border-2 border-black/20 dark:border-[#2E2E2E] rounded-xl px-4 py-3 text-xs font-semibold text-gray-700 dark:text-[#B5B5B5]">
          <Loader2 size={15} className="animate-spin text-[#2CD6EB] shrink-0" />
          <span>Verifying account holder name with Bachs...</span>
        </div>
      )}

      {!resolving && verified && accountName && (
        <div className="flex items-center justify-between gap-3 bg-[#BBF7D0] dark:bg-[#14261B] border-2 border-black dark:border-[#25D366]/60 rounded-xl px-4 py-3">
          <div className="min-w-0">
            <p className="text-[11px] font-display font-black uppercase tracking-wider text-black dark:text-[#25D366] flex items-center gap-1">
              <CheckCircle2 size={13} />
              Verified Account Holder
            </p>
            <p className="text-sm font-display font-black text-black dark:text-[#FAFAFA] truncate mt-0.5">{accountName}</p>
          </div>
          <span className="text-[11px] font-display font-black uppercase px-2.5 py-0.5 rounded-md border-2 border-black bg-[#25D366] text-black shrink-0">
            Matched
          </span>
        </div>
      )}

      {!resolving && resolveError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 bg-red-50 dark:bg-[#261414] border-2 border-red-600/40 dark:border-red-500/40 text-red-800 dark:text-red-200 rounded-xl px-4 py-3 text-xs font-medium"
        >
          <div className="flex items-start gap-2">
            <AlertCircle size={15} className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <span>{resolveError}</span>
          </div>
          {accountNumber.length === 10 && bankCode && (
            <button
              type="button"
              onClick={() => runResolve(accountNumber, bankCode, selectedBank?.name || '')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-black text-white font-display font-bold shrink-0 cursor-pointer"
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
