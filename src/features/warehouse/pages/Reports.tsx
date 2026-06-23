import React from "react";
import { FileSpreadsheet, Download, FileText, CheckCircle2, TrendingUp } from "lucide-react";

interface ReportTemplate {
  title: string;
  description: string;
  type: string;
  lastGenerated: string;
}

const Reports: React.FC = () => {
  const templates: ReportTemplate[] = [
    {
      title: "Inventory status report",
      description: "Complete list of silos, capacity thresholds, grades, and average storage age.",
      type: "CSV",
      lastGenerated: "Today, 09:00",
    },
    {
      title: "Inbound discharge audit log",
      description: "Historical data logs of weigh-ins, moisture QA levels, and discrepancy alerts.",
      type: "CSV",
      lastGenerated: "Yesterday, 17:30",
    },
    {
      title: "Form 10 Manifest ledger",
      description: "Regulatory ledger of signed manifests, vehicle numbers, and seal assignments.",
      type: "CSV",
      lastGenerated: "June 10, 2026",
    },
    {
      title: "Reconciliation discrepancy sheets",
      description: "Variance logs comparing physical measurements vs system records with alert flags.",
      type: "CSV",
      lastGenerated: "June 08, 2026",
    },
  ];

  const handleExport = (title: string) => {
    alert(`Exporting ${title} as CSV format... Download initiated.`);
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports & Audits</h1>
        <p className="text-xs text-muted-foreground">
          Generate regulatory compliance logs, export CSV stock reports, and trace inventory historical ledgers.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((t, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-border bg-card p-4 shadow-sm hover:border-slate-700 transition-all flex justify-between items-start gap-4"
          >
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-foreground/80">
                <FileSpreadsheet className="h-4.5 w-4.5 text-primary" /> {t.title}
              </div>
              <p className="text-muted-foreground text-[11px] leading-relaxed">{t.description}</p>
              <span className="text-[10px] text-muted-foreground/80 block pt-1">Last compiled: {t.lastGenerated}</span>
            </div>

            <button
              onClick={() => handleExport(t.title)}
              className="rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-[11px] font-bold text-foreground hover:bg-slate-800 hover:text-white transition-all shrink-0 flex items-center gap-1"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Reports;
