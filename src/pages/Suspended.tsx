import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { RootState } from "../app/store";
import { logout } from "../app/store/authSlice";
import { ShieldAlert, LogOut, Mail, PhoneCall } from "lucide-react";

const Suspended: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-red-600/5 blur-[128px] pointer-events-none" />
      
      <div className="w-full max-w-md bg-slate-900/40 border border-slate-800 backdrop-blur-xl rounded-2xl p-8 shadow-2xl relative z-10 flex flex-col gap-6 text-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-12 w-12 bg-destructive/10 border border-destructive/20 rounded-full flex items-center justify-center text-destructive shadow-md shadow-destructive/5 animate-pulse">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white mt-3">Account Suspended</h1>
          <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
            Your EcoLoop account has been temporarily suspended due to safety compliance updates or verification gaps.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-left text-xs text-slate-300 flex flex-col gap-3">
          <p className="font-semibold text-slate-200">How to restore access:</p>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            <span>compliance@ecoloop.in</span>
          </div>
          <div className="flex items-center gap-2">
            <PhoneCall className="h-4 w-4 text-primary" />
            <span>+91 44 2822 0044</span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 border border-slate-800 bg-slate-950/20 hover:bg-slate-900 rounded-lg py-2.5 text-xs font-semibold text-slate-300 transition-all cursor-pointer"
        >
          <LogOut className="h-4 w-4" /> Sign Out from Account
        </button>
      </div>
    </div>
  );
};

export default Suspended;
