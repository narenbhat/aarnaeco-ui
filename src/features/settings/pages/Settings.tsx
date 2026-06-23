import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../app/store";
import { setTheme, ThemeMode } from "../../../app/store/uiSlice";
import { Settings as SettingsIcon, Sun, Moon, Laptop, Bell, Shield, ToggleLeft, ToggleRight } from "lucide-react";
import { toast } from "sonner";

const Settings: React.FC = () => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state: RootState) => state.ui);

  // Local settings toggles
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifySecurity, setNotifySecurity] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);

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
