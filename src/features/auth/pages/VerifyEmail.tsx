import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { useVerifyEmailMutation } from "../../../services/api/authApi";
import { ShieldAlert, CheckCircle, XCircle, Loader2 } from "lucide-react";

const VerifyEmail: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [verifyEmail] = useVerifyEmailMutation();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState<string>("Verifying your email address...");
  const hasTriggered = useRef(false);

  const token = searchParams.get("token") || "";

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Verification token is missing.");
      return;
    }

    if (hasTriggered.current) return;
    hasTriggered.current = true;

    const performVerification = async () => {
      try {
        const response = await verifyEmail(token).unwrap();
        if (response.success) {
          setStatus("success");
          setMessage("Your email address has been verified successfully!");
        }
      } catch (err: any) {
        setStatus("error");
        setMessage(err?.data?.message || "Verification failed. The token may be expired or invalid.");
      }
    };

    performVerification();
  }, [token, verifyEmail]);

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-blue-600/10 blur-[128px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-[128px] pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/40 border border-slate-800 backdrop-blur-xl rounded-2xl p-8 shadow-2xl relative z-10 flex flex-col gap-6 items-center text-center">
        <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
          <ShieldAlert className="h-6 w-6" />
        </div>

        {status === "loading" && (
          <div className="flex flex-col items-center gap-3 mt-4">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            <h2 className="text-xl font-bold text-white">Verifying Email...</h2>
            <p className="text-sm text-slate-400">{message}</p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center gap-3 mt-4">
            <CheckCircle className="h-12 w-12 text-emerald-500" />
            <h2 className="text-xl font-bold text-white">Verification Complete!</h2>
            <p className="text-sm text-slate-400 px-4">{message}</p>
            <Link
              to="/login"
              className="mt-4 bg-blue-600 hover:bg-blue-500 text-white rounded-lg px-6 py-2 text-sm font-semibold transition-all"
            >
              Sign In
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center gap-3 mt-4">
            <XCircle className="h-12 w-12 text-red-500" />
            <h2 className="text-xl font-bold text-white">Verification Failed</h2>
            <p className="text-sm text-slate-400 px-4">{message}</p>
            <Link
              to="/login"
              className="mt-4 bg-slate-800 hover:bg-slate-700 text-white rounded-lg px-6 py-2 text-sm font-semibold transition-all"
            >
              Back to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
