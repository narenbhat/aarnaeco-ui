import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { useGetPickupsQuery } from "../../../services/api/pickupApi";
import { useGetTanksQuery } from "../../../services/api/tankApi";
import { useWeighInMutation, useRejectDeliveryMutation } from "../../../services/api/warehouseApi";
import { Scale, AlertTriangle, UploadCloud, TestTube, CheckCircle, FileText, X } from "lucide-react";

const WeighIn: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const pickupIdParam = searchParams.get("pickupId") || "";

  // Queries & Mutations
  const { data: pickupsResponse } = useGetPickupsQuery({});
  const pickups = pickupsResponse?.data || [];

  const { data: tanksResponse } = useGetTanksQuery();
  const tanks = tanksResponse?.data || [];

  const [weighIn, { isLoading: isSubmitting }] = useWeighInMutation();
  const [rejectDelivery] = useRejectDeliveryMutation();

  // State Variables
  const [selectedPickupId, setSelectedPickupId] = useState(pickupIdParam);
  const [scaleReading, setScaleReading] = useState<number | "">("");
  const [selectedTankId, setSelectedTankId] = useState("");
  const [scalePhoto, setScalePhoto] = useState<string | null>(null);
  
  // QA Spot Check States
  const [isSpotChecked, setIsSpotChecked] = useState(false);
  const [ffa, setFfa] = useState<number | "">("");
  const [moisture, setMoisture] = useState<number | "">("");
  const [calculatedGrade, setCalculatedGrade] = useState("GRADE_A");
  
  // Rejection Dialog states
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [disposition, setDisposition] = useState("RETURN_TO_COLLECTOR");

  const queueItems = pickups.filter((p) => p.status === "COLLECTED" || p.status === "ASSIGNED" || p.status === "EN_ROUTE");
  const selectedPickup = pickups.find((p) => p.id === selectedPickupId);

  // Auto-fill form if pickup ID parameter changes
  useEffect(() => {
    if (pickupIdParam) {
      setSelectedPickupId(pickupIdParam);
    }
  }, [pickupIdParam]);

  // RNG for QA Spot Check (approx 20% chance based on UUID value)
  useEffect(() => {
    if (selectedPickupId) {
      const cleanId = selectedPickupId.replace(/-/g, "");
      const hexValue = parseInt(cleanId.substring(0, 4), 16);
      const shouldTrigger = hexValue % 5 === 0;
      setIsSpotChecked(shouldTrigger);
      if (!shouldTrigger) {
        setFfa("");
        setMoisture("");
        setCalculatedGrade("GRADE_A");
      }
    }
  }, [selectedPickupId]);

  // Auto calculate grade if FFA and Moisture are input
  useEffect(() => {
    if (isSpotChecked && typeof ffa === "number" && typeof moisture === "number") {
      if (ffa > 5 || moisture > 1.5) {
        setCalculatedGrade("REJECT");
      } else if (ffa >= 2 || moisture >= 0.5) {
        setCalculatedGrade("GRADE_B");
      } else {
        setCalculatedGrade("GRADE_A");
      }
    } else {
      setCalculatedGrade("GRADE_A");
    }
  }, [ffa, moisture, isSpotChecked]);

  const expectedVolume = selectedPickup
    ? selectedPickup.actual_volume || selectedPickup.estimated_volume
    : 0;

  const discrepancyPct =
    scaleReading && expectedVolume
      ? (Math.abs(Number(scaleReading) - expectedVolume) / expectedVolume) * 100
      : 0;

  const isDiscrepancyFlagged = discrepancyPct > 5.0;

  const handlePhotoUpload = () => {
    // Mock image upload
    setScalePhoto("https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=500&q=80");
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPickupId) return;
    if (scaleReading === "") return;
    if (!selectedTankId && calculatedGrade !== "REJECT") {
      alert("Please select a target storage tank silo");
      return;
    }
    if (isDiscrepancyFlagged && !scalePhoto) {
      alert("Due to a volume discrepancy exceeding 5%, scale photo evidence is required to submit.");
      return;
    }

    if (calculatedGrade === "REJECT") {
      setIsRejectOpen(true);
      return;
    }

    try {
      await weighIn({
        pickup_request_id: selectedPickupId,
        scale_reading: Number(scaleReading),
        scale_photo_url: scalePhoto || "",
        is_qa_spot_checked: isSpotChecked,
        ffa: ffa !== "" ? Number(ffa) : undefined,
        moisture: moisture !== "" ? Number(moisture) : undefined,
        grade: calculatedGrade,
        tank_id: selectedTankId,
      }).unwrap();

      alert("Weigh-in processed successfully! Storage silo capacity updated.");
      navigate("/inbound/queue");
    } catch (err) {
      console.error("Failed to save weigh-in:", err);
      alert("Failed to submit weigh-in. Please try again.");
    }
  };

  const handleRejectConfirm = async () => {
    if (!selectedPickupId) return;
    try {
      // Create first a flagged weigh-in log, then log rejection
      const res = await weighIn({
        pickup_request_id: selectedPickupId,
        scale_reading: scaleReading !== "" ? Number(scaleReading) : 0,
        scale_photo_url: scalePhoto || "",
        is_qa_spot_checked: isSpotChecked,
        ffa: ffa !== "" ? Number(ffa) : undefined,
        moisture: moisture !== "" ? Number(moisture) : undefined,
        grade: "REJECT",
      }).unwrap();

      // Log delivery rejection inside RejectionLog
      await rejectDelivery({
        inbound_id: selectedPickupId, // fallback uuid or log uuid
        collector_id: selectedPickup?.collector_id || selectedPickup?.donor_id || "",
        ffa: ffa !== "" ? Number(ffa) : 0.0,
        moisture: moisture !== "" ? Number(moisture) : 0.0,
        contaminants: rejectReason || "High FFA / Contaminated sample",
        photo_evidence_url: scalePhoto || "",
        disposition: disposition,
      }).unwrap();

      alert("Weigh-in logged as REJECTED. Material redirected according to disposal logs.");
      setIsRejectOpen(false);
      navigate("/inbound/queue");
    } catch (err) {
      console.error("Failed to reject delivery:", err);
      alert("Error submitting rejection details.");
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Process Scale Weigh-In</h1>
        <p className="text-xs text-muted-foreground">
          Calibrate incoming collector volumes, log photo logs, and evaluate FFA/moisture levels.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form Panel */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm lg:col-span-2">
          <form onSubmit={handleFormSubmit} className="space-y-4">
            {/* Selection Dropdown */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground/80">Select Collector Delivery</label>
              <select
                value={selectedPickupId}
                onChange={(e) => setSelectedPickupId(e.target.value)}
                disabled={!!pickupIdParam}
                className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary disabled:opacity-50"
              >
                <option value="">-- Choose incoming shipment --</option>
                {queueItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.collector
                      ? `${item.collector.first_name} ${item.collector.last_name}`
                      : `Donor: ${item.donor?.first_name || "Self"}`} (Expected: {item.estimated_volume}L)
                  </option>
                ))}
              </select>
            </div>

            {selectedPickup && (
              <>
                {/* Expected volume display */}
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="text-muted-foreground font-semibold">Collector-Declared Volume:</span>
                    <p className="text-lg font-bold text-primary mt-0.5">{expectedVolume} Liters</p>
                  </div>
                  <div className="text-right">
                    <span className="text-muted-foreground font-semibold">Oil Type:</span>
                    <p className="text-sm font-bold mt-0.5 text-foreground">{selectedPickup.oil_type}</p>
                  </div>
                </div>

                {/* Physical scale input */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground/80">Actual Physical Scale Volume (Liters)</label>
                  <input
                    type="number"
                    value={scaleReading}
                    onChange={(e) => setScaleReading(e.target.value === "" ? "" : Number(e.target.value))}
                    required
                    placeholder="Enter scale volume reading..."
                    className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2.5 text-xs text-foreground placeholder-muted-foreground/50 focus:outline-none focus:border-primary transition-all font-bold"
                  />
                </div>

                {/* Discrepancy Warnings & Photos */}
                {scaleReading !== "" && (
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Variance:</span>
                      <span className={isDiscrepancyFlagged ? "text-red-500 animate-pulse" : "text-emerald-500"}>
                        {isDiscrepancyFlagged ? "⚠️ " : "✓ "}
                        {Math.abs(Number(scaleReading) - expectedVolume).toFixed(1)} L diff ({discrepancyPct.toFixed(1)}%)
                      </span>
                    </div>

                    {isDiscrepancyFlagged && (
                      <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 flex gap-2 text-xs text-red-400">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Scale Discrepancy Detected ({discrepancyPct.toFixed(1)}% variance)</p>
                          <p className="text-[10px] opacity-80 mt-0.5">
                            Volume variance exceeds the 5% system tolerance. Scale photo verification is required.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Scale Photo Uploader */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-foreground/80">
                        Scale Readout Photo {isDiscrepancyFlagged && <span className="text-red-500">*</span>}
                      </label>
                      <div
                        onClick={handlePhotoUpload}
                        className="border border-dashed border-border bg-muted/10 hover:bg-muted/30 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all gap-1.5"
                      >
                        {scalePhoto ? (
                          <>
                            <CheckCircle className="h-8 w-8 text-emerald-500" />
                            <p className="text-xs font-bold text-foreground">scale_reading_evidence.png uploaded</p>
                            <p className="text-[10px] text-muted-foreground">Click to upload another capture</p>
                          </>
                        ) : (
                          <>
                            <UploadCloud className="h-8 w-8 text-muted-foreground/80" />
                            <p className="text-xs font-bold">Upload Scale Reading Photo</p>
                            <p className="text-[10px] text-muted-foreground">Drag and drop or click to camera logs</p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Target Silo Dropdown */}
                {calculatedGrade !== "REJECT" && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-foreground/80">Target Storage Silo</label>
                    <select
                      value={selectedTankId}
                      onChange={(e) => setSelectedTankId(e.target.value)}
                      required
                      className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary"
                    >
                      <option value="">-- Choose target tank --</option>
                      {tanks.map((tank) => (
                        <option key={tank.id} value={tank.id}>
                          {tank.name} ({tank.grade.replace("GRADE_", "Grade ")}) - Space Available: {tank.capacity - tank.current_volume}L
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Submit Action */}
                <button
                  type="submit"
                  disabled={isSubmitting || (isDiscrepancyFlagged && !scalePhoto)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-md transition-all ${
                    calculatedGrade === "REJECT"
                      ? "bg-red-600 text-white hover:bg-red-500"
                      : "bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50"
                  }`}
                >
                  {isSubmitting
                    ? "Saving weigh-in transaction..."
                    : calculatedGrade === "REJECT"
                      ? "Trigger QA Rejection Flow"
                      : "Submit & Complete Weigh-in"}
                </button>
              </>
            )}
          </form>
        </div>

        {/* Right Info and QA Lab Panel */}
        <div className="space-y-6">
          {/* Instructions Box */}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm text-xs">
            <h3 className="font-bold mb-2 text-slate-200">Scale Standards</h3>
            <ul className="list-disc pl-4 space-y-1.5 text-muted-foreground text-[11px]">
              <li>Physical scale weights must be logged in Liters using the density scale conversion.</li>
              <li>A random 20% spot check criteria is evaluated on collector check-ins.</li>
              <li>Tanks cannot exceed maximum physical capacity ceilings.</li>
            </ul>
          </div>

          {/* QA Spot-check Box */}
          {selectedPickup && (
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <TestTube className="h-5 w-5 text-purple-400" />
                  <span className="text-xs font-bold text-slate-200">QA Spot Check</span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                    isSpotChecked
                      ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                      : "bg-muted/30 text-muted-foreground border border-border"
                  }`}
                >
                  {isSpotChecked ? "REQUIRED" : "OPTIONAL"}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {isSpotChecked ? (
                  <p className="text-[11px] text-purple-300">
                    ⚠️ Random 20% Spot Check triggered for this delivery. Enter FFA and moisture percentages below.
                  </p>
                ) : (
                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      This delivery was not selected for random testing. You can manually perform a QA check by checking the box.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsSpotChecked(true)}
                      className="mt-2 text-[10px] text-purple-400 font-bold hover:underline"
                    >
                      + Perform Ad-Hoc Spot Check
                    </button>
                  </div>
                )}

                {isSpotChecked && (
                  <div className="space-y-3.5 mt-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground">FFA (%)</label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="e.g. 1.85"
                          value={ffa}
                          onChange={(e) => setFfa(e.target.value === "" ? "" : Number(e.target.value))}
                          className="w-full bg-muted/30 border border-border rounded-lg p-1.5 text-xs text-foreground focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground">Moisture (%)</label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="e.g. 0.35"
                          value={moisture}
                          onChange={(e) => setMoisture(e.target.value === "" ? "" : Number(e.target.value))}
                          className="w-full bg-muted/30 border border-border rounded-lg p-1.5 text-xs text-foreground focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="rounded-lg bg-muted/30 border p-2 text-[10px]">
                      <div className="flex justify-between font-bold">
                        <span>Calculated Grade:</span>
                        <span
                          className={
                            calculatedGrade === "REJECT"
                              ? "text-red-500"
                              : calculatedGrade === "GRADE_B"
                                ? "text-blue-400"
                                : "text-emerald-500"
                          }
                        >
                          {calculatedGrade === "REJECT"
                            ? "REJECTED (Contaminated)"
                            : calculatedGrade.replace("GRADE_", "Grade ")}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* REJECTION FLOW DIALOG */}
      {isRejectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl space-y-4 relative">
            <button
              onClick={() => setIsRejectOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 hover:bg-muted/30 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-red-500">
              <AlertTriangle className="h-6 w-6" />
              <h2 className="text-sm font-bold tracking-tight">Discharge Quality Rejection</h2>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              This shipment contains a grade mismatch or high FFA/moisture levels ({ffa}% FFA, {moisture}% moisture). Please specify disposition and write-off parameters.
            </p>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-muted-foreground">Contaminants & Notes</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. High FFA, soap residue detected, water dilution..."
                  rows={3}
                  className="w-full bg-muted/30 border border-border rounded-xl p-2 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-muted-foreground">Disposition Plan</label>
                <select
                  value={disposition}
                  onChange={(e) => setDisposition(e.target.value)}
                  className="w-full bg-muted/30 border border-border rounded-xl p-2 focus:outline-none"
                >
                  <option value="RETURN_TO_COLLECTOR">Return to Collector (Write-off)</option>
                  <option value="QUARANTINE_TANK">Isolate in Quarantine Silo</option>
                  <option value="WASTE_DISPOSAL">Dispose as Hazardous waste</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs font-bold pt-2">
              <button
                onClick={() => setIsRejectOpen(false)}
                className="rounded-xl border border-border bg-muted/30 px-4 py-2 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectConfirm}
                className="rounded-xl bg-red-600 px-4 py-2 text-white hover:bg-red-500"
              >
                Log Rejection Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeighIn;
