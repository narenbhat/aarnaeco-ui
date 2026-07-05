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
    </>
  );
};
