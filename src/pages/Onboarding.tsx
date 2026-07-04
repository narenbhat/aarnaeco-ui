import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { RootState } from "../app/store";
import { logout, updateUser } from "../app/store/authSlice";
import { useUpdateUserMutation } from "../services/api/userApi";
import { useGetZoneConfigQuery } from "../services/api/zoneApi";
import LocationSelectorMap from "../components/common/LocationSelectorMap";
import {
  Video,
  FileCheck,
  CreditCard,
  Rocket,
  ArrowRight,
  LogOut,
  User as UserIcon,
  MapPin,
  ClipboardList,
  Building,
  Check,
  Truck,
  Bell,
  Calendar,
  ShieldCheck,
  Compass,
} from "lucide-react";
import { toast } from "sonner";

const Onboarding: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [updateUserAPI, { isLoading: isSubmitting }] = useUpdateUserMutation();
  const { data: zonesResponse } = useGetZoneConfigQuery();
  const zones = zonesResponse?.data || [];

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    phone: "",
    businessName: "",
    address: "",
    state: "Tamil Nadu",
    district: "Chennai",
    city: "Adyar",
    pincode: "",
    kycType: "FSSAI",
    kycNumber: "",
    payoutType: "UPI",
    payoutAddress: "",
    latitude: 13.0012,
    longitude: 80.2565,
    
    // Role-specific extensions
    zoneId: "",
    safetyChecked: false,
    capacity: "1000",
    license_expiry: "",
    insurance_expiry: "",
    notificationsEnabled: true,
  });

  const roles = user?.roles || [];
  const primaryRole = roles.includes("DONOR")
    ? "DONOR"
    : roles.includes("RECYCLER")
    ? "RECYCLER"
    : roles.includes("WAREHOUSE_ADMIN")
    ? "WAREHOUSE_ADMIN"
    : roles.includes("ZONE_MANAGER")
    ? "ZONE_MANAGER"
    : roles.includes("COLLECTOR")
    ? "COLLECTOR"
    : "DONOR";

  const getSteps = () => {
    switch (primaryRole) {
      case "DONOR":
        return ["video", "profile", "kyc", "payout", "complete"];
      case "WAREHOUSE_ADMIN":
        return ["video", "facility", "safety", "complete"];
      case "RECYCLER":
        return ["video", "corporate", "spcb", "billing", "complete"];
      case "ZONE_MANAGER":
        return ["video", "territory", "notifications", "complete"];
      case "COLLECTOR":
        return ["video", "driver_profile", "driver_kyc", "complete"];
      default:
        return ["video", "profile", "kyc", "payout", "complete"];
    }
  };

  const steps = getSteps();
  const activeStep = steps[step - 1];

  // Pre-populate existing user details
  useEffect(() => {
    if (user) {
      const allowedRoles = ["DONOR", "WAREHOUSE_ADMIN", "RECYCLER", "ZONE_MANAGER", "COLLECTOR"];
      const userRoles = user.roles || [];
      const hasOnboardingRole = userRoles.some((r) => allowedRoles.includes(r));
      if (!hasOnboardingRole) {
        navigate("/dashboard");
        return;
      }

      setFormData((prev) => ({
        ...prev,
        phone: user.phone || "",
        businessName: user.first_name || "",
        address: user.address || "",
        state: user.state || "Tamil Nadu",
        district: user.district || "Chennai",
        city: user.city || "Adyar",
        pincode: user.pincode || "",
        kycType: user.kyc_type || (primaryRole === "RECYCLER" ? "PCB" : primaryRole === "COLLECTOR" ? "DL" : "FSSAI"),
        kycNumber: user.kyc_number || "",
        payoutType: user.payout_type || (primaryRole === "RECYCLER" ? "BANK" : "UPI"),
        payoutAddress: user.payout_address || "",
        latitude: user.current_latitude || 13.0012,
        longitude: user.current_longitude || 80.2565,
        zoneId: user.zone_ids && user.zone_ids.length > 0 ? user.zone_ids[0] : "",
      }));
    }
  }, [user, navigate, primaryRole]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const handleNext = () => {
    if (activeStep === "profile") {
      if (!formData.phone || formData.phone.trim().length < 10) {
        toast.error("Phone number is required and must be at least 10 characters long");
        return;
      }
      if (!formData.businessName.trim()) {
        toast.error("Outlet / Establishment Name is required");
        return;
      }
      if (!formData.address.trim()) {
        toast.error("Street Address is required");
        return;
      }
      if (!formData.district.trim()) {
        toast.error("District is required");
        return;
      }
      if (!formData.city.trim()) {
        toast.error("City / Village is required");
        return;
      }
      if (!formData.pincode.trim() || formData.pincode.length !== 6) {
        toast.error("Pincode must be exactly 6 digits");
        return;
      }
    }

    if (activeStep === "kyc") {
      if (!formData.kycNumber.trim()) {
        toast.error("Registration Number is required");
        return;
      }
    }

    if (activeStep === "corporate") {
      if (!formData.businessName.trim()) {
        toast.error("Company Name is required");
        return;
      }
      if (!formData.kycNumber.trim()) {
        toast.error("GST Registration Number is required");
        return;
      }
      if (!formData.capacity.trim() || Number(formData.capacity) <= 0) {
        toast.error("Monthly capacity must be a valid positive number");
        return;
      }
    }

    if (activeStep === "spcb") {
      if (!formData.kycNumber.trim()) {
        toast.error("SPCB License Number is required");
        return;
      }
    }

    if (activeStep === "driver_profile") {
      if (!formData.phone || formData.phone.trim().length < 10) {
        toast.error("Phone number is required and must be at least 10 characters long");
        return;
      }
      if (!formData.address.trim()) {
        toast.error("Permanent Address is required");
        return;
      }
      if (!formData.pincode.trim() || formData.pincode.length !== 6) {
        toast.error("Pincode must be exactly 6 digits");
        return;
      }
    }

    if (activeStep === "driver_kyc") {
      if (!formData.kycNumber.trim()) {
        toast.error("Driver License (DL) Number is required");
        return;
      }
      if (!formData.license_expiry) {
        toast.error("License Expiry Date is required");
        return;
      }
      if (!formData.insurance_expiry) {
        toast.error("Vehicle Insurance Expiry Date is required");
        return;
      }
    }

    if (activeStep === "facility") {
      if (!formData.zoneId) {
        toast.error("Please select your assigned facility zone");
        return;
      }
    }

    if (activeStep === "safety") {
      if (!formData.safetyChecked) {
        toast.error("You must accept the safety protocols");
        return;
      }
    }

    if (activeStep === "territory") {
      if (!formData.state.trim() || !formData.district.trim() || !formData.city.trim()) {
        toast.error("All territory boundary details are required");
        return;
      }
    }

    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const getSavePayload = () => {
    const data: any = {
      is_onboarded: true,
      is_verified: true,
      phone: formData.phone,
    };

    if (primaryRole === "DONOR") {
      data.first_name = formData.businessName;
      data.state = formData.state;
      data.district = formData.district;
      data.city = formData.city;
      data.pincode = formData.pincode;
      data.address = formData.address;
      data.kyc_type = formData.kycType;
      data.kyc_number = formData.kycNumber;
      data.payout_type = formData.payoutType;
      data.payout_address = formData.payoutAddress;
      data.current_latitude = formData.latitude;
      data.current_longitude = formData.longitude;
    } else if (primaryRole === "WAREHOUSE_ADMIN") {
      data.first_name = user?.first_name || "Warehouse Admin";
      data.zone_ids = [formData.zoneId];
    } else if (primaryRole === "RECYCLER") {
      data.first_name = formData.businessName;
      data.kyc_type = "PCB";
      data.kyc_number = formData.kycNumber;
      data.payout_type = "BILLING_ESCROW";
      data.payout_address = formData.payoutAddress;
      data.address = formData.address;
    } else if (primaryRole === "ZONE_MANAGER") {
      data.first_name = user?.first_name || "Zone Manager";
      data.state = formData.state;
      data.district = formData.district;
      data.city = formData.city;
      data.pincode = formData.pincode;
    } else if (primaryRole === "COLLECTOR") {
      data.first_name = user?.first_name || "Collector Agent";
      data.address = formData.address;
      data.pincode = formData.pincode;
      data.kyc_type = "DL";
      data.kyc_number = formData.kycNumber;
      if (formData.license_expiry) {
        data.license_expiry = new Date(formData.license_expiry).toISOString();
      }
      if (formData.insurance_expiry) {
        data.insurance_expiry = new Date(formData.insurance_expiry).toISOString();
      }
    }

    return data;
  };

  const handleSaveAndNext = async () => {
    if (!user) return;
    try {
      const payload = getSavePayload();
      await updateUserAPI({
        id: user.id,
        data: payload,
      }).unwrap();

      const updatedUser = {
        ...user,
        ...payload,
      };
      dispatch(updateUser(updatedUser));
      setStep(steps.length); // transition to final complete screen
    } catch (err) {
      console.error("Failed to save onboarding progress:", err);
      setStep(steps.length);
    }
  };

  const getRedirectRoute = () => {
    switch (primaryRole) {
      case "RECYCLER":
        return "/auctions";
      case "WAREHOUSE_ADMIN":
        return "/tanks";
      default:
        return "/dashboard";
    }
  };

  const handleCompleteOnboarding = (targetRoute: string) => {
    navigate(targetRoute);
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-emerald-600/5 blur-[128px] pointer-events-none" />
      
      <div className="w-full max-w-xl bg-slate-900/40 border border-slate-800 backdrop-blur-xl rounded-2xl p-6 shadow-2xl relative z-10 flex flex-col gap-6">
        
        {/* Header with Steps Tracker */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">Setup Your Account</h1>
            <p className="text-[11px] text-slate-400">Step {step} of {steps.length} · {primaryRole.replace("_", " ")}</p>
          </div>
          
          {/* Progress Indicator */}
          <div className="flex items-center gap-2">
            {steps.map((_, sIdx) => (
              <div
                key={sIdx}
                className={`h-2 w-8 rounded-full transition-all duration-300 ${
                  sIdx < step ? "bg-primary" : "bg-slate-800"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Video Step */}
        {activeStep === "video" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <Video className="h-4.5 w-4.5" />
              <span>Welcome to EcoLoop Circular Economy</span>
            </div>
            
            <p className="text-slate-300 leading-relaxed">
              We convert cooking oil waste into clean Sustainable Aviation Fuel (SAF) and biodiesel. Before we begin, watch this quick safety briefing on storing and handling Used Cooking Oil (UCO).
            </p>

            <div className="h-48 rounded-xl border border-slate-800 bg-slate-950 flex flex-col items-center justify-center gap-3 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent z-0" />
              <Video className="h-10 w-10 text-primary z-10" />
              <span className="font-semibold text-slate-400 z-10">EcoLoop Onboarding Video (0:30)</span>
              <button
                type="button"
                className="rounded-lg bg-primary/20 text-primary border border-primary/30 px-3 py-1 text-[10px] font-bold z-10 cursor-pointer"
              >
                Watch Briefing
              </button>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* PROFILE step (Donor Outlet Profile) */}
        {activeStep === "profile" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <MapPin className="h-4.5 w-4.5" />
              <span>Business Address & Details</span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Outlet / Establishment Name</label>
                <input
                  type="text"
                  placeholder="e.g. Green Grill Cafe"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Phone Number</label>
                <input
                  type="text"
                  placeholder="e.g. +91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Street Address & Landmark</label>
                <input
                  type="text"
                  placeholder="e.g. 12 Main St, Opp Central Library"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">State</label>
                  <select
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white cursor-pointer"
                  >
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Telangana">Telangana</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">District</label>
                  <input
                    type="text"
                    placeholder="e.g. Chennai"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">City / Village</label>
                  <input
                    type="text"
                    placeholder="e.g. Adyar"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">Pincode (6 digits)</label>
                  <input
                    type="text"
                    placeholder="e.g. 600020"
                    maxLength={6}
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, "") })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5 border-t border-slate-800 pt-3 mt-1">
                <label className="font-semibold text-slate-300">Search & Pin Business Location</label>
                <LocationSelectorMap
                  latitude={formData.latitude}
                  longitude={formData.longitude}
                  onChange={(lat, lng) => {
                    setFormData((prev) => ({
                      ...prev,
                      latitude: lat,
                      longitude: lng,
                    }));
                  }}
                  height="180px"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleBack}
                className="text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* KYC step (Donor Document) */}
        {activeStep === "kyc" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <FileCheck className="h-4.5 w-4.5" />
              <span>KYC Document Vault</span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">License Authority</label>
                  <select
                    value={formData.kycType}
                    onChange={(e) => setFormData({ ...formData, kycType: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white cursor-pointer"
                  >
                    <option value="FSSAI">FSSAI RUCO Registration</option>
                    <option value="GST">GST Identification</option>
                    <option value="PCB">SPCB Waste Oil License</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">Registration Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 14269850400012"
                    value={formData.kycNumber}
                    onChange={(e) => setFormData({ ...formData, kycNumber: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
              </div>

              <div className="h-32 rounded-xl border border-dashed border-slate-800 bg-slate-950/20 flex flex-col items-center justify-center gap-2 text-center p-4">
                <ClipboardList className="h-8 w-8 text-slate-500" />
                <span className="font-medium text-slate-400">Upload Certificate PDF</span>
                <span className="text-[10px] text-slate-600">Drag and drop file here, max size 5MB</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleBack}
                className="text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* PAYOUT step (Donor Finance) */}
        {activeStep === "payout" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <CreditCard className="h-4.5 w-4.5" />
              <span>Configure Instant Payouts</span>
            </div>

            <p className="text-slate-300 leading-relaxed">
              We process UPI transfers immediately upon collection confirmations. Enter your payout details below.
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Payout Method</label>
                <select
                  value={formData.payoutType}
                  onChange={(e) => setFormData({ ...formData, payoutType: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white cursor-pointer"
                >
                  <option value="UPI">Instant UPI Address</option>
                  <option value="BANK">Bank Account (IMPS/NEFT)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">
                  {formData.payoutType === "UPI" ? "UPI ID" : "Account Number & IFSC Code"}
                </label>
                <input
                  type="text"
                  placeholder={formData.payoutType === "UPI" ? "username@upi" : "01234567890 · SBIN0004218"}
                  value={formData.payoutAddress}
                  onChange={(e) => setFormData({ ...formData, payoutAddress: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleBack}
                className="text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleSaveAndNext}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                <ArrowRight className="h-4 w-4" /> {isSubmitting ? "Saving..." : "Save & Continue"}
              </button>
            </div>
          </div>
        )}

        {/* FACILITY step (Warehouse Admin Selection) */}
        {activeStep === "facility" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <Building className="h-4.5 w-4.5" />
              <span>Assigned Facility Assignment</span>
            </div>

            <p className="text-slate-300 leading-relaxed">
              Select the physical warehouse facility / collection zone you are authorized to manage.
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Warehouse Zone</label>
                <select
                  value={formData.zoneId}
                  onChange={(e) => setFormData({ ...formData, zoneId: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white cursor-pointer"
                >
                  <option value="">-- Choose a warehouse zone --</option>
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>{z.name} ({z.district}, {z.state})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* SAFETY step (Warehouse Admin Affirmation) */}
        {activeStep === "safety" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <ShieldCheck className="h-4.5 w-4.5" />
              <span>Affirm Safety & Operations Compliance</span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/30 p-4 flex flex-col gap-3 text-slate-300 leading-relaxed">
              <h4 className="font-bold text-white text-xs border-b border-slate-800 pb-1">Required Protocols Checklist:</h4>
              <div className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Verify weighing scales are calibrated before recording inbound shipments.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Keep oil temperature logs updated. Alarms must sound if a tank reaches 60°C.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Record all rejected collection drums in the system with photo evidence.</span>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-slate-950/20 border border-slate-800 p-3.5 rounded-xl mt-1">
              <input
                type="checkbox"
                id="safety-checked"
                checked={formData.safetyChecked}
                onChange={(e) => setFormData({ ...formData, safetyChecked: e.target.checked })}
                className="h-4 w-4 rounded border-slate-800 text-primary focus:ring-primary accent-primary cursor-pointer"
              />
              <label htmlFor="safety-checked" className="font-semibold text-slate-300 cursor-pointer select-none">
                I affirm that I have read and will comply with all warehouse safety protocols.
              </label>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleBack}
                className="text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleSaveAndNext}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                <ArrowRight className="h-4 w-4" /> {isSubmitting ? "Saving..." : "Save & Complete"}
              </button>
            </div>
          </div>
        )}

        {/* CORPORATE step (Recycler Company Info) */}
        {activeStep === "corporate" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <Building className="h-4.5 w-4.5" />
              <span>Corporate Recycler Profile</span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Company Name</label>
                <input
                  type="text"
                  placeholder="e.g. EcoDiesel Refineries Ltd"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">GSTIN / Corporate Reg ID</label>
                  <input
                    type="text"
                    placeholder="e.g. 33AABCU9603R1ZM"
                    value={formData.kycNumber}
                    onChange={(e) => setFormData({ ...formData, kycNumber: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">Monthly Capacity Limit (Liters)</label>
                  <input
                    type="number"
                    placeholder="e.g. 50000"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Headquarters Registered Address</label>
                <input
                  type="text"
                  placeholder="e.g. 5th Main industrial Block, Bangalore"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* SPCB step (Recycler SPCB document) */}
        {activeStep === "spcb" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <FileCheck className="h-4.5 w-4.5" />
              <span>SPCB Waste Management License</span>
            </div>

            <p className="text-slate-300 leading-relaxed">
              Upload your State Pollution Control Board (SPCB) hazardous/non-hazardous waste procurement and processing license.
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">SPCB License / consent Number</label>
                <input
                  type="text"
                  placeholder="e.g. PCB/BMW/5849-B"
                  value={formData.kycNumber}
                  onChange={(e) => setFormData({ ...formData, kycNumber: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>

              <div className="h-32 rounded-xl border border-dashed border-slate-800 bg-slate-950/20 flex flex-col items-center justify-center gap-2 text-center p-4">
                <ClipboardList className="h-8 w-8 text-slate-500" />
                <span className="font-medium text-slate-400">Upload Consent PDF Scan</span>
                <span className="text-[10px] text-slate-600">Drag and drop file here, max size 10MB</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleBack}
                className="text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* BILLING step (Recycler Finance) */}
        {activeStep === "billing" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <CreditCard className="h-4.5 w-4.5" />
              <span>Configure Billing & Escrow Accounts</span>
            </div>

            <p className="text-slate-300 leading-relaxed">
              We process auction settles via Escrow balances. Configure your virtual bank deposit address below.
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Escrow Source Type</label>
                <select
                  value={formData.payoutType}
                  onChange={(e) => setFormData({ ...formData, payoutType: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white cursor-pointer"
                >
                  <option value="BANK">Virtual Deposit Bank Transfer</option>
                  <option value="ESCROW_CREDIT">Corporate Line of Credit</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Account Reference (Bank VA or Credit ID)</label>
                <input
                  type="text"
                  placeholder="e.g. ECO-RECV-50284"
                  value={formData.payoutAddress}
                  onChange={(e) => setFormData({ ...formData, payoutAddress: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleBack}
                className="text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleSaveAndNext}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                <ArrowRight className="h-4 w-4" /> {isSubmitting ? "Saving..." : "Save & Complete"}
              </button>
            </div>
          </div>
        )}

        {/* DRIVER PROFILE step (Collector Profile) */}
        {activeStep === "driver_profile" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <UserIcon className="h-4.5 w-4.5" />
              <span>Collector Agent Driver Profile</span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Phone Number</label>
                <input
                  type="text"
                  placeholder="e.g. +91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Permanent Address</label>
                <input
                  type="text"
                  placeholder="e.g. 15 Housing Board Layout, Adyar"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">City</label>
                  <input
                    type="text"
                    placeholder="Chennai"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">Pincode (6 digits)</label>
                  <input
                    type="text"
                    placeholder="600020"
                    maxLength={6}
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, "") })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* DRIVER KYC step (Collector License & Expiry Dates) */}
        {activeStep === "driver_kyc" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <FileCheck className="h-4.5 w-4.5" />
              <span>Driving License Verification</span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Driving License (DL) Number</label>
                <input
                  type="text"
                  placeholder="e.g. TN22 20180004562"
                  value={formData.kycNumber}
                  onChange={(e) => setFormData({ ...formData, kycNumber: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">License Expiry Date</label>
                  <input
                    type="date"
                    value={formData.license_expiry}
                    onChange={(e) => setFormData({ ...formData, license_expiry: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white cursor-pointer"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">Vehicle Insurance Expiry Date</label>
                  <input
                    type="date"
                    value={formData.insurance_expiry}
                    onChange={(e) => setFormData({ ...formData, insurance_expiry: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white cursor-pointer"
                  />
                </div>
              </div>

              <div className="h-28 rounded-xl border border-dashed border-slate-800 bg-slate-950/20 flex flex-col items-center justify-center gap-2 text-center p-4">
                <ClipboardList className="h-7 w-7 text-slate-500" />
                <span className="font-medium text-slate-400">Upload Driving License Scan</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleBack}
                className="text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleSaveAndNext}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                <ArrowRight className="h-4 w-4" /> {isSubmitting ? "Saving..." : "Save & Complete"}
              </button>
            </div>
          </div>
        )}

        {/* TERRITORY step (Zone Manager Assignment) */}
        {activeStep === "territory" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <Compass className="h-4.5 w-4.5" />
              <span>Territory Boundaries Assignment</span>
            </div>

            <p className="text-slate-300 leading-relaxed">
              Define the state, district, and pin codes you are assigned to monitor and manage.
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-300">Territory State</label>
                <select
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white cursor-pointer"
                >
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Telangana">Telangana</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">Territory District</label>
                  <input
                    type="text"
                    placeholder="e.g. Chennai"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">Target Area City</label>
                  <input
                    type="text"
                    placeholder="e.g. Adyar"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* NOTIFICATIONS step (Zone Manager Preferences) */}
        {activeStep === "notifications" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <Bell className="h-4.5 w-4.5" />
              <span>Configure Escalations Alerts</span>
            </div>

            <p className="text-slate-300 leading-relaxed">
              Setup your notification triggers for logistics delays, SLA drops, and collection disputes.
            </p>

            <div className="flex items-center gap-3 bg-slate-950/20 border border-slate-800 p-3.5 rounded-xl">
              <input
                type="checkbox"
                id="noti-enabled"
                checked={formData.notificationsEnabled}
                onChange={(e) => setFormData({ ...formData, notificationsEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-800 text-primary focus:ring-primary accent-primary cursor-pointer"
              />
              <label htmlFor="noti-enabled" className="font-semibold text-slate-300 cursor-pointer select-none">
                Send instant alerts for collector SOS events and high-priority donor disputes.
              </label>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleBack}
                className="text-slate-400 hover:text-slate-300 font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleSaveAndNext}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-lg bg-primary text-white font-bold px-4 py-2 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/10"
              >
                <ArrowRight className="h-4 w-4" /> {isSubmitting ? "Saving..." : "Save & Complete"}
              </button>
            </div>
          </div>
        )}

        {/* Complete Success Screen */}
        {activeStep === "complete" && (
          <div className="flex flex-col gap-4 text-xs text-center items-center py-4">
            <div className="rounded-full bg-emerald-500/10 p-3 text-emerald-500 mb-2">
              <Rocket className="h-10 w-10 animate-bounce" />
            </div>
            <h2 className="text-base font-bold text-white">🎉 You're all set!</h2>
            
            {primaryRole === "COLLECTOR" ? (
              <p className="text-slate-300 max-w-md leading-relaxed">
                Your driver profile and license details have been submitted. Please open the **EcoLoop Logistics** app on your mobile device to complete pre-shift safety checksheets and begin duty dispatch.
              </p>
            ) : (
              <p className="text-slate-300 max-w-md leading-relaxed">
                Your profile and setup details have been submitted successfully. Our team will review them within 24–48 hours. In the meantime, you can explore your dashboard.
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3 w-full mt-4">
              {primaryRole === "COLLECTOR" ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-lg bg-primary text-white font-bold py-2.5 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/15 animate-pulse"
                >
                  Sign Out & Log In to Mobile App
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleCompleteOnboarding("/dashboard")}
                    className="flex-1 rounded-lg border border-slate-800 bg-slate-900/50 hover:bg-slate-950 text-white font-bold py-2.5 transition-all cursor-pointer"
                  >
                    Go to Dashboard
                  </button>
                  {primaryRole === "DONOR" && (
                    <button
                      type="button"
                      onClick={() => handleCompleteOnboarding("/pickups")}
                      className="flex-1 rounded-lg bg-primary text-white font-bold py-2.5 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/15"
                    >
                      Schedule First Pickup
                    </button>
                  )}
                  {primaryRole === "RECYCLER" && (
                    <button
                      type="button"
                      onClick={() => handleCompleteOnboarding("/auctions")}
                      className="flex-1 rounded-lg bg-primary text-white font-bold py-2.5 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/15"
                    >
                      Browse Auction marketplace
                    </button>
                  )}
                  {primaryRole === "WAREHOUSE_ADMIN" && (
                    <button
                      type="button"
                      onClick={() => handleCompleteOnboarding("/tanks")}
                      className="flex-1 rounded-lg bg-primary text-white font-bold py-2.5 hover:opacity-90 transition-all cursor-pointer shadow-md shadow-primary/15"
                    >
                      Manage Tank Inventory
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Onboarding;
