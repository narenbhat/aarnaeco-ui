import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { RootState } from "../../../app/store";
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  Download,
  Link as LinkIcon,
  ShieldCheck,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { useGetPickupsQuery } from "../../../services/api/pickupApi";
import { useListPayoutsQuery } from "../../../services/api/payoutApi";

const Payouts: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: response, isLoading: isLoadingPickups, refetch: refetchPickups } = useGetPickupsQuery({});
  const { data: payoutsResponse, isLoading: isLoadingPayouts, isError: isErrorPayouts, refetch: refetchPayouts } = useListPayoutsQuery();

  const handleRefetch = () => {
    refetchPickups();
    refetchPayouts();
  };

  const payoutType = user?.payout_type || "Not Configured";
  const payoutAddress = user?.payout_address || "No payout address configured";

  const pickups = response?.data || [];
  
  // Filter pickups that have a payout amount (for invoices)
  const paidPickups = pickups.filter((p) => p.payout_amount !== null && p.payout_amount !== undefined);

  const payouts = payoutsResponse?.data || [];
  
  // Calculate total cleared earnings from actual payouts
  const totalEarnings = payouts.filter(p => p.status === "COMPLETED").reduce((sum, p) => sum + (p.amount || 0), 0);

  // Generate monthly invoices dynamically by grouping pickups by month
  const invoicesMap: { [key: string]: { totalVolume: number; amount: number; invoiceNo: string } } = {};

  paidPickups.forEach((p) => {
    if (!p.created_at) return;
    const date = new Date(p.created_at);
    const monthName = date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const monthKey = date.toISOString().slice(0, 7); // YYYY-MM
    
    if (!invoicesMap[monthName]) {
      invoicesMap[monthName] = {
        totalVolume: 0,
        amount: 0,
        invoiceNo: `INV-${monthKey}-${p.id.slice(0, 4).toUpperCase()}`,
      };
    }
    
    invoicesMap[monthName].totalVolume += p.actual_volume || 0;
    invoicesMap[monthName].amount += p.payout_amount || 0;
  });

  const invoices = Object.entries(invoicesMap).map(([month, data]) => ({
    month,
    totalVolume: `${data.totalVolume.toFixed(0)} L`,
    amount: data.amount,
    invoiceNo: data.invoiceNo,
  }));

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payouts & Financials</h1>
          <p className="text-xs text-muted-foreground">Manage your earnings, payout destinations, GST invoices, and accounting integrations.</p>
        </div>
        <button
          type="button"
          onClick={handleRefetch}
          className="flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground shadow-sm transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Ledger
        </button>
      </div>

      {/* Top Cards Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Earnings Card */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase">Total Cleared Earnings</p>
            <p className="text-2xl font-bold">₹{totalEarnings.toLocaleString("en-IN")}</p>
            <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" /> Live Balance <span className="text-muted-foreground font-normal">&middot; Updated just now</span>
            </span>
          </div>
          <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-500">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        {/* Active Payout Method Card */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1.5 flex-1 pr-2">
            <p className="text-xs font-medium text-muted-foreground uppercase">Payout Destination</p>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-bold text-sm text-foreground truncate block max-w-[180px]" title={payoutAddress}>
                {payoutAddress}
              </span>
              {user?.payout_address && (
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-500 flex items-center gap-0.5 shrink-0">
                  <ShieldCheck className="h-3.5 w-3.5" /> {payoutType}
                </span>
              )}
            </div>
            <button
              onClick={() => navigate("/profile")}
              className="text-[10px] text-primary font-bold hover:underline cursor-pointer text-left block"
            >
              Modify Details →
            </button>
          </div>
          <div className="rounded-lg bg-primary/10 p-3 text-primary">
            <CreditCard className="h-6 w-6" />
          </div>
        </div>

        {/* Accounting Sync Card */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase">ERP / Books Sync</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="rounded border bg-muted/40 px-2 py-0.5 text-[9px] font-semibold text-slate-400">Zoho Books</span>
              <span className="rounded border bg-muted/40 px-2 py-0.5 text-[9px] font-semibold text-slate-400">Tally Prime</span>
            </div>
          </div>
          <button
            type="button"
            className="text-[10px] text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer self-start"
          >
            <LinkIcon className="h-3 w-3" /> Configure ERP Integration
          </button>
        </div>
      </div>

      {/* Main Grid: Ledger & Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Transaction Ledger Table */}
        <div className="rounded-xl border bg-card p-4 shadow-sm lg:col-span-2 flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Payout Ledger</h2>
            <p className="text-[10px] text-muted-foreground">Ledger details of payments transferred for completed UCO deposits.</p>
          </div>
          <div className="overflow-x-auto">
            {isLoadingPayouts ? (
              <div className="flex h-32 flex-col items-center justify-center gap-2">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <span className="text-xs text-muted-foreground">Loading payouts...</span>
              </div>
            ) : isErrorPayouts ? (
              <div className="flex h-32 flex-col items-center justify-center text-xs text-red-500 gap-1">
                <span>Failed to load payouts.</span>
                <button onClick={() => refetchPayouts()} className="underline hover:no-underline">Retry</button>
              </div>
            ) : payouts.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center text-xs text-muted-foreground gap-1">
                <CreditCard className="h-8 w-8 text-slate-600" />
                <span>No payments logged yet.</span>
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b bg-muted/20 font-semibold text-muted-foreground">
                    <th className="p-3">Reference Number</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Gateway</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payouts.map((p) => (
                    <tr key={p.id} className="border-b hover:bg-muted/10 transition-colors">
                      <td className="p-3 font-mono font-semibold text-primary truncate max-w-[150px]" title={p.transaction_reference}>{p.transaction_reference}</td>
                      <td className="p-3 text-muted-foreground">
                        {new Date(p.created_at).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="p-3 font-bold text-foreground">₹{p.amount?.toLocaleString("en-IN")}</td>
                      <td className="p-3 text-muted-foreground">{p.payment_gateway}</td>
                      <td className="p-3">
                        {p.status === "COMPLETED" && (
                          <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold text-emerald-500 flex items-center gap-1 w-max">
                            <CheckCircle className="h-3 w-3" /> COMPLETED
                          </span>
                        )}
                        {p.status === "PENDING" && (
                          <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[9px] font-bold text-amber-500 flex items-center gap-1 w-max">
                            PENDING
                          </span>
                        )}
                        {p.status === "FAILED" && (
                          <span className="rounded bg-red-500/10 px-2 py-0.5 text-[9px] font-bold text-red-500 flex items-center gap-1 w-max">
                            FAILED
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* GST Invoices Section */}
        <div className="rounded-xl border bg-card p-4 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight">GST-Compliant Invoices</h2>
            <p className="text-[10px] text-muted-foreground">Download official monthly invoices generated by EcoLoop.</p>
          </div>
          <div className="flex flex-col gap-3">
            {invoices.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center text-xs text-muted-foreground gap-1">
                <span>No invoices generated yet.</span>
              </div>
            ) : (
              invoices.map((inv, idx) => (
                <div key={idx} className="rounded-lg border p-3 flex justify-between items-center text-xs">
                  <div className="space-y-1">
                    <p className="font-bold text-foreground">{inv.month}</p>
                    <p className="text-[10px] text-muted-foreground">Volume: {inv.totalVolume} &middot; {inv.invoiceNo}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="font-bold text-foreground">₹{inv.amount.toLocaleString("en-IN")}</span>
                    <button
                      type="button"
                      className="rounded-lg border px-2 py-1 text-[9px] font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="h-3 w-3" /> PDF
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payouts;
