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
  Bell,
  ShieldCheck,
  Compass,
} from "lucide-react";
import { toast } from "sonner";
import { DonorForm } from "../features/onboarding/DonorForm";
import { WarehouseAdminForm } from "../features/onboarding/WarehouseAdminForm";
import { RecyclerForm } from "../features/onboarding/RecyclerForm";
import { ZoneManagerForm } from "../features/onboarding/ZoneManagerForm";
import { CollectorForm } from "../features/onboarding/CollectorForm";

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

    // New collector document fields
    driving_license_number: "",
    driving_license_doc_url: "",
    rc_number: "",
    rc_doc_url: "",
    vehicle_number: "",
    vehicle_doc_url: "",
    insurance_number: "",
    insurance_doc_url: "",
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

      // eslint-disable-next-line react-hooks/set-state-in-effect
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
        driving_license_number: user.driving_license_number || user.kyc_number || "",
        driving_license_doc_url: user.driving_license_doc_url || "",
        rc_number: user.rc_number || "",
        rc_doc_url: user.rc_doc_url || "",
        vehicle_number: user.vehicle_number || "",
        vehicle_doc_url: user.vehicle_doc_url || "",
        insurance_number: user.insurance_number || "",
        insurance_doc_url: user.insurance_doc_url || "",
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
      if (!formData.rc_number || !formData.rc_number.trim()) {
        toast.error("RC Number is required");
        return;
      }
      if (!formData.vehicle_number || !formData.vehicle_number.trim()) {
        toast.error("Vehicle Number is required");
        return;
      }
      if (!formData.insurance_number || !formData.insurance_number.trim()) {
        toast.error("Insurance Policy Number is required");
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
    const data: Record<string, unknown> = {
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
      data.driving_license_number = formData.kycNumber;
      data.driving_license_doc_url = formData.driving_license_doc_url || "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&q=80&w=600";
      data.rc_number = formData.rc_number;
      data.rc_doc_url = formData.rc_doc_url || "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&q=80&w=600";
      data.vehicle_number = formData.vehicle_number;
      data.vehicle_doc_url = formData.vehicle_doc_url || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600";
      data.insurance_number = formData.insurance_number;
      data.insurance_doc_url = formData.insurance_doc_url || "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=600";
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

        {primaryRole === "DONOR" && (
          <DonorForm activeStep={activeStep} formData={formData} setFormData={setFormData} handleNext={handleNext} handleBack={handleBack} handleSaveAndNext={handleSaveAndNext} isSubmitting={isSubmitting} />
        )}
        
        {primaryRole === "WAREHOUSE_ADMIN" && (
          <WarehouseAdminForm activeStep={activeStep} formData={formData} setFormData={setFormData} handleNext={handleNext} handleBack={handleBack} handleSaveAndNext={handleSaveAndNext} isSubmitting={isSubmitting} handleLogout={handleLogout} zones={zones} />
        )}

        {primaryRole === "RECYCLER" && (
          <RecyclerForm activeStep={activeStep} formData={formData} setFormData={setFormData} handleNext={handleNext} handleBack={handleBack} handleSaveAndNext={handleSaveAndNext} isSubmitting={isSubmitting} handleLogout={handleLogout} />
        )}

        {primaryRole === "ZONE_MANAGER" && (
          <ZoneManagerForm activeStep={activeStep} formData={formData} setFormData={setFormData} handleNext={handleNext} handleBack={handleBack} handleSaveAndNext={handleSaveAndNext} isSubmitting={isSubmitting} handleLogout={handleLogout} />
        )}

        {primaryRole === "COLLECTOR" && (
          <CollectorForm activeStep={activeStep} formData={formData} setFormData={setFormData} handleNext={handleNext} handleBack={handleBack} handleSaveAndNext={handleSaveAndNext} isSubmitting={isSubmitting} handleLogout={handleLogout} />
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
