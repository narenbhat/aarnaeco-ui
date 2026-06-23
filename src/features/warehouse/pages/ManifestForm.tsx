import React, { useState, useRef, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { useGetTanksQuery } from "../../../services/api/tankApi";
import { useCreateManifestMutation } from "../../../services/api/warehouseApi";
import { FileText, Signature, CheckSquare, Send, Download, RefreshCw, X, AlertTriangle } from "lucide-react";

const ManifestForm: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const lotIdParam = searchParams.get("lotId") || "";
  const volumeParam = searchParams.get("volume") || "";
  const gradeParam = searchParams.get("grade") || "GRADE_A";

  const { data: tanksResponse } = useGetTanksQuery();
  const tanks = tanksResponse?.data || [];

  const [createManifest, { isLoading: isSubmitting }] = useCreateManifestMutation();

  // Form states
  const [destinationCompany, setDestinationCompany] = useState("Neste Biofuels India");
  const [destinationAddress, setDestinationAddress] = useState("Industrial Estate Sector 5, Ennore, Chennai");
  const [grade, setGrade] = useState(gradeParam);
  const [volumeLiters, setVolumeLiters] = useState<number | "">(volumeParam ? Number(volumeParam) : "");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverLicense, setDriverLicense] = useState("");
  const [sealNumber, setSealNumber] = useState("");
  const [tankId, setTankId] = useState("");

  // Canvas Signature pad states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);
  const [manifestNumber, setManifestNumber] = useState<string | null>(null);

  // Set first matching grade tank as default target
  useEffect(() => {
    if (tanks.length > 0 && grade) {
      const matchingTank = tanks.find((t) => t.grade === grade);
      if (matchingTank) setTankId(matchingTank.id);
    }
  }, [tanks, grade]);

  // Canvas Drawing Methods
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";

    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
    setHasSigned(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (volumeLiters === "") return;
    if (!tankId) {
      alert("Please select target tank silo source");
      return;
    }
    if (!hasSigned) {
      alert("Please supply digital signature verification on the pad block.");
      return;
    }

    try {
      const res = await createManifest({
        destination_company: destinationCompany,
        destination_address: destinationAddress,
        grade: grade,
        volume_liters: Number(volumeLiters),
        vehicle_number: vehicleNumber,
        driver_name: driverName,
        driver_license: driverLicense,
        seal_number: sealNumber,
        tank_id: tankId,
      }).unwrap();

      setManifestNumber(res.data || `M-Form10-${Date.now()}`);
      alert("Form 10 Manifest successfully registered!");
    } catch (err: any) {
      console.error("Failed to generate manifest:", err);
      alert("Failed to submit manifest: " + (err?.data?.message || err.message));
    }
  };

  // Share manifest triggers
  const triggerWhatsApp = () => {
    if (!manifestNumber) return;
    const text = `EcoLoop Form 10 Manifest Registered!\nManifest No: ${manifestNumber}\nDriver: ${driverName}\nVehicle: ${vehicleNumber}\nSeal No: ${sealNumber}\nVolume: ${volumeLiters} L`;
    const encodedText = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encodedText}`, "_blank");
  };

  const triggerPDFMock = () => {
    alert("Mock PDF Manifest (Form 10) downloaded successfully onto local device storage!");
  };

  const selectedTank = tanks.find((t) => t.id === tankId);

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Form 10 Manifest Generator</h1>
        <p className="text-xs text-muted-foreground">
          Establish regulatory hazardous cargo manifest compliance logs (Seal details, Driver validation, and Digital Signature stamps).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Destination Company */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Destination Recycler Company</label>
                <input
                  type="text"
                  value={destinationCompany}
                  onChange={(e) => setDestinationCompany(e.target.value)}
                  required
                  placeholder="e.g. Neste Biofuels India"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              {/* Seal Number */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Lock Seal Number</label>
                <input
                  type="text"
                  value={sealNumber}
                  onChange={(e) => setSealNumber(e.target.value)}
                  required
                  placeholder="e.g. SEAL-938210"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Destination Address */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-foreground/80">Destination Address</label>
              <textarea
                value={destinationAddress}
                onChange={(e) => setDestinationAddress(e.target.value)}
                required
                rows={2}
                placeholder="Enter complete facility destination..."
                className="w-full bg-muted/30 border border-border rounded-xl p-2.5 text-xs text-foreground focus:outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Grade */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">UCO Grade</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                >
                  <option value="GRADE_A">Grade A</option>
                  <option value="GRADE_B">Grade B</option>
                  <option value="GRADE_C">Grade C</option>
                </select>
              </div>

              {/* Volume */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Volume (Liters)</label>
                <input
                  type="number"
                  value={volumeLiters}
                  onChange={(e) => setVolumeLiters(e.target.value === "" ? "" : Number(e.target.value))}
                  required
                  placeholder="e.g. 5000"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              {/* Source Tank */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Source Tank Silo</label>
                <select
                  value={tankId}
                  onChange={(e) => setTankId(e.target.value)}
                  required
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                >
                  <option value="">-- Choose Silo Tank --</option>
                  {tanks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} (Vol: {t.current_volume}L / {t.capacity}L)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Tank Capacity Alert */}
            {selectedTank && volumeLiters !== "" && selectedTank.current_volume < Number(volumeLiters) && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 flex gap-2 text-xs text-red-400">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Insufficient Inventory in Silo</p>
                  <p className="text-[10px] opacity-80 mt-0.5">
                    The requested volume ({volumeLiters}L) exceeds the current physical silo volume ({selectedTank.current_volume}L).
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Vehicle Number */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Vehicle Plate Number</label>
                <input
                  type="text"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  required
                  placeholder="e.g. TN-09-BZ-9482"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              {/* Driver Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Driver Name</label>
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  required
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              {/* Driver License */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground/80">Commercial License No.</label>
                <input
                  type="text"
                  value={driverLicense}
                  onChange={(e) => setDriverLicense(e.target.value)}
                  required
                  placeholder="e.g. DL-142010294"
                  className="w-full bg-muted/30 border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Signature Pad Block */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-foreground/80 flex items-center gap-1.5">
                  <Signature className="h-4 w-4 text-primary" /> Digital Signature Block
                </label>
                {hasSigned && (
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="text-[10px] text-red-500 font-bold hover:underline"
                  >
                    Clear Sign
                  </button>
                )}
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-1">
                <canvas
                  ref={canvasRef}
                  width={600}
                  height={150}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  className="w-full h-[150px] bg-card rounded-lg cursor-crosshair border border-slate-900"
                />
              </div>
              <p className="text-[9px] text-muted-foreground text-center">
                Draw signature directly inside the digital canvas block for regulatory Form 10 manifest stamp.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !hasSigned || (selectedTank && volumeLiters !== "" && selectedTank.current_volume < Number(volumeLiters))}
              className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:opacity-90 transition-all shadow-md disabled:opacity-50"
            >
              {isSubmitting ? "Generating Form 10 Manifest..." : "Sign & Create Outbound Manifest"}
            </button>
          </form>
        </div>

        {/* Right Info / Share Panel */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-200">Manifest Summary</h3>

            {manifestNumber ? (
              <div className="space-y-4 text-xs">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                    <CheckSquare className="h-4 w-4" /> Manifest Signed
                  </div>
                  <p className="font-mono text-[11px] text-foreground/80">No: {manifestNumber}</p>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={triggerWhatsApp}
                    className="w-full py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold flex items-center justify-center gap-1.5"
                  >
                    <Send className="h-4 w-4" /> Share on WhatsApp
                  </button>
                  <button
                    onClick={triggerPDFMock}
                    className="w-full py-2 rounded-xl border border-border bg-muted/30 hover:bg-slate-800 text-foreground font-bold flex items-center justify-center gap-1.5"
                  >
                    <Download className="h-4 w-4" /> Download PDF Manifest
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Provide destination facilities, driver details, and signature to activate hazardous shipment clearances and download physical receipt copies.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManifestForm;
