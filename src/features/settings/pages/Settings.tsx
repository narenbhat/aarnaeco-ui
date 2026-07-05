import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../app/store";
import { setTheme, ThemeMode } from "../../../app/store/uiSlice";
import { Settings as SettingsIcon, Sun, Moon, Laptop, Bell, Shield, ToggleLeft, ToggleRight, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { useGetPricingQuery, useUpdatePricingMutation } from "../../../services/api/pricingApi";

const Settings: React.FC = () => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state: RootState) => state.ui);
  const { user } = useSelector((state: RootState) => state.auth);
  
  const isAdmin = user?.roles.includes("SUPER_ADMIN") || user?.roles.includes("ADMIN");

  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifySecurity, setNotifySecurity] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);

  // Pricing State
  const { data: pricingResponse, isLoading: isPricingLoading } = useGetPricingQuery();
  const [updatePricing, { isLoading: isUpdatingPricing }] = useUpdatePricingMutation();
  const [prices, setPrices] = useState<{ [grade: string]: number }>({
    GRADE_A: 18,
    GRADE_B: 15,
    GRADE_C: 10,
  });

  React.useEffect(() => {
    if (pricingResponse?.data && pricingResponse.data.length > 0) {
      const p: { [key: string]: number } = {};
      pricingResponse.data.forEach(r => {
        p[r.grade] = r.price_per_liter;
      });
      setPrices(prev => ({ ...prev, ...p }));
    }
  }, [pricingResponse]);

  const handlePriceChange = (grade: string, val: string) => {
    const num = parseFloat(val);
    setPrices(prev => ({ ...prev, [grade]: isNaN(num) ? 0 : num }));
  };

  const handleSavePricing = async () => {
    const rules = Object.keys(prices).map(grade => ({ grade, price_per_liter: prices[grade] }));
    try {
      await updatePricing(rules).unwrap();
      toast.success("Pricing rules updated successfully!");
    } catch (err) {
      toast.error("Failed to update pricing rules.");
    }
  };

  const handleThemeChange = (mode: ThemeMode) => {
    dispatch(setTheme(mode));
    toast.success(`Theme updated to ${mode}`);
  };

  const handleSaveSettings = () => {
    toast.success("Account preferences saved successfully!");
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">System Preferences</h1>
        <p className="text-xs text-muted-foreground">Customize your console theme, alert triggers, and multi-factor credentials.</p>
      </div>

      <div className="flex flex-col gap-6 bg-card border rounded-xl p-6 shadow-sm">
        {/* Section 1: Custom Theme Toggling */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Sun className="h-4 w-4 text-primary" /> Visual Appearance Theme
          </h2>
          <p className="text-[11px] text-muted-foreground">Choose your portal visual theme. Selecting System Theme matches your OS style.</p>
          <div className="grid grid-cols-3 gap-3 max-w-md">
            <button
              onClick={() => handleThemeChange("light")}
              className={`rounded-lg border p-4 flex flex-col items-center gap-2 text-center transition-all ${
                theme === "light" ? "border-primary bg-primary/5 shadow-sm font-semibold text-primary" : "hover:bg-muted"
              }`}
            >
              <Sun className="h-5 w-5" />
              <span className="text-xs">Light Theme</span>
            </button>
            <button
              onClick={() => handleThemeChange("dark")}
              className={`rounded-lg border p-4 flex flex-col items-center gap-2 text-center transition-all ${
                theme === "dark" ? "border-primary bg-primary/5 shadow-sm font-semibold text-primary" : "hover:bg-muted"
              }`}
            >
              <Moon className="h-5 w-5" />
              <span className="text-xs">Dark Theme</span>
            </button>
            <button
              onClick={() => handleThemeChange("system")}
              className={`rounded-lg border p-4 flex flex-col items-center gap-2 text-center transition-all ${
                theme === "system" ? "border-primary bg-primary/5 shadow-sm font-semibold text-primary" : "hover:bg-muted"
              }`}
            >
              <Laptop className="h-5 w-5" />
              <span className="text-xs">System Default</span>
            </button>
          </div>
        </div>

        <div className="border-t my-2" />

        {/* Section 2: Alert Notification Toggles */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" /> Email Notification Alerts
          </h2>
          <div className="flex flex-col gap-4 max-w-xl">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs font-semibold">Security Alerts</p>
                <p className="text-[10px] text-muted-foreground">Receive critical notifications when user lockouts occur or passwords change.</p>
              </div>
              <button onClick={() => setNotifySecurity(!notifySecurity)} className="text-primary hover:text-primary/95">
                {notifySecurity ? <ToggleRight className="h-9 w-9" /> : <ToggleLeft className="h-9 w-9 text-muted-foreground/35" />}
              </button>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs font-semibold">User Activity Summaries</p>
                <p className="text-[10px] text-muted-foreground">Weekly newsletters summarizing created administrative accounts.</p>
              </div>
              <button onClick={() => setNotifyEmail(!notifyEmail)} className="text-primary hover:text-primary/95">
                {notifyEmail ? <ToggleRight className="h-9 w-9" /> : <ToggleLeft className="h-9 w-9 text-muted-foreground/35" />}
              </button>
            </div>
          </div>
        </div>

        <div className="border-t my-2" />

        {/* Section 3: Multi-Factor Authentication (MFA) */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" /> Security Verification (2FA)
          </h2>
          <div className="flex justify-between items-center max-w-xl">
            <div>
              <p className="text-xs font-semibold">Multi-Factor Authentication (MFA)</p>
              <p className="text-[10px] text-muted-foreground">Secure your console sign-ins by requesting authorization codes via authenticator apps.</p>
            </div>
            <button onClick={() => setMfaEnabled(!mfaEnabled)} className="text-primary hover:text-primary/95">
              {mfaEnabled ? <ToggleRight className="h-9 w-9" /> : <ToggleLeft className="h-9 w-9 text-muted-foreground/35" />}
            </button>
          </div>
        </div>

        <div className="border-t my-2" />

        {/* Section 4: Pricing Rules (Admin Only) */}
        {isAdmin && (
          <>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-primary" /> Pricing Rules Configuration
                  </h2>
                  <p className="text-[10px] text-muted-foreground mt-1">Manage payout rates for different grades of Used Cooking Oil (price per liter).</p>
                </div>
                <button
                  onClick={handleSavePricing}
                  disabled={isUpdatingPricing}
                  className="bg-primary hover:bg-primary/95 text-primary-foreground py-1.5 px-4 text-xs font-semibold rounded-lg shadow-sm disabled:opacity-50 transition-all"
                >
                  {isUpdatingPricing ? "Saving..." : "Save Pricing"}
                </button>
              </div>

              {isPricingLoading ? (
                <div className="h-20 flex items-center justify-center text-xs text-muted-foreground">
                  Loading pricing rules...
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
                  {["GRADE_A", "GRADE_B", "GRADE_C"].map((grade) => (
                    <div key={grade} className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        {grade.replace("_", " ")} Rate (₹/L)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-muted-foreground text-xs font-bold">₹</span>
                        <input
                          type="number"
                          value={prices[grade] === 0 ? '' : prices[grade]}
                          onChange={(e) => handlePriceChange(grade, e.target.value)}
                          className="w-full rounded-lg border bg-background pl-7 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-foreground font-mono"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="border-t my-2" />
          </>
        )}

        <div className="border-t pt-4 flex justify-end">
          <button
            onClick={handleSaveSettings}
            className="bg-primary hover:bg-primary/95 text-primary-foreground py-2 px-6 text-xs font-semibold rounded-lg shadow-md flex items-center gap-2 transition-all"
          >
            <SettingsIcon className="h-4 w-4" /> Save Account Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
