import React, { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useRegisterMutation } from "../../../services/api/authApi";
import { ShieldAlert, KeyRound, Mail, User, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const registerSchema = zod.object({
  email: zod.string().min(1, "Email is required").email("Invalid email format"),
  password: zod
    .string()
    .min(10, "Password must be at least 10 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[a-z]/, "Must contain at least one lowercase letter")
    .regex(/[0-9]/, "Must contain at least one digit")
    .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
  first_name: zod.string().min(1, "First name is required"),
  last_name: zod.string().min(1, "Last name is required"),
});

type RegisterFormInputs = zod.infer<typeof registerSchema>;

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormInputs) => {
    setErrorMessage(null);
    try {
      const response = await registerUser(data).unwrap();
      if (response.success) {
        toast.success("Account created successfully! A verification email has been sent.");
        navigate("/login");
      }
    } catch (err: any) {
      setErrorMessage(err?.data?.message || "Registration failed. Try again.");
    }
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-slate-950 p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-blue-600/10 blur-[128px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-[128px] pointer-events-none" />

      <div className="w-full max-w-lg bg-slate-900/40 border border-slate-800 backdrop-blur-xl rounded-2xl p-8 shadow-2xl relative z-10 flex flex-col gap-6">
        
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mt-2">Create Account</h1>
          <p className="text-sm text-slate-400">Register for B2B Management Console</p>
        </div>

        {errorMessage && (
          <div className="bg-red-950/20 border border-red-800/50 rounded-lg p-3 flex gap-3 text-red-400 text-xs">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="flex flex-col gap-1.5 md:col-span-1">
            <label className="text-xs font-semibold text-slate-300">First Name</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
              <input
                type="text"
                placeholder="Jane"
                {...register("first_name")}
                className="w-full rounded-lg bg-slate-950/50 border border-slate-800 py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            {errors.first_name && (
              <span className="text-[10px] text-red-400 font-semibold">{errors.first_name.message}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5 md:col-span-1">
            <label className="text-xs font-semibold text-slate-300">Last Name</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
              <input
                type="text"
                placeholder="Doe"
                {...register("last_name")}
                className="w-full rounded-lg bg-slate-950/50 border border-slate-800 py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            {errors.last_name && (
              <span className="text-[10px] text-red-400 font-semibold">{errors.last_name.message}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-300">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
              <input
                type="email"
                placeholder="jane.doe@example.com"
                {...register("email")}
                className="w-full rounded-lg bg-slate-950/50 border border-slate-800 py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            {errors.email && (
              <span className="text-[10px] text-red-400 font-semibold">{errors.email.message}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-300">Password</label>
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

          <button
            type="submit"
            disabled={isLoading}
            className="w-full md:col-span-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2.5 text-sm font-semibold tracking-wide shadow-lg disabled:opacity-50 transition-all mt-2"
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 mt-2">
          Already registered?{" "}
          <Link to="/login" className="text-blue-400 hover:underline font-semibold">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
