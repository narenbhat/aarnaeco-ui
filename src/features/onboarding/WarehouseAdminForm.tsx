import React from 'react';
import { Building, ShieldCheck, Check, ArrowRight, LogOut } from 'lucide-react';
import { OnboardingFormProps } from './DonorForm';

export const WarehouseAdminForm: React.FC<OnboardingFormProps> = ({
  activeStep, formData, setFormData, handleBack, handleNext, handleSaveAndNext, isSubmitting, handleLogout, zones
}) => {
  return (
    <>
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
                  {zones?.map((z) => (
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
    </>
  );
};
