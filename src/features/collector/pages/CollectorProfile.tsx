import React, { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../app/store";
import {
  User,
  Truck,
  Map,
  BookOpen,
  ShieldAlert,
  FileText,
  Settings,
  Star,
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  Download,
  AlertTriangle,
  Upload,
  Eye,
  ToggleLeft,
  ToggleRight,
  Shield,
} from "lucide-react";
import { toast } from "sonner";

const CollectorProfile: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  // Settings states
  const [highContrast, setHighContrast] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState("english");

  // Dynamic documents from user object
  const documents = [
    {
      id: "dl",
      name: "Driver's License (DL)",
      number: user?.driving_license_number || user?.kyc_number || "Not Provided",
      expiry: user?.license_expiry ? new Date(user.license_expiry).toLocaleDateString() : "N/A",
      url: user?.driving_license_doc_url,
      status: user?.driving_license_number || user?.kyc_number ? "VERIFIED" : "PENDING",
    },
    {
      id: "rc",
      name: "Registration Certificate (RC)",
      number: user?.rc_number || "Not Provided",
      expiry: "N/A",
      url: user?.rc_doc_url,
      status: user?.rc_number ? "VERIFIED" : "PENDING",
    },
    {
      id: "vehicle",
      name: "Vehicle Plate Proof",
      number: user?.vehicle_number || "Not Provided",
      expiry: "N/A",
      url: user?.vehicle_doc_url,
      status: user?.vehicle_number ? "VERIFIED" : "PENDING",
    },
    {
      id: "insurance",
      name: "Commercial Vehicle Insurance",
      number: user?.insurance_number || "Not Provided",
      expiry: user?.insurance_expiry ? new Date(user.insurance_expiry).toLocaleDateString() : "N/A",
      url: user?.insurance_doc_url,
      status: user?.insurance_number ? "VERIFIED" : "PENDING",
    },
  ];

  // Mock Training Courses
  const trainingModules = [
    {
      id: 1,
      title: "FFA titration & moisture strip testing protocol",
      status: "COMPLETED",
      completionDate: "Jun 2, 2026",
      hasCertificate: true,
    },
    {
      id: 2,
      title: "Hazardous Materials Spill Containment (UCO)",
      status: "COMPLETED",
      completionDate: "Jan 14, 2026",
      hasCertificate: true,
    },
    {
      id: 3,
      title: "EV Scooter loading density & weight calibration",
      status: "PENDING",
      completionDate: "Required by Jul 15",
      hasCertificate: false,
    },
  ];

  // Mock Strikes Log
  const strikesCount = 0; // Set to 1 or 2 to show UI for active strikes
  const strikeLogs = [
    {
      id: 1,
      reason: "Unexcused pickup delay > 60m",
      date: "May 12, 2026",
      appealStatus: "RESOLVED_EXCUSED",
    },
  ];

  const handleDocumentUpload = (id: string) => {
    toast.info(`Triggering file chooser for ${id} upload...`);
  };

  const toggleHighContrast = () => {
    setHighContrast(!highContrast);
    toast.success(`High-contrast mode ${!highContrast ? "enabled" : "disabled"}`);
  };

  return (
    <div className={`flex flex-col gap-6 w-full max-w-3xl mx-auto p-1 ${highContrast ? "contrast-125" : ""}`}>
      {/* Profile Header Card */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute right-0 top-0 -mt-8 -mr-8 h-28 w-28 rounded-full bg-primary/10 blur-xl" />

        <div className="relative h-20 w-20 rounded-full border border-border/80 bg-muted flex items-center justify-center shrink-0 overflow-hidden">
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
          ) : (
            <User className="h-10 w-10 text-muted-foreground" />
          )}
        </div>

        <div className="text-center md:text-left flex-1 space-y-1.5">
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <h2 className="text-xl font-bold text-foreground">
              {user?.first_name} {user?.last_name || "Logistics Agent"}
            </h2>
            <span className="self-center md:self-auto rounded bg-primary/10 text-primary px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase">
              Collector Partner
            </span>
          </div>
          <p className="text-xs text-muted-foreground">Employee ID: ECL-COL-9904</p>
          
          {/* Header Stats info */}
          <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-xs pt-1">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-bold text-foreground">4.92 Rating</span>
            </div>
            <div className="h-3 w-px bg-border hidden sm:block" />
            <div className="flex items-center gap-1">
              <Truck className="h-4 w-4 text-primary" />
              <span className="font-bold text-foreground">240 Collections</span>
            </div>
            <div className="h-3 w-px bg-border hidden sm:block" />
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">Joined Jun 2025</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal details & Vehicle Section */}
        <div className="space-y-6">
          {/* Personal Details */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <User className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Personal Parameters
              </h3>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Mobile Phone:</span>
                <span className="font-bold text-foreground">{user?.phone || "+91 98765 43210"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Registered Email:</span>
                <span className="font-bold text-foreground">{user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Language Preference:</span>
                <span className="font-bold text-foreground">English / Tamil</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Emergency Contact:</span>
                <span className="font-bold text-red-500">+91 91102 91102 (SOS)</span>
              </div>
            </div>
          </div>

          {/* Vehicle Details */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <Truck className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Vehicle Specifications
              </h3>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Vehicle Type:</span>
                <span className="font-bold text-foreground">Heavy Loader EV Scooter</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Registration Plate:</span>
                <span className="font-mono font-bold text-foreground">{user?.vehicle_number || "TN-09-XY-8874"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Liters Capacity limit:</span>
                <span className="font-bold text-primary">300 Liters Max Capacity</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Insurance Validity:</span>
                <span className={`font-bold ${user?.insurance_expiry ? "text-emerald-500" : "text-amber-500"}`}>
                  {user?.insurance_expiry ? `Active (Expiry ${new Date(user.insurance_expiry).toLocaleDateString()})` : "Not Provided"}
                </span>
              </div>
            </div>
          </div>

          {/* Assigned Zones */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <Map className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Assigned Logistics Territory
              </h3>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-bold text-foreground">Chennai Central Zone (CHN-CTR)</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Coverage: T-Nagar, Nungambakkam, Cathedral Road</p>
                </div>
                <span className="rounded bg-emerald-500/10 text-emerald-500 px-2 py-0.5 text-[9px] font-bold border border-emerald-500/20">
                  Active Feed
                </span>
              </div>
              {/* Map Preview Placeholder */}
              <div className="relative h-28 rounded-lg overflow-hidden border border-border bg-[#121214] flex items-center justify-center">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:12px_12px]" />
                <span className="text-[10px] text-muted-foreground z-10">Coordinates Grid CHN-CTR-04</span>
              </div>
            </div>
          </div>
        </div>

        {/* Training, Documents, Strikes & Settings Section */}
        <div className="space-y-6">
          {/* Training Modules */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Training & Certifications
              </h3>
            </div>
            <div className="space-y-3">
              {trainingModules.map((module) => (
                <div key={module.id} className="border-b last:border-b-0 pb-3 last:pb-0 flex items-start justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-foreground">{module.title}</p>
                    <p className="text-[9px] text-muted-foreground flex items-center gap-1">
                      {module.status === "COMPLETED" ? (
                        <CheckCircle className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Clock className="h-3 w-3 text-amber-500" />
                      )}
                      <span>
                        {module.status} · {module.completionDate}
                      </span>
                    </p>
                  </div>
                  {module.hasCertificate && (
                    <button
                      onClick={() => alert("Downloading certificate PDF...")}
                      className="rounded p-1 text-primary hover:bg-muted"
                      title="Download Certificate"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  )}
                  {!module.hasCertificate && module.status === "PENDING" && (
                    <button
                      onClick={() => alert("Launching interactive training course module...")}
                      className="rounded bg-primary text-primary-foreground font-bold px-2 py-1 text-[9px] hover:opacity-95"
                    >
                      Start Course
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Compliance Strikes Locker */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <ShieldAlert className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Compliance Auditing (Strikes: {strikesCount}/3)
              </h3>
            </div>
            <div className="space-y-3 text-xs">
              {strikesCount === 0 ? (
                <div className="flex items-center gap-2 text-emerald-500 bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-lg">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-bold">Excellent Account Status</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      0 active strikes registered. Keep adhering to chemical safety protocols.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-red-500 bg-red-500/5 border border-red-500/10 p-3 rounded-lg">
                    <AlertTriangle className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="font-bold">Active Strikes Warning</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        Please review standard operating regulations. 3 strikes results in account suspension.
                      </p>
                    </div>
                  </div>
                  {strikeLogs.map((log) => (
                    <div key={log.id} className="border p-2.5 rounded-lg flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-foreground">{log.reason}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{log.date}</p>
                      </div>
                      <button
                        onClick={() => alert("Filing appeal case to Zone Manager...")}
                        className="text-primary font-bold hover:underline text-[10px]"
                      >
                        Appeal Case
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Documents Vault */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <FileText className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Document Locker
              </h3>
            </div>
            <div className="space-y-3 text-xs">
              {documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between border-b last:border-0 pb-2.5 last:pb-0">
                  <div>
                    <p className="font-semibold text-foreground">{doc.name}</p>
                    <p className="text-[9px] text-muted-foreground mt-0.5">
                      Number: <span className="font-mono text-foreground font-bold">{doc.number}</span> · Expiry: {doc.expiry}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded px-1.5 py-0.5 text-[8px] font-bold ${
                      doc.status === "VERIFIED" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                    }`}>
                      {doc.status}
                    </span>
                    {doc.url && (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded p-1 hover:bg-muted text-primary hover:text-primary/80"
                        title="View Document Scan"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => handleDocumentUpload(doc.id)}
                      className="rounded p-1 hover:bg-muted text-muted-foreground hover:text-foreground"
                      title="Upload New Version"
                    >
                      <Upload className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Profile Preferences */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <Settings className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Preferences & Settings
              </h3>
            </div>
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">High-Contrast Mode</span>
                <button onClick={toggleHighContrast} className="text-muted-foreground hover:text-foreground">
                  {highContrast ? (
                    <ToggleRight className="h-6 w-6 text-primary" />
                  ) : (
                    <ToggleLeft className="h-6 w-6 text-muted-foreground" />
                  )}
                </button>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">Push Notifications Dispatch Alerts</span>
                <button
                  onClick={() => setPushNotifications(!pushNotifications)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {pushNotifications ? (
                    <ToggleRight className="h-6 w-6 text-primary" />
                  ) : (
                    <ToggleLeft className="h-6 w-6 text-muted-foreground" />
                  )}
                </button>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">System Language</span>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="rounded border border-border bg-background px-2 py-1 focus:outline-none"
                >
                  <option value="english">English (US)</option>
                  <option value="tamil">Tamil (தமிழ்)</option>
                  <option value="hindi">Hindi (हिंदी)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollectorProfile;
