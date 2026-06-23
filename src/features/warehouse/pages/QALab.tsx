import React, { useState } from "react";
import { useGetPickupsQuery } from "../../../services/api/pickupApi";
import { useWeighInMutation, useRejectDeliveryMutation } from "../../../services/api/warehouseApi";
import { FlaskConical, AlertTriangle, FileText, CheckCircle2, ChevronRight } from "lucide-react";
import { formatDate } from "../../../lib/utils";

const QALab: React.FC = () => {
  const { data: pickupsResponse, refetch } = useGetPickupsQuery({});
  const pickups = pickupsResponse?.data || [];

  const [weighIn, { isLoading: isSubmitting }] = useWeighInMutation();
  const [rejectDelivery] = useRejectDeliveryMutation();

  // Active samples awaiting test validation
  const samples = pickups.filter((p) => p.status === "COLLECTED" && !p.ffa);

  const [selectedSampleId, setSelectedSampleId] = useState("");
  const [ffa, setFfa] = useState<number | "">("");
  const [moisture, setMoisture] = useState<number | "">("");
  const [impurities, setImpurities] = useState<number | "">("");
  const [soapTest, setSoapTest] = useState("PASS");
  const [testNotes, setTestNotes] = useState("");

  const selectedSample = pickups.find((p) => p.id === selectedSampleId);

  const handleRunQA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSampleId) return;
    if (ffa === "" || moisture === "" || impurities === "") return;

    const isRejected = Number(ffa) > 5.0 || Number(moisture) > 1.5 || soapTest === "FAIL";
    const grade = isRejected ? "REJECT" : Number(ffa) > 2.0 ? "GRADE_B" : "GRADE_A";

    try {
      if (isRejected) {
        await weighIn({
          pickup_request_id: selectedSampleId,
          scale_reading: selectedSample?.estimated_volume || 0,
          is_qa_spot_checked: true,
          ffa: Number(ffa),
          moisture: Number(moisture),
          grade: "REJECT",
        }).unwrap();

        await rejectDelivery({
          inbound_id: selectedSampleId,
          collector_id: selectedSample?.collector_id || selectedSample?.donor_id || "",
          ffa: Number(ffa),
          moisture: Number(moisture),
          contaminants: testNotes || `Failed QA parameters (Soap: ${soapTest}, Impurities: ${impurities}%)`,
          disposition: "WASTE_DISPOSAL",
        }).unwrap();

        alert("QA Rejected! The delivery is quarantined and logged under Rejections.");
      } else {
        await weighIn({
          pickup_request_id: selectedSampleId,
          scale_reading: selectedSample?.estimated_volume || 0,
          is_qa_spot_checked: true,
          ffa: Number(ffa),
          moisture: Number(moisture),
          grade: grade,
        }).unwrap();

        alert(`QA Approved successfully as ${grade.replace("GRADE_", "Grade ")}!`);
      }

      setSelectedSampleId("");
      setFfa("");
      setMoisture("");
      setImpurities("");
      setSoapTest("PASS");
      setTestNotes("");
      refetch();
    } catch (err) {
      console.error(err);
      alert("Error logging QA test results.");
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">QA Lab testing</h1>
        <p className="text-xs text-muted-foreground">
          Analyze acid values (FFA), moisture thresholds, and verify sample impurities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left sample list queue */}
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm lg:col-span-1 space-y-3">
          <h2 className="text-sm font-bold tracking-tight">Containers Awaiting Analysis</h2>
          
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {samples.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                No active samples require test logs.
              </p>
            ) : (
              samples.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setSelectedSampleId(s.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer text-xs ${
                    selectedSampleId === s.id
                      ? "border-primary bg-primary/10"
                      : "border-border bg-muted/20 hover:border-slate-700"
                  }`}
                >
                  <div className="flex justify-between font-bold">
                    <span>Sample ID: {s.id.substring(0, 8)}</span>
                    <span className="text-primary">{s.estimated_volume} L</span>
                  </div>
                  <p className="text-muted-foreground mt-1 font-medium">
                    Collector: {s.collector?.first_name} {s.collector?.last_name || "Self"}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{formatDate(s.created_at)}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Form Analysis Panel */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm lg:col-span-2 space-y-4">
          <h2 className="text-sm font-bold tracking-tight flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-purple-400" /> Lab Test Evaluation Form
          </h2>

          {selectedSample ? (
            <form onSubmit={handleRunQA} className="space-y-4">
              <div className="rounded-xl border border-border bg-muted/10 p-3.5 text-xs">
                <span className="font-bold text-foreground/80">Selected Payload Details:</span>
                <p className="text-muted-foreground mt-1">
                  ID: {selectedSample.id} &middot; Declared Payload: {selectedSample.estimated_volume}L ({selectedSample.oil_type})
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* FFA */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground/80">Acid Value (FFA %)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={ffa}
                    onChange={(e) => setFfa(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="e.g. 1.7"
                    className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary font-mono"
                  />
                </div>

                {/* Moisture */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground/80">Moisture Content (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={moisture}
                    onChange={(e) => setMoisture(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="e.g. 0.4"
                    className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary font-mono"
                  />
                </div>

                {/* Impurities */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground/80">Impurities Content (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={impurities}
                    onChange={(e) => setImpurities(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="e.g. 0.15"
                    className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Soap Test */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground/80">Soap Strip Test (Trace)</label>
                  <select
                    value={soapTest}
                    onChange={(e) => setSoapTest(e.target.value)}
                    className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none"
                  >
                    <option value="PASS">PASS (No detectable traces)</option>
                    <option value="FAIL">FAIL (Water-soluble soap detected)</option>
                  </select>
                </div>

                {/* Test Notes */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground/80">Lab Notes / Comments</label>
                  <input
                    type="text"
                    value={testNotes}
                    onChange={(e) => setTestNotes(e.target.value)}
                    placeholder="e.g. Clear color, faint odor, normal density..."
                    className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:opacity-90 disabled:opacity-50 shadow-md transition-all"
              >
                {isSubmitting ? "Submitting QA analysis..." : "Complete QA Lab Log"}
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-xl bg-muted/5">
              <FlaskConical className="h-8 w-8 text-slate-700 mb-2 animate-bounce" />
              <p className="text-xs text-muted-foreground">
                Select a container sample from the queue to start chemical analysis logs.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QALab;
