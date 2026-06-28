import React, { useState, useRef } from "react";
import { useNavigate, Link, useSearchParams } from "react-router";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useLoginMutation } from "../../../services/api/authApi";
import { setCredentials } from "../../../app/store/authSlice";
import logoImg from "../../../assets/aarnaeco-logo.png";
import {
  KeyRound,
  Mail,
  AlertTriangle,
  Eye,
  EyeOff,
  ArrowRight,
  Leaf,
  Recycle,
  BarChart3,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

const loginSchema = zod.object({
  email: zod.string().min(1, "Email is required").email("Invalid email format"),
  password: zod.string().min(1, "Password is required"),
  rememberMe: zod.boolean().optional(),
});

type LoginFormInputs = zod.infer<typeof loginSchema>;

const FEATURES = [
  {
    icon: Recycle,
    title: "Circular Economy",
    desc: "Full traceability from oil collection to bio-diesel refining.",
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    desc: "Live dashboards for silo levels, payouts, and ESG metrics.",
  },
  {
    icon: ShieldCheck,
    title: "Compliance Ready",
    desc: "FSSAI RUCO records and SPCB receipts auto-generated.",
  },
];

const Login: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [login, { isLoading }] = useLoginMutation();
  const [loginError, setLoginError] = useState<string | null>(null);

  const formRef = useRef<HTMLDivElement>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!formRef.current) return;
    const rect = formRef.current.getBoundingClientRect();
    setMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const isExpired = searchParams.get("expired") === "true";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const onSubmit = async (data: LoginFormInputs) => {
    setLoginError(null);
    try {
      const response = await login({
        email: data.email,
        password: data.password,
      }).unwrap();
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
    <div className="flex min-h-screen w-screen font-sans overflow-hidden bg-[#05060a]">

      {/* ── Left Panel: Brand Story ── */}
      <div className="hidden lg:flex flex-col justify-between w-[52%] relative overflow-hidden px-16 py-14 bg-gradient-to-br from-[#06100d] via-[#07130f] to-[#050a08]">

        {/* Ambient mesh lights */}
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-emerald-500/8 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-green-600/6 blur-[100px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-teal-500/4 blur-[160px] pointer-events-none" />

        {/* Subtle grid overlay */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(52,211,153,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(52,211,153,.5) 1px,transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />

        {/* Brand Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-emerald-800/40 bg-black/30 shadow-lg shadow-emerald-900/30">
            <img src={logoImg} alt="Aarna Eco" className="w-full h-full object-cover" />
          </div>
          <div>
            <span className="text-white font-extrabold text-base tracking-tight">Aarna Eco</span>
            <span className="text-emerald-400/70 text-[10px] font-mono uppercase tracking-widest block leading-none mt-0.5">Client Operations Portal</span>
          </div>
        </div>

        {/* Hero Text */}
        <div className="flex flex-col gap-8 relative z-10">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full w-fit">
              <Leaf size={11} className="text-emerald-400" />
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Bio-Energy Grid</span>
            </div>
            <h1 className="text-4xl font-extrabold text-white leading-[1.15] tracking-tight">
              Circular supply.<br />
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                Verified at every node.
              </span>
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              AarnaEco's operations console connects oil generators, logistics collectors, and bio-diesel refiners into one transparent, traceable loop.
            </p>
          </div>

          {/* Feature pills */}
          <div className="flex flex-col gap-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.06] backdrop-blur-sm"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon size={14} className="text-emerald-400" />
                </div>
                <div>
                  <p className="text-white text-xs font-bold">{title}</p>
                  <p className="text-slate-400 text-[11px] mt-0.5 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p className="text-[10px] text-slate-600">
            © {new Date().getFullYear()} AarnaEco Pvt. Ltd. All rights reserved.
          </p>
        </div>
      </div>

      {/* ── Right Panel: Login Form ── */}
      <div className="flex flex-1 items-center justify-center p-6 relative bg-[#060810]">

        {/* Background blobs */}
        <div className="absolute top-1/4 right-1/4 w-72 h-72 rounded-full bg-blue-700/8 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 rounded-full bg-indigo-700/6 blur-[100px] pointer-events-none" />

        {/* Mobile logo */}
        <div className="absolute top-6 left-6 flex items-center gap-2.5 lg:hidden">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-emerald-800/40 bg-black/30">
            <img src={logoImg} alt="Aarna Eco" className="w-full h-full object-cover" />
          </div>
          <span className="text-white font-extrabold text-sm tracking-tight">Aarna Eco</span>
        </div>

        {/* Form card */}
        <div
          ref={formRef}
          onMouseMove={handleMouseMove}
          className="w-full max-w-[400px] relative z-10"
        >
          {/* Interactive glow on hover */}
          <div
            className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(280px circle at ${mouse.x}px ${mouse.y}px, rgba(52,211,153,0.06), transparent 80%)`,
            }}
          />

          <div className="bg-white/[0.03] border border-white/[0.08] backdrop-blur-xl rounded-2xl p-8 shadow-2xl shadow-black/60 flex flex-col gap-6">

            {/* Header */}
            <div className="flex flex-col gap-1.5">
              <h2 className="text-xl font-extrabold text-white tracking-tight">Sign in to console</h2>
              <p className="text-sm text-slate-400">Access your operations dashboard</p>
            </div>

            {/* Alert banners */}
            {isExpired && (
              <div className="flex items-start gap-2.5 bg-amber-500/8 border border-amber-500/20 rounded-xl px-4 py-3">
                <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-amber-300 text-xs leading-relaxed">Session expired. Please sign in again to continue.</p>
              </div>
            )}
            {loginError && (
              <div className="flex items-start gap-2.5 bg-red-500/8 border border-red-500/20 rounded-xl px-4 py-3">
                <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                <p className="text-red-300 text-xs leading-relaxed">{loginError}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
                  <input
                    type="email"
                    placeholder="you@company.com"
                    autoComplete="email"
                    {...register("email")}
                    className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-emerald-500/50 focus:bg-white/[0.06] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                </div>
                {errors.email && (
                  <span className="text-[11px] text-red-400 font-medium">{errors.email.message}</span>
                )}
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative group">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    {...register("password")}
                    className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-emerald-500/50 focus:bg-white/[0.06] rounded-xl py-3 pl-10 pr-11 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <span className="text-[11px] text-red-400 font-medium">{errors.password.message}</span>
                )}
              </div>

              {/* Remember me */}
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  id="rememberMe"
                  {...register("rememberMe")}
                  className="w-4 h-4 rounded bg-white/5 border border-white/10 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-0 accent-emerald-500"
                />
                <label htmlFor="rememberMe" className="text-xs text-slate-400 select-none cursor-pointer">
                  Keep me signed in for 30 days
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white rounded-xl py-3 text-sm font-bold shadow-lg shadow-emerald-900/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in…
                  </span>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-[10px] text-slate-600 font-mono uppercase tracking-widest">secure</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>

            {/* Footer note */}
            <p className="text-center text-[11px] text-slate-500">
              Need access?{" "}
              <span className="text-slate-400 font-semibold">Contact your administrator</span>
              {" "}to get an account.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
