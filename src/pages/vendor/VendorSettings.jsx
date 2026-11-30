import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bike,
  MapPin,
  Clock,
  Power,
  CreditCard,
  Settings,
  ShieldCheck,
  Building2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
} from 'lucide-react';
import VendorRidersManager from '../../components/vendor/VendorRidersManager';
import CampusDeliveryManager from '../../components/vendor/CampusDeliveryManager';
import StoreSettingsWidget from '../../components/vendor/StoreSettingsWidget';
import StoreStatusWidget from '../../components/vendor/StoreStatusWidget';
import VendorSecurityPanel from '../../components/vendor/VendorSecurityPanel';
import PinAuthorizeModal from '../../components/vendor/PinAuthorizeModal';
import { vendorService } from '../../services/vendorService';
import { getApiErrorMessage } from '../../services/api';

const NIGERIAN_BANKS = [
  { name: 'Opay', code: '090267' },
  { name: 'Palmpay', code: '090275' },
  { name: 'Moniepoint', code: '090405' },
  { name: 'Kuda Bank', code: '50211' },
  { name: 'Guaranty Trust Bank (GTBank)', code: '058' },
  { name: 'Access Bank', code: '044' },
  { name: 'United Bank for Africa (UBA)', code: '033' },
  { name: 'Zenith Bank', code: '057' },
  { name: 'First Bank of Nigeria', code: '011' },
  { name: 'Wema Bank / ALAT', code: '035' },
  { name: 'Fidelity Bank', code: '070' },
  { name: 'First City Monument Bank (FCMB)', code: '214' },
  { name: 'Stanbic IBTC Bank', code: '221' },
  { name: 'Union Bank of Nigeria', code: '032' },
  { name: 'Sterling Bank', code: '232' },
  { name: 'Polaris Bank', code: '076' },
  { name: 'Providus Bank', code: '101' },
  { name: 'Ecobank Nigeria', code: '050' },
  { name: 'Keystone Bank', code: '082' },
];

const VALID_TABS = new Set(['all', 'riders', 'delivery', 'hours', 'status', 'banking', 'security']);

const VendorSettings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = VALID_TABS.has(searchParams.get('tab')) ? searchParams.get('tab') : 'all';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [settlement, setSettlement] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Self-service Bank Account Update State
  const [showBankForm, setShowBankForm] = useState(false);
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [resolvingBank, setResolvingBank] = useState(false);
  const [bankResolved, setBankResolved] = useState(false);
  const [bankResolveNote, setBankResolveNote] = useState(null);
  const [bankFeedback, setBankFeedback] = useState(null);
  const [bankPinModalOpen, setBankPinModalOpen] = useState(false);

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab && VALID_TABS.has(paramTab) && paramTab !== activeTab) {
      setActiveTab(paramTab);
    }
  }, [searchParams, activeTab]);

  useEffect(() => {
    vendorService.getTodaySettlement().then(setSettlement).catch(() => {});
  }, [refreshKey]);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    if (tabId === 'all') {
      searchParams.delete('tab');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ tab: tabId }, { replace: true });
    }
  };

  const handleResolveBank = useCallback(async (num, code) => {
    if (num.length === 10 && code) {
      setResolvingBank(true);
      setBankResolveNote(null);
      try {
        const res = await vendorService.resolveBank(num, code);
        if (res?.account_name) {
          setAccountName(res.account_name);
          setBankResolved(true);
        } else {
          setBankResolved(false);
        }
      } catch {
        setBankResolved(false);
        setBankResolveNote('Could not auto-verify account name. You can enter it manually below.');
      } finally {
        setResolvingBank(false);
      }
    } else {
      setBankResolved(false);
    }
  }, []);

  const handleAccountNumberChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    setAccountNumber(digits);
    if (digits.length === 10 && bankCode) {
      handleResolveBank(digits, bankCode);
    } else {
      setBankResolved(false);
    }
  };

  const handleBankCodeChange = (e) => {
    const code = e.target.value;
    setBankCode(code);
    if (accountNumber.length === 10 && code) {
      handleResolveBank(accountNumber, code);
    } else {
      setBankResolved(false);
    }
  };

  const canSubmitBank = Boolean(bankCode && accountNumber.length === 10 && accountName.trim().length >= 2);

  const handleBankFormSubmit = (e) => {
    e.preventDefault();
    if (!canSubmitBank) return;
    setBankFeedback(null);
    setBankPinModalOpen(true);
  };

  const handleAuthorizeBankUpdate = async (pin) => {
    const res = await vendorService.updateBankAccount(
      {
        bank_code: bankCode,
        account_number: accountNumber,
        account_name: accountName.trim(),
      },
      pin
    );
    setBankPinModalOpen(false);
    setShowBankForm(false);
    setBankCode('');
    setAccountNumber('');
    setAccountName('');
    setBankResolved(false);
    setBankResolveNote(null);
    setBankFeedback({
      type: 'success',
      msg: res?.message || 'Payout bank account updated successfully.',
    });
    setRefreshKey((k) => k + 1);
  };

  const tabs = [
    { id: 'all', label: 'All Settings', icon: Settings },
    { id: 'riders', label: 'Dispatch Fleet', icon: Bike },
    { id: 'delivery', label: 'Campus Delivery', icon: MapPin },
    { id: 'hours', label: 'Hours & Pack', icon: Clock },
    { id: 'status', label: 'Availability', icon: Power },
    { id: 'banking', label: 'Banking & Payouts', icon: CreditCard },
    { id: 'security', label: 'Security & Access', icon: ShieldCheck },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 md:py-8 space-y-6 pb-24">
      {/* ── Page Header ── */}
      <div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#FA6131]/15 text-[#FA6131] flex items-center justify-center">
            <Settings size={18} />
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
            Store Settings &amp; Operations
          </h2>
        </div>
        <p className="text-xs md:text-sm text-gray-400 mt-1">
          Configure your dispatch riders, campus delivery pricing, operating hours, settlement accounts, and security.
        </p>
      </div>

      {/* ── Tabs Navigation Bar ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none border-b border-white/5">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleSelectTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-white/10 text-white border border-white/20 shadow-sm'
                  : 'bg-transparent text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <IconComponent size={14} className={isActive ? 'text-[#2CD6EB]' : 'text-gray-500'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Settings Content Sections ── */}
      <div className="space-y-6">
        {/* 1. Dispatch Fleet (Riders) */}
        {(activeTab === 'all' || activeTab === 'riders') && (
          <section id="riders" className="space-y-2">
            <VendorRidersManager onRidersUpdated={() => setRefreshKey((k) => k + 1)} />
          </section>
        )}

        {/* 2. Campus Delivery Zones & Toggles */}
        {(activeTab === 'all' || activeTab === 'delivery') && (
          <section id="delivery" className="space-y-2">
            <CampusDeliveryManager onSettingsUpdated={() => setRefreshKey((k) => k + 1)} />
          </section>
        )}

        {/* 3. Operating Hours, Alerts & Packaging */}
        {(activeTab === 'all' || activeTab === 'hours') && (
          <section id="hours" className="space-y-2">
            <StoreSettingsWidget onSettingsSaved={() => setRefreshKey((k) => k + 1)} />
          </section>
        )}

        {/* 4. Store Availability & Pause Control */}
        {(activeTab === 'all' || activeTab === 'status') && (
          <section id="status" className="space-y-2">
            <div className="bg-[#171B26] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                <Power size={16} className="text-emerald-400" />
                <h3 className="text-sm font-extrabold text-white">Store Availability &amp; Rush Controls</h3>
              </div>
              <p className="text-xs text-gray-400">
                Open, close, or temporarily pause your kitchen during lunch rushes. When paused, customers on WhatsApp are notified and orders are queued.
              </p>
              <StoreStatusWidget externalRefreshKey={refreshKey} onStatusChanged={() => setRefreshKey((k) => k + 1)} />
            </div>
          </section>
        )}

        {/* 5. Banking & Bachs Settlement Overview + PIN-Guarded Update */}
        {(activeTab === 'all' || activeTab === 'banking') && (
          <section id="banking" className="space-y-2">
            <div className="bg-[#171B26] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-white/5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Building2 size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">Banking &amp; Bachs Settlements</h3>
                    <p className="text-[11px] text-gray-400">Verified bank transfer destination for customer payments</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-extrabold flex items-center gap-1">
                    <ShieldCheck size={11} />
                    Settlements Active
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBankForm((prev) => !prev);
                      setBankFeedback(null);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-200 transition-colors cursor-pointer"
                  >
                    {showBankForm ? 'Close' : 'Update Bank Account'}
                  </button>
                </div>
              </div>

              {bankFeedback && (
                <div
                  role="alert"
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
                    bankFeedback.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                      : 'bg-red-500/10 border-red-500/25 text-red-300'
                  }`}
                >
                  {bankFeedback.type === 'success' ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                  <span>{bankFeedback.msg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Account Details */}
                <div className="bg-[#0F1219] border border-white/10 rounded-2xl p-4 space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    Disbursement Account
                  </p>
                  <p className="text-sm font-extrabold text-white">
                    {settlement?.bank_account_summary || 'Verified Bank Account'}
                  </p>
                  <p className="text-xs text-gray-400">
                    All student online card and bank transfer payments are batched directly to this account.
                  </p>
                </div>

                {/* Transfer Schedule */}
                <div className="bg-[#0F1219] border border-white/10 rounded-2xl p-4 space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    Automatic Payout Schedule
                  </p>
                  <p className="text-sm font-extrabold text-white">
                    {settlement?.next_settlement_label || 'Daily at 06:00 PM WAT'}
                  </p>
                  <p className="text-xs text-gray-400">
                    Verified transactions are tallied continuously and settled directly via Bachs end-of-day.
                  </p>
                </div>
              </div>

              {showBankForm && (
                <form
                  onSubmit={handleBankFormSubmit}
                  className="bg-[#0F1219] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                        Change Settlement Bank Account
                      </h4>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Requires your 4-digit action PIN to authorize payout changes.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#FA6131] bg-[#FA6131]/10 border border-[#FA6131]/25 px-2.5 py-1 rounded-full">
                      <KeyRound size={11} />
                      PIN Protected
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                        Bank
                      </label>
                      <select
                        value={bankCode}
                        onChange={handleBankCodeChange}
                        required
                        className="w-full bg-[#171B26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FA6131]"
                      >
                        <option value="">Select bank...</option>
                        {NIGERIAN_BANKS.map((bank) => (
                          <option key={bank.code} value={bank.code}>
                            {bank.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                        10-Digit Account Number
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={10}
                        required
                        value={accountNumber}
                        onChange={handleAccountNumberChange}
                        placeholder="0123456789"
                        className="w-full bg-[#171B26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold tabular-nums text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-gray-300">
                        Account Name
                      </label>
                      {resolvingBank && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                          <Loader2 size={12} className="animate-spin" />
                          Verifying...
                        </span>
                      )}
                      {bankResolved && !resolvingBank && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                          <CheckCircle2 size={12} />
                          Verified
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder="Auto-filled once bank & account number are entered"
                      className="w-full bg-[#171B26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#FA6131]"
                    />
                    {bankResolveNote && (
                      <p className="text-[11px] text-amber-300">{bankResolveNote}</p>
                    )}
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBankForm(false)}
                      className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!canSubmitBank || resolvingBank}
                      className="px-4 py-2 rounded-xl bg-[#FA6131] hover:bg-[#e85525] text-white text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <KeyRound size={13} />
                      <span>Save Bank Account</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>
        )}

        {/* 6. Security & Access (PIN, Password, Recovery Email) */}
        {(activeTab === 'all' || activeTab === 'security') && (
          <section id="security" className="space-y-2">
            <VendorSecurityPanel />
          </section>
        )}
      </div>

      <PinAuthorizeModal
        isOpen={bankPinModalOpen}
        onClose={() => setBankPinModalOpen(false)}
        title="Authorize Bank Account Update"
        description={`Confirm changing your payout account to ${accountName.trim() || accountNumber} (${accountNumber}).`}
        confirmLabel="Confirm Bank Update"
        onAuthorize={handleAuthorizeBankUpdate}
      />
    </div>
  );
};

export default VendorSettings;
