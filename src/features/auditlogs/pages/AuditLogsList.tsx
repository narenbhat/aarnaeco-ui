import React, { useState } from "react";
import { useGetAuditLogsQuery } from "../../../services/api/auditApi";
import {
  FileSpreadsheet,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  XCircle,
  Terminal,
  Calendar,
  Layers,
} from "lucide-react";
import { formatDate } from "../../../lib/utils";

const AuditLogsList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  // API query
  const { data: logsData, isLoading, refetch } = useGetAuditLogsQuery({
    page,
    limit: 10,
  });

  const auditLogs = logsData?.data?.audit_logs || [];
  const totalLogs = logsData?.data?.total || 0;
  const totalPages = Math.ceil(totalLogs / 10) || 1;

  // Format JSON payload details
  const formatJSON = (jsonString?: string) => {
    if (!jsonString) return "No transaction payload details recorded.";
    try {
      const obj = JSON.parse(jsonString);
      return JSON.stringify(obj, null, 2);
    } catch (e) {
      return jsonString;
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full relative">
      {/* Header bar */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Audit Trail</h1>
          <p className="text-xs text-muted-foreground">Monitor system state-modifying actions, actor addresses, and payloads.</p>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground shadow-sm transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Reload Logs
        </button>
      </div>

      {/* Logs Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-muted/40 border-b text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="py-2 px-3">Action</th>
                <th className="py-2 px-3">Endpoint</th>
                <th className="py-2 px-3">IP Address</th>
                <th className="py-2 px-3">User Agent</th>
                <th className="py-2 px-3">Actor ID</th>
                <th className="py-2 px-3">Logged Time</th>
                <th className="py-2 px-3 text-right">View</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-muted-foreground">
                    <div className="flex justify-center items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" /> Loading audit trail...
                    </div>
                  </td>
                </tr>
              ) : auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-muted-foreground">No audit logs recorded yet.</td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id} className="border-b last:border-0 hover:bg-muted/20">
                    <td className="py-1.5 px-3 font-semibold text-xs font-mono text-primary">
                      {log.action}
                    </td>
                    <td className="py-1.5 px-3 text-xs font-mono text-muted-foreground">{log.endpoint}</td>
                    <td className="py-1.5 px-3 text-muted-foreground">{log.ip_address}</td>
                    <td className="py-1.5 px-3 text-xs text-muted-foreground max-w-[150px] truncate" title={log.user_agent}>
                      {log.user_agent}
                    </td>
                    <td className="py-1.5 px-3 text-xs font-mono text-muted-foreground truncate max-w-[120px]" title={log.user_id || "Anonymous"}>
                      {log.user_id || "Anonymous"}
                    </td>
                    <td className="py-1.5 px-3 text-xs text-muted-foreground">{formatDate(log.created_at)}</td>
                    <td className="py-1.5 px-3 text-right">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="rounded p-1 hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center justify-center"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        <div className="border-t py-3 px-4 flex justify-between items-center bg-card">
          <span className="text-xs text-muted-foreground">Showing page {page} of {totalPages} &middot; Total {totalLogs} events</span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="rounded border p-1 text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="rounded border p-1 text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* AUDIT LOG DETAILS SIDE DRAWER */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex justify-end bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-card border-l h-full shadow-2xl p-6 flex flex-col gap-6 animate-in slide-in-from-right duration-250">
            {/* Header info */}
            <div className="flex justify-between items-center border-b pb-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
                <h2 className="text-sm font-bold tracking-tight">Audit Log Details</h2>
              </div>
              <button onClick={() => setSelectedLog(null)} className="rounded p-1 hover:bg-muted text-muted-foreground">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {/* Event Summary Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="flex flex-col gap-1 border bg-muted/20 rounded-lg p-3">
                <span className="text-muted-foreground font-semibold flex items-center gap-1 uppercase tracking-wide text-[9px]"><Layers className="h-3.5 w-3.5 text-primary" /> Action tag</span>
                <span className="font-mono font-bold text-foreground text-[11px]">{selectedLog.action}</span>
              </div>
              <div className="flex flex-col gap-1 border bg-muted/20 rounded-lg p-3">
                <span className="text-muted-foreground font-semibold flex items-center gap-1 uppercase tracking-wide text-[9px]"><Calendar className="h-3.5 w-3.5 text-primary" /> Timestamp</span>
                <span className="font-medium text-foreground text-[11px]">{formatDate(selectedLog.created_at)}</span>
              </div>
              <div className="col-span-2 space-y-1.5">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Target Endpoint</span>
                <p className="font-mono text-xs border rounded-lg bg-muted/40 p-2 text-foreground truncate">{selectedLog.endpoint}</p>
              </div>
              <div className="col-span-1 space-y-1.5">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Actor ID</span>
                <p className="font-mono text-[11px] border rounded-lg bg-muted/40 p-2 text-foreground truncate">{selectedLog.user_id || "Anonymous"}</p>
              </div>
              <div className="col-span-1 space-y-1.5">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">IP Address</span>
                <p className="font-mono text-[11px] border rounded-lg bg-muted/40 p-2 text-foreground">{selectedLog.ip_address}</p>
              </div>
            </div>

            {/* Transaction Payloads Details */}
            <div className="flex-1 flex flex-col gap-2 min-h-0">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Terminal className="h-4 w-4" /> Transaction Payload Details
              </span>
              <pre className="flex-1 overflow-auto rounded-lg border bg-muted/40 p-4 font-mono text-[11px] leading-relaxed text-foreground whitespace-pre-wrap select-all">
                {formatJSON(selectedLog.details)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogsList;
