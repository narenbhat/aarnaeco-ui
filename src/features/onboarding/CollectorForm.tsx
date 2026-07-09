import React from 'react';
import { User as UserIcon, FileCheck, ClipboardList, ArrowRight, LogOut } from 'lucide-react';
import { OnboardingFormProps } from './DonorForm';

export const CollectorForm: React.FC<OnboardingFormProps> = ({
  activeStep, formData, setFormData, handleBack, handleNext, handleSaveAndNext, isSubmitting, handleLogout
}) => {
  return (
    <>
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

      {activeStep === "driver_kyc" && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center gap-2 text-primary font-bold">
              <FileCheck className="h-4.5 w-4.5" />
              <span>Collector Document Verification</span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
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
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">License Expiry Date</label>
                  <input
                    type="date"
                    value={formData.license_expiry}
                    onChange={(e) => setFormData({ ...formData, license_expiry: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">RC Number</label>
                  <input
                    type="text"
                    placeholder="e.g. RC-9876543"
                    value={formData.rc_number || ""}
                    onChange={(e) => setFormData({ ...formData, rc_number: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">Vehicle Plate Number</label>
                  <input
                    type="text"
                    placeholder="e.g. TN22 AZ 9876"
                    value={formData.vehicle_number || ""}
                    onChange={(e) => setFormData({ ...formData, vehicle_number: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-300">Insurance Policy Number</label>
                  <input
                    type="text"
                    placeholder="e.g. POL-987654321"
                    value={formData.insurance_number || ""}
                    onChange={(e) => setFormData({ ...formData, insurance_number: e.target.value })}
                    className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-slate-950 text-white"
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

              <div className="mt-2 flex flex-col gap-2">
                <span className="font-semibold text-slate-300">Document Uploads (Required scans)</span>
                <div className="grid grid-cols-2 gap-3">
                  {/* DL Upload */}
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, driving_license_doc_url: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&q=80&w=600" })}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border border-dashed transition-all cursor-pointer ${
                      formData.driving_license_doc_url
                        ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-400"
                        : "border-slate-800 hover:border-slate-700 bg-slate-950/20 text-slate-400"
                    }`}
                  >
                    <ClipboardList className="h-5 w-5 mb-1" />
                    <span className="font-medium text-[10px]">
                      {formData.driving_license_doc_url ? "DL Scan Uploaded ✓" : "Upload DL Scan"}
                    </span>
                  </button>

                  {/* RC Upload */}
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, rc_doc_url: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&q=80&w=600" })}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border border-dashed transition-all cursor-pointer ${
                      formData.rc_doc_url
                        ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-400"
                        : "border-slate-800 hover:border-slate-700 bg-slate-950/20 text-slate-400"
                    }`}
                  >
                    <ClipboardList className="h-5 w-5 mb-1" />
                    <span className="font-medium text-[10px]">
                      {formData.rc_doc_url ? "RC Scan Uploaded ✓" : "Upload RC Scan"}
                    </span>
                  </button>

                  {/* Vehicle Upload */}
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, vehicle_doc_url: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600" })}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border border-dashed transition-all cursor-pointer ${
                      formData.vehicle_doc_url
                        ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-400"
                        : "border-slate-800 hover:border-slate-700 bg-slate-950/20 text-slate-400"
                    }`}
                  >
                    <ClipboardList className="h-5 w-5 mb-1" />
                    <span className="font-medium text-[10px]">
                      {formData.vehicle_doc_url ? "Vehicle Photo Uploaded ✓" : "Upload Vehicle Photo"}
                    </span>
                  </button>

                  {/* Insurance Upload */}
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, insurance_doc_url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=600" })}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border border-dashed transition-all cursor-pointer ${
                      formData.insurance_doc_url
                        ? "border-emerald-500/50 bg-emerald-500/5 text-emerald-400"
                        : "border-slate-800 hover:border-slate-700 bg-slate-950/20 text-slate-400"
                    }`}
                  >
                    <ClipboardList className="h-5 w-5 mb-1" />
                    <span className="font-medium text-[10px]">
                      {formData.insurance_doc_url ? "Insurance Uploaded ✓" : "Upload Insurance Policy"}
                    </span>
                  </button>
                </div>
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
    </>
  );
};
