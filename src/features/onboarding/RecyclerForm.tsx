import React from 'react';
import { Building, ArrowRight, FileCheck, ClipboardList, CreditCard, LogOut } from 'lucide-react';
import { OnboardingFormProps } from './DonorForm';

export const RecyclerForm: React.FC<OnboardingFormProps> = ({
  activeStep, formData, setFormData, handleBack, handleNext, handleSaveAndNext, isSubmitting, handleLogout
}) => {
  return (
    <>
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
    </>
  );
};
