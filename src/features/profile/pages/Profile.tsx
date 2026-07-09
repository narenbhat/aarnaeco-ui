import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../app/store";
import { useUpdateUserMutation } from "../../../services/api/userApi";
import { useChangePasswordMutation } from "../../../services/api/authApi";
import { updateUser } from "../../../app/store/authSlice";
import { useGetZoneConfigQuery } from "../../../services/api/zoneApi";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import {
  User as UserIcon,
  ShieldAlert,
  KeyRound,
  Save,
  MapPin,
  CreditCard,
  FileText,
  Building,
  Compass,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import LocationSelectorMap from "../../../components/common/LocationSelectorMap";

const profileSchema = zod.object({
  first_name: zod.string().min(1, "First name is required"),
  last_name: zod.string().min(1, "Last name is required"),
  phone: zod.string().min(10, "Phone number must be at least 10 digits").max(20, "Phone number is too long").regex(/^[0-9+\s()-]+$/, "Invalid phone number format"),
});

const passwordSchema = zod.object({
  old_password: zod.string().min(1, "Old password is required"),
  new_password: zod
    .string()
    .min(10, "Password must be at least 10 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[a-z]/, "Must contain at least one lowercase letter")
    .regex(/[0-9]/, "Must contain at least one digit"),
  confirmPassword: zod.string(),
}).refine((data) => data.new_password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type ProfileInputs = zod.infer<typeof profileSchema>;
type PasswordInputs = zod.infer<typeof passwordSchema>;

const Profile: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);

  const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateUserMutation();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();
  const [isUpdatingOnboarding, setIsUpdatingOnboarding] = React.useState(false);

  const { data: zonesResponse } = useGetZoneConfigQuery();
  const zones = zonesResponse?.data || [];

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

  const allowedOnboardingRoles = ["DONOR", "WAREHOUSE_ADMIN", "RECYCLER", "ZONE_MANAGER", "COLLECTOR"];
  const hasOnboardingRole = user ? user.roles.some((r) => allowedOnboardingRoles.includes(r)) : false;

  const [onboardingForm, setOnboardingForm] = React.useState({
    state: user?.state || "Tamil Nadu",
    district: user?.district || "Chennai",
    city: user?.city || "Adyar",
    pincode: user?.pincode || "",
    kyc_type: user?.kyc_type || "FSSAI",
    kyc_number: user?.kyc_number || "",
    payout_type: user?.payout_type || "UPI",
    payout_address: user?.payout_address || "",
    latitude: user?.current_latitude || 13.0012,
    longitude: user?.current_longitude || 80.2565,
    address: user?.address || "",
    
    // Role extensions
    zoneId: user?.zone_ids && user.zone_ids.length > 0 ? user.zone_ids[0] : "",
    license_expiry: user?.license_expiry ? new Date(user.license_expiry).toISOString().split("T")[0] : "",
    insurance_expiry: user?.insurance_expiry ? new Date(user.insurance_expiry).toISOString().split("T")[0] : "",

    // New collector document fields
    driving_license_number: user?.driving_license_number || user?.kyc_number || "",
    driving_license_doc_url: user?.driving_license_doc_url || "",
    rc_number: user?.rc_number || "",
    rc_doc_url: user?.rc_doc_url || "",
    vehicle_number: user?.vehicle_number || "",
    vehicle_doc_url: user?.vehicle_doc_url || "",
    insurance_number: user?.insurance_number || "",
    insurance_doc_url: user?.insurance_doc_url || "",
  });

  React.useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOnboardingForm({
        state: user.state || "Tamil Nadu",
        district: user.district || "Chennai",
        city: user.city || "Adyar",
        pincode: user.pincode || "",
        kyc_type: user.kyc_type || "FSSAI",
        kyc_number: user.kyc_number || "",
        payout_type: user.payout_type || "UPI",
        payout_address: user.payout_address || "",
        latitude: user.current_latitude || 13.0012,
        longitude: user.current_longitude || 80.2565,
        address: user.address || "",
        zoneId: user.zone_ids && user.zone_ids.length > 0 ? user.zone_ids[0] : "",
        license_expiry: user.license_expiry ? new Date(user.license_expiry).toISOString().split("T")[0] : "",
        insurance_expiry: user.insurance_expiry ? new Date(user.insurance_expiry).toISOString().split("T")[0] : "",
        driving_license_number: user.driving_license_number || user.kyc_number || "",
        driving_license_doc_url: user.driving_license_doc_url || "",
        rc_number: user.rc_number || "",
        rc_doc_url: user.rc_doc_url || "",
        vehicle_number: user.vehicle_number || "",
        vehicle_doc_url: user.vehicle_doc_url || "",
        insurance_number: user.insurance_number || "",
        insurance_doc_url: user.insurance_doc_url || "",
      });
    }
  }, [user]);

  const onOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsUpdatingOnboarding(true);

    const payload: Record<string, unknown> = {};
    if (primaryRole === "DONOR") {
      payload.state = onboardingForm.state;
      payload.district = onboardingForm.district;
      payload.city = onboardingForm.city;
      payload.pincode = onboardingForm.pincode;
      payload.address = onboardingForm.address;
      payload.kyc_type = onboardingForm.kyc_type;
      payload.kyc_number = onboardingForm.kyc_number;
      payload.payout_type = onboardingForm.payout_type;
      payload.payout_address = onboardingForm.payout_address;
      payload.current_latitude = onboardingForm.latitude;
      payload.current_longitude = onboardingForm.longitude;
    } else if (primaryRole === "WAREHOUSE_ADMIN") {
      payload.zone_ids = [onboardingForm.zoneId];
    } else if (primaryRole === "RECYCLER") {
      payload.address = onboardingForm.address;
      payload.kyc_type = "PCB";
      payload.kyc_number = onboardingForm.kyc_number;
      payload.payout_type = "BILLING_ESCROW";
      payload.payout_address = onboardingForm.payout_address;
    } else if (primaryRole === "ZONE_MANAGER") {
      payload.state = onboardingForm.state;
      payload.district = onboardingForm.district;
      payload.city = onboardingForm.city;
      payload.pincode = onboardingForm.pincode;
    } else if (primaryRole === "COLLECTOR") {
      payload.address = onboardingForm.address;
      payload.pincode = onboardingForm.pincode;
      payload.kyc_type = "DL";
      payload.kyc_number = onboardingForm.kyc_number;
      payload.driving_license_number = onboardingForm.kyc_number;
      payload.driving_license_doc_url = onboardingForm.driving_license_doc_url || "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&q=80&w=600";
      payload.rc_number = onboardingForm.rc_number;
      payload.rc_doc_url = onboardingForm.rc_doc_url || "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&q=80&w=600";
      payload.vehicle_number = onboardingForm.vehicle_number;
      payload.vehicle_doc_url = onboardingForm.vehicle_doc_url || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600";
      payload.insurance_number = onboardingForm.insurance_number;
      payload.insurance_doc_url = onboardingForm.insurance_doc_url || "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=600";
      if (onboardingForm.license_expiry) {
        payload.license_expiry = new Date(onboardingForm.license_expiry).toISOString();
      }
      if (onboardingForm.insurance_expiry) {
        payload.insurance_expiry = new Date(onboardingForm.insurance_expiry).toISOString();
      }
    }

    try {
      const response = await updateProfile({
        id: user.id,
        data: payload,
      }).unwrap();
      if (response.success && response.data) {
        dispatch(updateUser(response.data));
        toast.success("Business details updated successfully!");
      }
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Failed to update onboarding details");
    } finally {
      setIsUpdatingOnboarding(false);
    }
  };

  const profileForm = useForm<ProfileInputs>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: user?.first_name || "",
      last_name: user?.last_name || "",
      phone: user?.phone || "",
    },
  });

  const passwordForm = useForm<PasswordInputs>({
    resolver: zodResolver(passwordSchema),
  });

  const onProfileSubmit = async (data: ProfileInputs) => {
    if (!user) return;
    try {
      const response = await updateProfile({ id: user.id, data }).unwrap();
      if (response.success && response.data) {
        dispatch(updateUser(response.data));
        toast.success("Profile updated successfully!");
      }
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Failed to update profile");
    }
  };

  const onPasswordSubmit = async (data: PasswordInputs) => {
    try {
      const response = await changePassword({
        old_password: data.old_password,
        new_password: data.new_password,
      }).unwrap();
      if (response.success) {
        toast.success("Password changed successfully!");
        passwordForm.reset();
      }
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Failed to change password");
    }
  };

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Profile Settings</h1>
        <p className="text-xs text-muted-foreground">Manage your personal credentials, contact name, and core security details.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Card Summary */}
        <div className="md:col-span-1 rounded-xl border bg-card p-6 shadow-sm flex flex-col items-center gap-4 text-center">
          <div className="h-20 w-20 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-2xl uppercase shadow-md animate-in fade-in zoom-in duration-200">
            {user.first_name.charAt(0)}
            {user.last_name.charAt(0)}
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">
              {user.first_name} {user.last_name}
            </h2>
            <p className="text-[10px] text-muted-foreground">{user.email}</p>
          </div>
          <div className="w-full border-t pt-3 flex flex-col gap-2 text-left">
            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Roles mapping</span>
            <div className="flex flex-wrap gap-1">
              {user.roles.map((r) => (
                <span key={r} className="rounded bg-primary/10 text-primary px-1.5 py-0.5 text-[9px] font-bold">
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Edit Forms panel */}
        <div className="md:col-span-2 flex flex-col gap-6">
          {/* Profile form */}
          <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-primary" /> Profile Credentials
            </h3>
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5 col-span-1">
                <label className="text-xs font-semibold text-muted-foreground">First Name</label>
                <input type="text" {...profileForm.register("first_name")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                {profileForm.formState.errors.first_name && <span className="text-[10px] text-red-500">{profileForm.formState.errors.first_name.message}</span>}
              </div>
              <div className="flex flex-col gap-1.5 col-span-1">
                <label className="text-xs font-semibold text-muted-foreground">Last Name</label>
                <input type="text" {...profileForm.register("last_name")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                {profileForm.formState.errors.last_name && <span className="text-[10px] text-red-500">{profileForm.formState.errors.last_name.message}</span>}
              </div>
              <div className="flex flex-col gap-1.5 col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Phone Number</label>
                <input type="text" {...profileForm.register("phone")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                {profileForm.formState.errors.phone && <span className="text-[10px] text-red-500">{profileForm.formState.errors.phone.message}</span>}
              </div>
              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="w-full col-span-2 md:w-auto bg-primary hover:bg-primary/95 text-primary-foreground py-2 px-4 text-xs font-semibold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all self-end"
              >
                <Save className="h-4 w-4" /> {isUpdatingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>

          {hasOnboardingRole && (
            <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" /> Onboarding & Account Details
              </h3>
              
              <form onSubmit={onOnboardingSubmit} className="flex flex-col gap-4">
                {/* 1. DONOR FORM */}
                {primaryRole === "DONOR" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5 col-span-2">
                        <label className="text-xs font-semibold text-muted-foreground">Street Address</label>
                        <input
                          type="text"
                          value={onboardingForm.address}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, address: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                      
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">City</label>
                        <input
                          type="text"
                          value={onboardingForm.city}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, city: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">District</label>
                        <input
                          type="text"
                          value={onboardingForm.district}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, district: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">State</label>
                        <select
                          value={onboardingForm.state}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, state: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground cursor-pointer"
                        >
                          <option value="Tamil Nadu">Tamil Nadu</option>
                          <option value="Karnataka">Karnataka</option>
                          <option value="Maharashtra">Maharashtra</option>
                          <option value="Delhi">Delhi</option>
                          <option value="Telangana">Telangana</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">Pincode</label>
                        <input
                          type="text"
                          maxLength={6}
                          value={onboardingForm.pincode}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, pincode: e.target.value.replace(/\D/g, "") })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-3">
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-primary" /> License Authority
                        </label>
                        <select
                          value={onboardingForm.kyc_type}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, kyc_type: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground cursor-pointer"
                        >
                          <option value="FSSAI">FSSAI RUCO Registration</option>
                          <option value="GST">GST Identification</option>
                          <option value="PCB">SPCB Waste Oil License</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">Registration Number</label>
                        <input
                          type="text"
                          value={onboardingForm.kyc_number}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, kyc_number: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-3">
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <CreditCard className="h-3.5 w-3.5 text-primary" /> Payout Method
                        </label>
                        <select
                          value={onboardingForm.payout_type}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, payout_type: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground cursor-pointer"
                        >
                          <option value="UPI">Instant UPI Address</option>
                          <option value="BANK">Bank Account (IMPS/NEFT)</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">
                          {onboardingForm.payout_type === "UPI" ? "UPI ID" : "Account Number & IFSC Code"}
                        </label>
                        <input
                          type="text"
                          value={onboardingForm.payout_address}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, payout_address: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 border-t border-slate-800 pt-3">
                      <label className="text-xs font-semibold text-muted-foreground">Business Pin Coordinates</label>
                      <LocationSelectorMap
                        latitude={onboardingForm.latitude}
                        longitude={onboardingForm.longitude}
                        onChange={(lat, lng) => {
                          setOnboardingForm((prev) => ({
                            ...prev,
                            latitude: lat,
                            longitude: lng,
                          }));
                        }}
                        height="180px"
                      />
                    </div>
                  </>
                )}

                {/* 2. RECYCLER FORM */}
                {primaryRole === "RECYCLER" && (
                  <>
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-muted-foreground">Headquarters Registered Address</label>
                        <input
                          type="text"
                          value={onboardingForm.address}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, address: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-3">
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-primary" /> SPCB License Consent
                        </label>
                        <input
                          type="text"
                          value="SPCB Waste Oil License"
                          disabled
                          className="rounded border py-1.5 px-3 text-xs bg-muted/20 text-muted-foreground"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">License Consent Number</label>
                        <input
                          type="text"
                          value={onboardingForm.kyc_number}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, kyc_number: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-3">
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <CreditCard className="h-3.5 w-3.5 text-primary" /> Escrow / Billing Method
                        </label>
                        <select
                          value={onboardingForm.payout_type}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, payout_type: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground cursor-pointer"
                        >
                          <option value="BANK">Virtual Deposit Bank Transfer</option>
                          <option value="ESCROW_CREDIT">Corporate Line of Credit</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">Virtual Account Ref / Credit ID</label>
                        <input
                          type="text"
                          value={onboardingForm.payout_address}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, payout_address: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* 3. WAREHOUSE ADMIN FORM */}
                {primaryRole === "WAREHOUSE_ADMIN" && (
                  <>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <Building className="h-3.5 w-3.5 text-primary" /> Assigned Facility Zone
                        </label>
                        <select
                          value={onboardingForm.zoneId}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, zoneId: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground cursor-pointer"
                          required
                        >
                          <option value="">-- Choose a warehouse zone --</option>
                          {zones.map((z) => (
                            <option key={z.id} value={z.id}>{z.name} ({z.district}, {z.state})</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {/* 4. ZONE MANAGER FORM */}
                {primaryRole === "ZONE_MANAGER" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <Compass className="h-3.5 w-3.5 text-primary" /> Primary Territory State
                        </label>
                        <select
                          value={onboardingForm.state}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, state: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground cursor-pointer"
                        >
                          <option value="Tamil Nadu">Tamil Nadu</option>
                          <option value="Karnataka">Karnataka</option>
                          <option value="Maharashtra">Maharashtra</option>
                          <option value="Delhi">Delhi</option>
                          <option value="Telangana">Telangana</option>
                        </select>
                      </div>
                      
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">Territory District</label>
                        <input
                          type="text"
                          value={onboardingForm.district}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, district: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">Target City</label>
                        <input
                          type="text"
                          value={onboardingForm.city}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, city: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">Pincode Scope</label>
                        <input
                          type="text"
                          maxLength={6}
                          value={onboardingForm.pincode}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, pincode: e.target.value.replace(/\D/g, "") })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* 5. COLLECTOR FORM */}
                {primaryRole === "COLLECTOR" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5 col-span-2">
                        <label className="text-xs font-semibold text-muted-foreground">Residential Address</label>
                        <input
                          type="text"
                          value={onboardingForm.address}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, address: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                      
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">City</label>
                        <input
                          type="text"
                          value={onboardingForm.city}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, city: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground">Pincode</label>
                        <input
                          type="text"
                          maxLength={6}
                          value={onboardingForm.pincode}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, pincode: e.target.value.replace(/\D/g, "") })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t pt-3">
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-primary" /> Driving License (DL) Number
                        </label>
                        <input
                          type="text"
                          value={onboardingForm.kyc_number}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, kyc_number: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-primary" /> DL Expiry Date
                        </label>
                        <input
                          type="date"
                          value={onboardingForm.license_expiry}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, license_expiry: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground cursor-pointer"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t pt-3">
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-primary" /> RC Number
                        </label>
                        <input
                          type="text"
                          value={onboardingForm.rc_number || ""}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, rc_number: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-primary" /> Vehicle Plate Number
                        </label>
                        <input
                          type="text"
                          value={onboardingForm.vehicle_number || ""}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, vehicle_number: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t pt-3">
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-primary" /> Insurance Policy Number
                        </label>
                        <input
                          type="text"
                          value={onboardingForm.insurance_number || ""}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, insurance_number: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground focus:outline-none"
                          required
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 col-span-1">
                        <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-primary" /> Insurance Expiry Date
                        </label>
                        <input
                          type="date"
                          value={onboardingForm.insurance_expiry}
                          onChange={(e) => setOnboardingForm({ ...onboardingForm, insurance_expiry: e.target.value })}
                          className="rounded border py-1.5 px-3 text-xs bg-muted/40 text-foreground cursor-pointer"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 border-t pt-3">
                      <span className="text-xs font-semibold text-muted-foreground">Document Scans / Uploads</span>
                      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {/* DL Doc */}
                        <button
                          type="button"
                          onClick={() => setOnboardingForm({ ...onboardingForm, driving_license_doc_url: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&q=80&w=600" })}
                          className={`flex flex-col items-center justify-center p-2 rounded border border-dashed transition-all cursor-pointer text-center ${
                            onboardingForm.driving_license_doc_url
                              ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-500"
                              : "border-muted hover:border-muted-foreground bg-muted/10 text-muted-foreground"
                          }`}
                        >
                          <FileText className="h-4 w-4 mb-1" />
                          <span className="font-semibold text-[9px] truncate w-full">
                            {onboardingForm.driving_license_doc_url ? "DL Scanned ✓" : "Upload DL"}
                          </span>
                        </button>

                        {/* RC Doc */}
                        <button
                          type="button"
                          onClick={() => setOnboardingForm({ ...onboardingForm, rc_doc_url: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&q=80&w=600" })}
                          className={`flex flex-col items-center justify-center p-2 rounded border border-dashed transition-all cursor-pointer text-center ${
                            onboardingForm.rc_doc_url
                              ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-500"
                              : "border-muted hover:border-muted-foreground bg-muted/10 text-muted-foreground"
                          }`}
                        >
                          <FileText className="h-4 w-4 mb-1" />
                          <span className="font-semibold text-[9px] truncate w-full">
                            {onboardingForm.rc_doc_url ? "RC Scanned ✓" : "Upload RC"}
                          </span>
                        </button>

                        {/* Vehicle Doc */}
                        <button
                          type="button"
                          onClick={() => setOnboardingForm({ ...onboardingForm, vehicle_doc_url: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600" })}
                          className={`flex flex-col items-center justify-center p-2 rounded border border-dashed transition-all cursor-pointer text-center ${
                            onboardingForm.vehicle_doc_url
                              ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-500"
                              : "border-muted hover:border-muted-foreground bg-muted/10 text-muted-foreground"
                          }`}
                        >
                          <FileText className="h-4 w-4 mb-1" />
                          <span className="font-semibold text-[9px] truncate w-full">
                            {onboardingForm.vehicle_doc_url ? "Vehicle Uploaded ✓" : "Upload Vehicle"}
                          </span>
                        </button>

                        {/* Insurance Doc */}
                        <button
                          type="button"
                          onClick={() => setOnboardingForm({ ...onboardingForm, insurance_doc_url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=600" })}
                          className={`flex flex-col items-center justify-center p-2 rounded border border-dashed transition-all cursor-pointer text-center ${
                            onboardingForm.insurance_doc_url
                              ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-500"
                              : "border-muted hover:border-muted-foreground bg-muted/10 text-muted-foreground"
                          }`}
                        >
                          <FileText className="h-4 w-4 mb-1" />
                          <span className="font-semibold text-[9px] truncate w-full">
                            {onboardingForm.insurance_doc_url ? "Insurance ✓" : "Upload Ins"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={isUpdatingOnboarding}
                  className="w-full md:w-auto bg-primary hover:bg-primary/95 text-primary-foreground py-2 px-4 text-xs font-semibold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all self-end cursor-pointer"
                >
                  <Save className="h-4 w-4" /> {isUpdatingOnboarding ? "Saving Details..." : "Save Details"}
                </button>
              </form>
            </div>
          )}

          {/* Change Password form */}
          <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-primary" /> Reset Security Password
            </h3>
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Current Password</label>
                <input type="password" placeholder="••••••••••••" {...passwordForm.register("old_password")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                {passwordForm.formState.errors.old_password && <span className="text-[10px] text-red-500">{passwordForm.formState.errors.old_password.message}</span>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5 col-span-1">
                  <label className="text-xs font-semibold text-muted-foreground">New Password</label>
                  <input type="password" placeholder="••••••••••••" {...passwordForm.register("new_password")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                  {passwordForm.formState.errors.new_password && <span className="text-[10px] text-red-500 leading-normal">{passwordForm.formState.errors.new_password.message}</span>}
                </div>
                <div className="flex flex-col gap-1.5 col-span-1">
                  <label className="text-xs font-semibold text-muted-foreground">Confirm New Password</label>
                  <input type="password" placeholder="••••••••••••" {...passwordForm.register("confirmPassword")} className="rounded border py-1.5 px-3 text-xs bg-muted/40" />
                  {passwordForm.formState.errors.confirmPassword && <span className="text-[10px] text-red-500">{passwordForm.formState.errors.confirmPassword.message}</span>}
                </div>
              </div>
              <button
                type="submit"
                disabled={isChangingPassword}
                className="w-full md:w-auto bg-primary hover:bg-primary/95 text-primary-foreground py-2 px-4 text-xs font-semibold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all self-end"
              >
                <ShieldAlert className="h-4 w-4" /> {isChangingPassword ? "Updating..." : "Update Security Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
