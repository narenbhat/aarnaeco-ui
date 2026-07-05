import React from 'react';
import { Compass, Bell, ArrowRight, LogOut } from 'lucide-react';
import { OnboardingFormProps } from './DonorForm';

export const ZoneManagerForm: React.FC<OnboardingFormProps> = ({
  activeStep, formData, setFormData, handleBack, handleNext, handleSaveAndNext, isSubmitting, handleLogout
}) => {
  return (
    <>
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
    </>
  );
};
