import React from "react";
import { useNavigate } from "react-router";
import { ShieldAlert, RefreshCw, Home } from "lucide-react";

const InternalServerError: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen w-screen flex-col items-center justify-center bg-slate-950 p-4 text-center select-none relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-amber-600/5 blur-[128px]" />

      <div className="w-full max-w-md bg-slate-900/40 border border-slate-800 backdrop-blur-xl rounded-2xl p-8 shadow-2xl relative z-10 flex flex-col items-center gap-6">
        <div className="h-16 w-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center border border-amber-500/20 shadow-md">
          <ShieldAlert className="h-8 w-8 text-amber-500" />
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-white">500</h1>
          <h2 className="text-lg font-bold text-white">Server Error</h2>
          <p className="text-xs text-slate-400 px-4 leading-relaxed">
            An unexpected error occurred on our servers. We are investigating the issue. Please try reloading the page.
          </p>
        </div>

        <div className="flex gap-3 w-full mt-2">
          <button
            onClick={() => window.location.reload()}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-950/50 hover:bg-slate-900/50 text-slate-300 py-2.5 text-xs font-semibold shadow-sm transition-all"
          >
            <RefreshCw className="h-4 w-4" /> Reload Page
          </button>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white py-2.5 text-xs font-semibold shadow-md transition-all"
          >
            <Home className="h-4 w-4" /> Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default InternalServerError;
