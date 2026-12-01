import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  Award,
  Clock,
  Loader2,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  ArrowUpRight,
  Copy,
  Check,
  CreditCard,
  AlertTriangle,
  KeyRound,
  History,
  XCircle,
} from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { getApiErrorMessage } from '../../services/api';
import PinAuthorizeModal from '../../components/vendor/PinAuthorizeModal';

const VendorEarnings = () => {
  const [days, setDays] = useState(7);
  const [analytics, setAnalytics] = useState(null);
  const [settlement, setSettlement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [copiedRef, setCopiedRef] = useState(null);

  // Instant withdrawal modal & feedback
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [withdrawFeedback, setWithdrawFeedback] = useState(null);

  const fetchEarnings = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);

      const [analyticsData, settlementData] = await Promise.all([
        vendorService.getAnalytics(days),
        vendorService.getTodaySettlement(),
      ]);
      setAnalytics(analyticsData);
      setSettlement(settlementData);
      setError(null);
    } catch (err) {
      if (!isSilent) {
        setError(getApiErrorMessage(err, 'Failed to fetch vendor earnings.'));
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [days]);

  useEffect(() => {
    fetchEarnings();
    const interval = setInterval(() => fetchEarnings(true), 20_000);
    return () => clearInterval(interval);
  }, [fetchEarnings]);

  const formatMoney = (amount) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const formatTime = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateTime = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleCopyRef = (ref) => {
    if (!ref) return;
    navigator.clipboard?.writeText(ref);
    setCopiedRef(ref);
    setTimeout(() => setCopiedRef(null), 2000);
  };

  const handleAuthorizeWithdrawal = async (pin) => {
    const res = await vendorService.withdrawInstantPayout(pin);
    setWithdrawModalOpen(false);
    setWithdrawFeedback({
      type: 'success',
      msg: res?.message || `Instant payout of ${formatMoney(res?.net_amount)} initiated!`,
    });
    await fetchEarnings(true);
    setTimeout(() => setWithdrawFeedback(null), 6000);
  };

  const payoutReady = Boolean(settlement?.payout_ready);
  const commissionPct = settlement?.commission_rate_percent ?? 5;
  const withdrawableGross = settlement?.withdrawable_gross_amount ?? 0;
  const withdrawableFee = settlement?.withdrawable_fee_amount ?? 0;
  const withdrawableNet = settlement?.withdrawable_net_amount ?? 0;
  const instantTransferFee = settlement?.instant_transfer_fee_naira ?? 50;
  const instantWithdrawableNet =
    settlement?.instant_withdrawable_net_amount ??
    Math.max(0, withdrawableNet - (withdrawableGross > 0 ? instantTransferFee : 0));
  const withdrawableCount = settlement?.withdrawable_orders_count ?? 0;
  const inProgressAmount = settlement?.in_progress_amount ?? 0;
  const inProgressCount = settlement?.in_progress_orders_count ?? 0;
  const minWithdrawal = settlement?.min_withdrawal_naira ?? 1000;
  const transactions = settlement?.transactions || [];
  const payoutHistory = settlement?.payout_history || [];

  const canWithdrawNow = payoutReady && instantWithdrawableNet >= minWithdrawal;

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-4xl mx-auto pb-24 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
            Settlement &amp; Earnings
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Withdraw delivered earnings instantly anytime or let our 6:00 PM WAT sweep settle automatically.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-[#1e2333] border border-white/5 p-1 rounded-2xl">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  days === d
                    ? 'bg-[#FA6131] text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {d}d
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchEarnings(true)}
            disabled={refreshing}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-gray-400 hover:text-white transition-all disabled:opacity-50 cursor-pointer"
            title="Refresh live settlement"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {withdrawFeedback && (
        <div
          role="alert"
          className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-bold border ${
            withdrawFeedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{withdrawFeedback.msg}</span>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 size={32} className="animate-spin text-[#FA6131]" />
          <p className="text-sm text-gray-500 font-medium">Calculating live settlement…</p>
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl p-6 text-center">
          <p className="font-medium">{error}</p>
        </div>
      ) : (
        <>
          {/* Payout Pending Alert Banner */}
          {!payoutReady && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-xs">
                  <p className="font-extrabold text-amber-300 text-sm">
                    Complete Bank Setup to Activate Online Payouts
                  </p>
                  <p className="text-amber-200/80 leading-relaxed">
                    Add a verified Nigerian bank account in Settings to enable student online checkout and instant withdrawals.
                  </p>
                </div>
              </div>
              <Link
                to="/vendor/settings?tab=banking"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-xs font-extrabold shrink-0 transition-colors"
              >
                <span>Add Verified Bank</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          )}

          {/* Hero Available to Withdraw Card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#FA6131] to-[#c73b18] rounded-3xl p-6 md:p-8 shadow-xl shadow-[#FA6131]/15 space-y-6">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <Wallet size={120} className="transform translate-x-4 -translate-y-4" />
            </div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-white/85 font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                    Available to Withdraw (Net)
                  </p>
                  <span className="text-[11px] font-bold bg-black/25 text-white px-2.5 py-0.5 rounded-full border border-white/15">
                    {withdrawableCount} Delivered {withdrawableCount === 1 ? 'Order' : 'Orders'}
                  </span>
                </div>

                <h2 className="text-4xl md:text-5xl font-extrabold text-white tabular-nums">
                  {formatMoney(withdrawableNet)}
                </h2>

                <p className="text-xs text-white/90">
                  Gross <strong>{formatMoney(withdrawableGross)}</strong> − {commissionPct}% Platform Fee (
                  <strong>{formatMoney(withdrawableFee)}</strong>) = <strong>{formatMoney(withdrawableNet)}</strong> (Free 6 PM Daily Sweep)
                </p>

                {settlement?.bank_account_summary && (
                  <p className="text-xs text-white/90 font-semibold">
                    Destination: {settlement.bank_account_summary}
                  </p>
                )}
              </div>

              {/* Withdraw Now CTA */}
              <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!canWithdrawNow}
                  onClick={() => {
                    setWithdrawFeedback(null);
                    setWithdrawModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white text-[#171B26] hover:bg-gray-100 font-extrabold text-sm shadow-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <KeyRound size={16} className="text-[#FA6131]" />
                  <span>Withdraw Now</span>
                </button>
                <span className="text-[11px] text-white/85 text-center sm:text-right">
                  {!payoutReady
                    ? 'Verify bank account first'
                    : instantWithdrawableNet < minWithdrawal
                    ? `Min. ${formatMoney(minWithdrawal)} net after ${formatMoney(instantTransferFee)} transfer fee`
                    : `You receive ${formatMoney(instantWithdrawableNet)} (${formatMoney(instantTransferFee)} transfer fee) · PIN required`}
                </span>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-white/15">
              <div>
                <p className="text-white/75 text-[10px] font-bold uppercase tracking-wider">
                  In-Progress Paid Orders
                </p>
                <p className="text-lg md:text-xl font-extrabold text-white tabular-nums">
                  {formatMoney(inProgressAmount)}
                </p>
                <p className="text-[11px] text-white/75 mt-0.5">
                  {inProgressCount > 0
                    ? `${inProgressCount} active — mark Delivered to unlock`
                    : 'All paid orders delivered'}
                </p>
              </div>
              <div>
                <p className="text-white/75 text-[10px] font-bold uppercase tracking-wider">
                  Total Sales ({days}d)
                </p>
                <p className="text-lg md:text-xl font-extrabold text-white tabular-nums">
                  {formatMoney(analytics?.total_revenue)}
                </p>
                <p className="text-[11px] text-white/75 mt-0.5">
                  {analytics?.total_orders || 0} paid orders
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-white/75 text-[10px] font-bold uppercase tracking-wider">
                  Auto Daily Sweep
                </p>
                <p className="text-lg md:text-xl font-extrabold text-white">
                  06:00 PM WAT
                </p>
                <p className="text-[11px] text-white/75 mt-0.5">
                  Sweeps any remaining balance
                </p>
              </div>
            </div>
          </div>

          {/* Payout History Ledger */}
          <div className="bg-[#1e2333] border border-white/5 rounded-3xl p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <History size={19} className="text-emerald-400" />
                <div>
                  <h3 className="text-base md:text-lg font-extrabold text-white">
                    Payout History
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    Recent instant withdrawals and automated 6:00 PM WAT daily sweeps.
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-gray-300 bg-white/5 border border-white/10 px-3 py-1 rounded-xl">
                {payoutHistory.length} {payoutHistory.length === 1 ? 'Payout' : 'Payouts'}
              </span>
            </div>

            {payoutHistory.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center">
                No payouts initiated yet. Completed withdrawals and daily sweeps will appear here.
              </p>
            ) : (
              <div className="divide-y divide-white/5">
                {payoutHistory.map((p) => {
                  const isSuccess = p.status === 'success';
                  const isFailed = p.status === 'failed';
                  const triggerLabel =
                    p.triggered_by === 'vendor_instant'
                      ? 'Instant Withdrawal'
                      : p.triggered_by === 'admin_manual'
                      ? 'Admin Payout'
                      : 'Daily Sweep';

                  return (
                    <div
                      key={p.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-sm">{triggerLabel}</span>
                          <span className="text-[11px] text-gray-400">
                            {p.orders_count} {p.orders_count === 1 ? 'order' : 'orders'}
                          </span>
                          <span className="text-gray-500 flex items-center gap-1 text-[11px]">
                            <Clock size={11} /> {formatDateTime(p.initiated_at)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap text-[11px] text-gray-400">
                          <span className="font-mono bg-[#0f1118] border border-white/10 px-2 py-0.5 rounded-lg">
                            {p.reference}
                          </span>
                          <span>
                            Gross {formatMoney(p.gross_amount)} · Fee {formatMoney(p.platform_fee_amount)}
                          </span>
                        </div>
                        {isFailed && p.failure_reason && (
                          <p className="text-[11px] text-red-400 flex items-center gap-1">
                            <XCircle size={12} />
                            {p.failure_reason} (eligible orders returned to your balance)
                          </p>
                        )}
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                        <span className="text-base font-extrabold text-white font-mono tabular-nums">
                          {formatMoney(p.net_amount)}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider border ${
                            isSuccess
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : isFailed
                              ? 'bg-red-500/15 text-red-400 border-red-500/30'
                              : 'bg-[#2CD6EB]/15 text-[#2CD6EB] border-[#2CD6EB]/30'
                          }`}
                        >
                          {isSuccess ? 'Settled' : isFailed ? 'Failed' : 'Processing'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Verified Bachs Transactions Ledger */}
          <div className="bg-[#1e2333] border border-white/5 rounded-3xl p-5 md:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard size={20} className="text-[#2CD6EB]" />
                <div>
                  <h3 className="text-base md:text-lg font-extrabold text-white">
                    Verified Bachs Transactions Today
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    Mark orders as Delivered in Orders to unlock their net payout immediately.
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-xl self-start sm:self-auto">
                {transactions.length} Verified Today
              </span>
            </div>

            {transactions.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Wallet size={28} className="mx-auto text-gray-600" />
                <p className="text-sm font-bold text-gray-400">
                  No verified Bachs transactions recorded since midnight yet.
                </p>
                <p className="text-xs text-gray-500">
                  Paid customer orders appear here immediately upon Bachs verification.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {transactions.map((tx) => {
                  const isSettled = tx.settlement_status === 'settled';
                  const isProcessing = tx.settlement_status === 'processing';
                  const isDelivered = ['delivered', 'completed'].includes(
                    (tx.order_status || '').toLowerCase()
                  );
                  return (
                    <div
                      key={tx.order_id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-extrabold text-[#2CD6EB] text-sm">
                            #{tx.order_id}
                          </span>
                          {tx.order_number && (
                            <span className="font-mono text-[11px] text-gray-400 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                              {tx.order_number}
                            </span>
                          )}
                          <span className="font-bold text-white text-sm">
                            {tx.customer_name || 'Customer'}
                          </span>
                          <span className="text-gray-500 flex items-center gap-1 text-[11px]">
                            <Clock size={11} /> {formatTime(tx.created_at)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[11px] text-gray-400 bg-[#0f1118] border border-white/10 px-2.5 py-0.5 rounded-lg">
                            Ref: <strong className="text-gray-200">{tx.payment_reference || 'N/A'}</strong>
                          </span>
                          {tx.payment_reference && (
                            <button
                              type="button"
                              onClick={() => handleCopyRef(tx.payment_reference)}
                              className="text-[10px] font-bold text-[#2CD6EB] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              {copiedRef === tx.payment_reference ? (
                                <>
                                  <Check size={11} className="text-emerald-400" />
                                  <span className="text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={11} />
                                  <span>Copy Ref</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                        <span className="text-base font-extrabold text-white font-mono">
                          {formatMoney(tx.total_amount)}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider border ${
                            isSettled
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : isProcessing
                              ? 'bg-[#2CD6EB]/15 text-[#2CD6EB] border-[#2CD6EB]/30'
                              : isDelivered
                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                              : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {isSettled
                            ? 'Transferred'
                            : isProcessing
                            ? 'Transferring'
                            : isDelivered
                            ? 'Ready to Withdraw'
                            : `${tx.order_status || 'In Progress'} (Held)`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Disbursal Policy Notice */}
          <div className="bg-[#1e2333] border border-white/5 rounded-3xl p-5 flex items-start gap-4">
            <ShieldCheck size={24} className="text-[#2CD6EB] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <h4 className="font-bold text-white text-sm">Instant Withdrawals &amp; Daily Auto-Sweep</h4>
              <p className="text-gray-400 leading-relaxed">
                Once you mark a paid order as Delivered, its net earnings (after the {commissionPct}% platform fee) become immediately withdrawable via your 4-digit Action PIN (min. {formatMoney(minWithdrawal)}). Any remaining balance is swept automatically to your verified bank at 6:00 PM WAT.
              </p>
            </div>
          </div>

          {/* Top Selling Items Ranking */}
          <div className="bg-[#1e2333] border border-white/5 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Award size={20} className="text-amber-400" />
              <h3 className="text-lg font-extrabold text-white">Top Selling Menu Items</h3>
            </div>

            {analytics?.top_items && analytics.top_items.length > 0 ? (
              <div className="divide-y divide-white/5">
                {analytics.top_items.map((item, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center font-bold text-gray-400">
                        #{idx + 1}
                      </span>
                      <span className="font-bold text-white text-sm">{item.menu_item_name}</span>
                    </div>

                    <div className="text-right">
                      <span className="font-extrabold text-[#2CD6EB]">{item.quantity_sold} sold</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 py-6 text-center">No top items recorded for this timeframe yet.</p>
            )}
          </div>
        </>
      )}

      <PinAuthorizeModal
        isOpen={withdrawModalOpen}
        onClose={() => setWithdrawModalOpen(false)}
        title="Authorize Instant Withdrawal"
        description={`Confirm transferring ${formatMoney(instantWithdrawableNet)} to your bank (${formatMoney(withdrawableGross)} gross − ${formatMoney(withdrawableFee)} commission − ${formatMoney(instantTransferFee)} instant transfer fee). Wait for the 6 PM WAT sweep for ₦0 transfer fee.`}
        confirmLabel={`Withdraw ${formatMoney(instantWithdrawableNet)}`}
        onAuthorize={handleAuthorizeWithdrawal}
      />
    </div>
  );
};

export default VendorEarnings;
