import React, { useState, useRef } from "react";
import { useNavigate, Link, useSearchParams } from "react-router";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useLoginMutation } from "../../../services/api/authApi";
import { setCredentials } from "../../../app/store/authSlice";
import logoImg from "../../../assets/ecoloop.png";
import { ShieldAlert, KeyRound, Mail, AlertTriangle, Eye, EyeOff, Database, Truck, Sparkles, Lock } from "lucide-react";
import { toast } from "sonner";

const loginSchema = zod.object({
  email: zod.string().min(1, "Email is required").email("Invalid email format"),
  password: zod.string().min(1, "Password is required"),
  rememberMe: zod.boolean().optional(),
});

type LoginFormInputs = zod.infer<typeof loginSchema>;

const Login: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [login, { isLoading }] = useLoginMutation();
  const [loginError, setLoginError] = useState<string | null>(null);

  // Mouse tracking coords for premium interactive hover glow
  const cardRef = useRef<HTMLDivElement>(null);
  const [mouseCoords, setMouseCoords] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMouseCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const isExpired = searchParams.get("expired") === "true";

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormInputs) => {
    setLoginError(null);
    try {
      const response = await login({ email: data.email, password: data.password }).unwrap();
      if (response.success && response.data) {
        dispatch(
          setCredentials({
            user: response.data.user,
            access_token: response.data.access_token,
            refresh_token: response.data.refresh_token,
          })
        );
        toast.success(`Welcome back, ${response.data.user.first_name}!`);
        navigate("/dashboard");
      }
    } catch (err: any) {
      setLoginError(err?.data?.message || "Invalid email or password");
    }
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-slate-950 p-4 relative overflow-hidden font-sans">
      {/* Dynamic abstract grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-25" />

      {/* Background radial soft light blobs */}
      <div className="absolute top-1/4 left-1/4 h-[30rem] w-[30rem] rounded-full bg-blue-600/10 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-[30rem] w-[30rem] rounded-full bg-indigo-600/10 blur-[140px] pointer-events-none" />

      {/* Main card panel */}
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        className="w-full max-w-sm bg-slate-900/35 border border-slate-800/80 backdrop-blur-2xl rounded-2xl p-6 shadow-2xl relative z-10 transition-all duration-300 flex flex-col gap-5 hover:border-slate-700/60"
        style={{
          background: `radial-gradient(350px circle at ${mouseCoords.x}px ${mouseCoords.y}px, rgba(59, 130, 246, 0.045), rgba(15, 23, 42, 0.35))`
        }}
      >
        
        {/* Sleek brand title */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-xl overflow-hidden shrink-0 flex items-center justify-center bg-slate-950/40 border border-slate-800/50 p-1">
              <img src={logoImg} alt="EcoLoop Logo" className="h-full w-full object-contain" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-white">EcoLoop Admin</h1>
              <p className="text-[10px] text-slate-400">Circular Economy Node</p>
            </div>
          </div>
        </div>

        {/* Warning messages */}
        {isExpired && (
          <div className="bg-amber-950/20 border border-amber-800/40 rounded-lg p-2.5 flex gap-2 text-amber-400 text-[10px]">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Session expired. Please sign in again.</span>
          </div>
        )}

        {loginError && (
          <div className="bg-red-950/20 border border-red-800/40 rounded-lg p-2.5 flex gap-2 text-red-400 text-[10px]">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{loginError}</span>
          </div>
        )}

        {/* Content Box */}
        <div className="transition-all duration-300 overflow-hidden">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
            {/* Email */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register("email")}
                  className="w-full rounded-xl bg-slate-950/40 border border-slate-800 py-2 pl-9 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-transparent transition-all"
                />
              </div>
              {errors.email && (
                <span className="text-[9px] text-red-400 font-semibold">{errors.email.message}</span>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
                <Link to="/forgot-password" className="text-[9px] text-blue-400 hover:underline">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  {...register("password")}
                  className="w-full rounded-xl bg-slate-950/40 border border-slate-800 py-2 pl-9 pr-9 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <span className="text-[9px] text-red-400 font-semibold">{errors.password.message}</span>
              )}
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="rememberMe"
                {...register("rememberMe")}
                className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-blue-600 focus:ring-offset-slate-900 h-3.5 w-3.5"
              />
              <label htmlFor="rememberMe" className="text-[10px] text-slate-400 select-none cursor-pointer">
                Remember my session
              </label>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-xl py-2 text-xs font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-1 cursor-pointer flex items-center justify-center gap-1.5"
            >
              {isLoading ? "Signing in..." : <>Sign In <Lock className="h-3.5 w-3.5" /></>}
            </button>

            {/* Register Link */}
            <div className="text-center text-[10px] text-slate-400 mt-1">
              New to console?{" "}
              <Link to="/register" className="text-blue-400 hover:underline font-semibold">
                Create Account
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
