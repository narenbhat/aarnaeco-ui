import React, { useState } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useForgotPasswordMutation } from "../../../services/api/authApi";
import { ShieldAlert, Mail, AlertTriangle, ArrowLeft } from "lucide-react";

const forgotSchema = zod.object({
  email: zod.string().min(1, "Email is required").email("Invalid email format"),
});

type ForgotFormInputs = zod.infer<typeof forgotSchema>;

const ForgotPassword: React.FC = () => {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormInputs>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotFormInputs) => {
    setSuccessMessage(null);
    setErrorMessage(null);
    try {
      await forgotPassword({ email: data.email }).unwrap();
      setSuccessMessage("If your account exists, a password reset link has been sent to your email.");
    } catch (err: any) {
      setErrorMessage(err?.data?.message || "Failed to trigger recovery. Try again.");
    }
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-blue-600/10 blur-[128px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-[128px] pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/40 border border-slate-800 backdrop-blur-xl rounded-2xl p-8 shadow-2xl relative z-10 flex flex-col gap-6">
        
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mt-2">Recover Password</h1>
          <p className="text-sm text-slate-400">Enter email to recover your account</p>
        </div>

        {successMessage && (
          <div className="bg-emerald-950/20 border border-emerald-800/50 rounded-lg p-3 flex gap-3 text-emerald-400 text-xs">
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="bg-red-950/20 border border-red-800/50 rounded-lg p-3 flex gap-3 text-red-400 text-xs">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {!successMessage && (
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                <input
                  type="email"
                  placeholder="jane.doe@example.com"
                  {...register("email")}
                  className="w-full rounded-lg bg-slate-950/50 border border-slate-800 py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                />
              </div>
              {errors.email && (
                <span className="text-[10px] text-red-400 font-semibold">{errors.email.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2.5 text-sm font-semibold tracking-wide shadow-lg disabled:opacity-50 transition-all mt-2"
            >
              {isLoading ? "Sending Link..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <div className="text-center mt-2">
          <Link to="/login" className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
