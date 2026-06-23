import React, { useState } from "react";
import { useListManifestsQuery } from "../../../services/api/warehouseApi";
import { FileText, Search, Download, Send, CheckCircle2, Truck } from "lucide-react";
import { formatDate } from "../../../lib/utils";

const OutboundLog: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: manifestsResponse, isLoading, refetch } = useListManifestsQuery();
  const manifests = manifestsResponse?.data || [];

  const filteredManifests = manifests.filter(
    (m) =>
      m.manifest_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.destination_company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.vehicle_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.driver_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDownloadPdf = (manifestNo: string) => {
    alert(`Downloading PDF Copy of Form 10 Manifest: ${manifestNo}`);
  };

  const handleShareWhatsApp = (manifest: any) => {
    const text = `EcoLoop Manifest Copy\nNo: ${manifest.manifest_number}\nDestination: ${manifest.destination_company}\nVolume: ${manifest.volume_liters} L\nSeal: ${manifest.seal_number}`;
    const encodedText = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encodedText}`, "_blank");
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Outbound Logs</h1>
          <p className="text-xs text-muted-foreground">
            Complete database of dispatched bulk aggregates, digital CDL stamps, and lock seals.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="rounded-xl border border-border bg-muted/30 px-3.5 py-2 text-xs font-bold text-foreground hover:bg-slate-800 transition-all"
        >
          Refresh Logs
        </button>
      </div>

      {/* Main Panel */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="relative max-w-md mb-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by manifest number, company, driver, vehicle..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-muted/30 border border-border rounded-xl pl-9 pr-4 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-all"
          />
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : filteredManifests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 border border-dashed border-border rounded-xl text-center bg-muted/5">
            <FileText className="h-10 w-10 text-slate-700 mb-2" />
            <p className="text-sm font-semibold">No outbound manifests found</p>
            <p className="text-xs text-muted-foreground mt-1">
              Verify if dispatches have been registered via Form 10 creation forms.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold uppercase text-[10px]">
                  <th className="py-3 px-4">Manifest No</th>
                  <th className="py-3 px-4">Dispatch Date</th>
                  <th className="py-3 px-4">Destination Company</th>
                  <th className="py-3 px-4">UCO Grade</th>
                  <th className="py-3 px-4">Volume (L)</th>
                  <th className="py-3 px-4">Seal Number</th>
                  <th className="py-3 px-4">Driver</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredManifests.map((manifest) => (
                  <tr key={manifest.id} className="hover:bg-muted/20 transition-all">
                    <td className="py-3.5 px-4 font-mono font-bold text-foreground/80">
                      {manifest.manifest_number}
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground">
                      {formatDate(manifest.created_at)}
                    </td>
                    <td className="py-3.5 px-4 font-medium">
                      {manifest.destination_company}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="rounded bg-muted/30 px-2 py-0.5 border border-border text-[10px] font-semibold text-foreground/80">
                        {manifest.grade.replace("GRADE_", "Grade ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-foreground">
                      {manifest.volume_liters.toLocaleString()} L
                    </td>
                    <td className="py-3.5 px-4 font-mono text-muted-foreground">
                      {manifest.seal_number}
                    </td>
                    <td className="py-3.5 px-4 text-foreground/80">
                      <span className="block">{manifest.driver_name}</span>
                      <span className="text-[10px] text-muted-foreground">{manifest.vehicle_number}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => handleDownloadPdf(manifest.manifest_number)}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-border bg-muted/30 hover:bg-slate-800 text-muted-foreground hover:text-foreground transition-all"
                        title="Download PDF"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleShareWhatsApp(manifest)}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-border bg-muted/30 hover:bg-slate-800 text-green-500 hover:text-green-400 transition-all"
                        title="Share on WhatsApp"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OutboundLog;
