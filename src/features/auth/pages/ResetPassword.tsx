import React, { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useResetPasswordMutation } from "../../../services/api/authApi";
import { ShieldAlert, KeyRound, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const resetSchema = zod.object({
  password: zod
    .string()
    .min(10, "Password must be at least 10 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[a-z]/, "Must contain at least one lowercase letter")
    .regex(/[0-9]/, "Must contain at least one digit")
    .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
  confirmPassword: zod.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type ResetFormInputs = zod.infer<typeof resetSchema>;

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const token = searchParams.get("token") || "";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormInputs>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (data: ResetFormInputs) => {
    if (!token) {
      setErrorMessage("Reset token is missing or invalid.");
      return;
    }

    setErrorMessage(null);
    try {
      const response = await resetPassword({ token, password: data.password }).unwrap();
      if (response.success) {
        toast.success("Password has been reset successfully. Please sign in.");
        navigate("/login");
      }
    } catch (err: any) {
      setErrorMessage(err?.data?.message || "Failed to reset password. Try again.");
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
          <h1 className="text-2xl font-bold tracking-tight text-white mt-2">Reset Password</h1>
          <p className="text-sm text-slate-400">Enter a secure new password</p>
        </div>

        {errorMessage && (
          <div className="bg-red-950/20 border border-red-800/50 rounded-lg p-3 flex gap-3 text-red-400 text-xs">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {!token && (
          <div className="bg-red-950/20 border border-red-800/50 rounded-lg p-3 text-red-400 text-xs text-center font-semibold">
            Invalid or missing URL verification token.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-300">New Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••••••"
                {...register("password")}
                className="w-full rounded-lg bg-slate-950/50 border border-slate-800 py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            {errors.password && (
              <span className="text-[10px] text-red-400 font-semibold leading-normal">{errors.password.message}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-300">Confirm Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••••••"
                {...register("confirmPassword")}
                className="w-full rounded-lg bg-slate-950/50 border border-slate-800 py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            {errors.confirmPassword && (
              <span className="text-[10px] text-red-400 font-semibold">{errors.confirmPassword.message}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !token}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2.5 text-sm font-semibold tracking-wide shadow-lg disabled:opacity-50 transition-all mt-2"
          >
            {isLoading ? "Resetting Password..." : "Update Password"}
          </button>
        </form>

        <div className="text-center mt-2">
          <Link to="/login" className="text-xs text-slate-400 hover:underline">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
