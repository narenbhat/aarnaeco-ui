import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link, useSearchParams } from "react-router";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as zod from "zod";
import { useLoginMutation } from "../../../services/api/authApi";
import { setCredentials } from "../../../app/store/authSlice";
import logoImg from "../../../assets/aarnaeco-logo.png";
import { Eye, EyeOff, AlertCircle, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const loginSchema = zod.object({
  email: zod.string().min(1, "Email is required").email("Invalid email format"),
  password: zod.string().min(1, "Password is required"),
  rememberMe: zod.boolean().optional(),
});

type LoginFormInputs = zod.infer<typeof loginSchema>;

/* ─── Animated stat counter ─── */
function Counter({ end, suffix = "" }: { end: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = end / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 24);
    return () => clearInterval(timer);
  }, [end]);
  return <>{count.toLocaleString("en-IN")}{suffix}</>;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [login, { isLoading }] = useLoginMutation();
  const [loginError, setLoginError] = useState<string | null>(null);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passFocused, setPassFocused] = useState(false);
  const [emailVal, setEmailVal] = useState("");
  const [passVal, setPassVal] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Subtle card perspective tilt on mouse move
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    setTilt({ x: dy * -4, y: dx * 4 });
  };
  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const isExpired = searchParams.get("expired") === "true";

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const onSubmit = async (data: LoginFormInputs) => {
    setLoginError(null);
    try {
      const res = await login({ email: data.email, password: data.password }).unwrap();
      if (res.success && res.data) {
        dispatch(setCredentials({
          user: res.data.user,
          access_token: res.data.access_token,
          refresh_token: res.data.refresh_token,
        }));
        toast.success(`Welcome back, ${res.data.user.first_name}!`);
        navigate("/dashboard");
      }
    } catch (err: any) {
      setLoginError(err?.data?.message || "Invalid credentials. Please try again.");
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      className="relative min-h-screen w-screen overflow-hidden flex flex-col items-center justify-center"
      style={{ background: "radial-gradient(ellipse 120% 80% at 50% -10%, #0a1f14 0%, #030507 55%, #020304 100%)" }}
    >
      {/* ── CSS Keyframes injected inline ── */}
      <style>{`
        @keyframes orb1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(60px,-40px) scale(1.15)} }
        @keyframes orb2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-50px,60px) scale(1.1)} }
        @keyframes orb3 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(40px,50px) scale(1.08)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes pulse-ring { 0%{transform:scale(1);opacity:.5} 100%{transform:scale(1.35);opacity:0} }
        @keyframes float { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-8px)} }
        .fade-up-1{animation:fadeUp .6s ease both .1s}
        .fade-up-2{animation:fadeUp .6s ease both .2s}
        .fade-up-3{animation:fadeUp .6s ease both .35s}
        .fade-up-4{animation:fadeUp .6s ease both .5s}
        .fade-up-5{animation:fadeUp .6s ease both .65s}
        .shimmer-btn{background-size:200% auto;animation:shimmer 3s linear infinite}
        .float-logo{animation:float 5s ease-in-out infinite}
        .input-field{
          width:100%; padding:14px 16px 14px 16px;
          background:rgba(255,255,255,0.04);
          border:1px solid rgba(255,255,255,0.09);
          border-radius:12px; color:#fff; font-size:14px;
          outline:none; transition:all .2s ease;
          -webkit-appearance:none;
        }
        .input-field::placeholder{color:rgba(255,255,255,0.2)}
        .input-field:focus{
          border-color:rgba(52,211,153,0.5);
          background:rgba(52,211,153,0.04);
          box-shadow:0 0 0 3px rgba(52,211,153,0.08);
        }
        .input-field.error{border-color:rgba(248,113,113,0.5)}
        .noise-overlay{
          position:absolute;inset:0;pointer-events:none;z-index:1;
          background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          opacity:.4;
        }
      `}</style>

      {/* ── Ambient orbs ── */}
      <div style={{ position:"absolute",top:"-15%",left:"-10%",width:700,height:700,borderRadius:"50%",background:"radial-gradient(circle,rgba(16,185,129,0.12) 0%,transparent 70%)",filter:"blur(60px)",animation:"orb1 18s ease-in-out infinite",pointerEvents:"none" }} />
      <div style={{ position:"absolute",bottom:"-20%",right:"-5%",width:600,height:600,borderRadius:"50%",background:"radial-gradient(circle,rgba(20,184,166,0.09) 0%,transparent 70%)",filter:"blur(80px)",animation:"orb2 22s ease-in-out infinite",pointerEvents:"none" }} />
      <div style={{ position:"absolute",top:"40%",right:"20%",width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(6,78,59,0.15) 0%,transparent 70%)",filter:"blur(60px)",animation:"orb3 15s ease-in-out infinite",pointerEvents:"none" }} />

      {/* Noise texture */}
      <div className="noise-overlay" />

      {/* Subtle dot grid */}
      <div style={{
        position:"absolute",inset:0,pointerEvents:"none",zIndex:0,
        backgroundImage:"radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
        backgroundSize:"36px 36px",
        maskImage:"radial-gradient(ellipse 80% 70% at 50% 50%, black 30%, transparent 100%)"
      }} />

      {/* ── Top nav ── */}
      <div className="fade-up-1 absolute top-0 left-0 right-0 flex items-center justify-between px-8 py-5 z-20">
        <div className="flex items-center gap-2.5">
          <div className="float-logo w-8 h-8 rounded-xl overflow-hidden border border-emerald-800/30 shadow-lg shadow-emerald-900/30">
            <img src={logoImg} alt="Aarna Eco" className="w-full h-full object-cover" />
          </div>
          <span className="text-white/80 font-bold text-sm tracking-tight">Aarna Eco</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-800/30 bg-emerald-950/30">
          {/* Pulse dot */}
          <div className="relative w-2 h-2">
            <div className="absolute inset-0 rounded-full bg-emerald-400" style={{ animation:"pulse-ring 1.5s ease-out infinite" }} />
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
          </div>
          <span className="text-emerald-400 text-[11px] font-mono font-semibold tracking-wider">All systems operational</span>
        </div>
      </div>

      {/* ── Main centered area ── */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-16">

        {/* ── Left: Brand statement ── */}
        <div className="hidden lg:flex flex-col gap-8 flex-1 pr-8">
          <div className="fade-up-1 flex flex-col gap-3">
            <p className="text-emerald-400/80 text-xs font-mono font-bold uppercase tracking-[0.2em]">
              Operations Console · v2.4
            </p>
            <h1 className="text-5xl font-extrabold text-white leading-[1.1] tracking-tight">
              The circular<br />
              <span style={{
                background:"linear-gradient(135deg, #34d399 0%, #14b8a6 40%, #6ee7b7 100%)",
                WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",backgroundClip:"text"
              }}>
                energy loop,
              </span><br />
              <span className="text-white/60">optimised.</span>
            </h1>
            <p className="text-white/40 text-sm leading-relaxed max-w-xs">
              India's first verified used cooking oil aggregation and bio-energy conversion network.
            </p>
          </div>

          {/* Live stats */}
          <div className="fade-up-2 grid grid-cols-2 gap-4">
            {[
              { label: "Litres Collected", end: 2185420, suffix: "+" },
              { label: "Active Partners", end: 537, suffix: "" },
              { label: "CO₂ Prevented (kg)", end: 524501, suffix: "+" },
              { label: "Cities Live", end: 14, suffix: "" },
            ].map(({ label, end, suffix }) => (
              <div key={label} style={{
                background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",
                borderRadius:14,padding:"16px 18px"
              }}>
                <p className="text-[22px] font-extrabold text-white font-mono">
                  <Counter end={end} suffix={suffix} />
                </p>
                <p className="text-[11px] text-white/30 mt-1 font-medium">{label}</p>
              </div>
            ))}
          </div>

          {/* Trust bar */}
          <div className="fade-up-3 flex items-center gap-3">
            <div className="flex -space-x-2">
              {["#10b981","#14b8a6","#059669","#0d9488"].map((c, i) => (
                <div key={i} style={{
                  width:28,height:28,borderRadius:"50%",background:c,
                  border:"2px solid #030507",display:"flex",alignItems:"center",
                  justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff"
                }}>
                  {["R","C","K","D"][i]}
                </div>
              ))}
            </div>
            <p className="text-[12px] text-white/35">
              <span className="text-white/60 font-semibold">500+ businesses</span> tracking supply in real-time
            </p>
          </div>
        </div>

        {/* ── Right: Login card ── */}
        <div
          className="fade-up-2 w-full max-w-[420px] flex-shrink-0"
          style={{ transform:`perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, transition:"transform .15s ease" }}
        >
          <div style={{
            background:"rgba(255,255,255,0.035)",
            backdropFilter:"blur(28px) saturate(160%)",
            WebkitBackdropFilter:"blur(28px) saturate(160%)",
            border:"1px solid rgba(255,255,255,0.09)",
            borderRadius:24,padding:"36px 36px 32px",
            boxShadow:"0 32px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04) inset"
          }}>

            {/* Card header */}
            <div className="fade-up-2 flex flex-col gap-1 mb-8">
              <h2 className="text-[22px] font-extrabold text-white tracking-tight">Sign in</h2>
              <p className="text-sm text-white/40">Access your operations dashboard</p>
            </div>

            {/* Alerts */}
            {(isExpired || loginError) && (
              <div className="fade-up-3 flex items-start gap-3 mb-6 px-4 py-3.5 rounded-xl"
                style={{ background:"rgba(239,68,68,0.07)", border:"1px solid rgba(239,68,68,0.18)" }}>
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                <p className="text-xs text-red-300 leading-relaxed">
                  {isExpired ? "Your session expired. Please sign in again." : loginError}
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">

              {/* Email field */}
              <div className="fade-up-3 flex flex-col gap-2">
                <label style={{
                  fontSize:11,fontWeight:700,color:"rgba(255,255,255,0.45)",
                  textTransform:"uppercase",letterSpacing:"0.1em"
                }}>
                  Email
                </label>
                <input
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  className={`input-field${errors.email ? " error" : ""}`}
                  {...register("email", {
                    onChange: (e) => setEmailVal(e.target.value)
                  })}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                />
                {errors.email && (
                  <p style={{fontSize:11,color:"rgba(252,165,165,0.9)",fontWeight:500}}>{errors.email.message}</p>
                )}
              </div>

              {/* Password field */}
              <div className="fade-up-4 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label style={{
                    fontSize:11,fontWeight:700,color:"rgba(255,255,255,0.45)",
                    textTransform:"uppercase",letterSpacing:"0.1em"
                  }}>
                    Password
                  </label>
                  <Link to="/forgot-password" style={{
                    fontSize:12,color:"rgba(52,211,153,0.8)",fontWeight:600,
                    transition:"color .15s"
                  }}
                    onMouseEnter={e => (e.currentTarget.style.color = "rgba(52,211,153,1)")}
                    onMouseLeave={e => (e.currentTarget.style.color = "rgba(52,211,153,0.8)")}
                  >
                    Forgot password?
                  </Link>
                </div>
                <div style={{ position:"relative" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••"
                    autoComplete="current-password"
                    className={`input-field${errors.password ? " error" : ""}`}
                    style={{ paddingRight:48 }}
                    {...register("password", {
                      onChange: (e) => setPassVal(e.target.value)
                    })}
                    onFocus={() => setPassFocused(true)}
                    onBlur={() => setPassFocused(false)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position:"absolute",right:14,top:"50%",transform:"translateY(-50%)",
                      color:"rgba(255,255,255,0.3)",background:"none",border:"none",
                      cursor:"pointer",display:"flex",padding:4,transition:"color .15s"
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,255,255,0.7)")}
                    onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.3)")}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p style={{fontSize:11,color:"rgba(252,165,165,0.9)",fontWeight:500}}>{errors.password.message}</p>
                )}
              </div>

              {/* Remember me */}
              <div className="fade-up-4 flex items-center gap-2.5">
                <input
                  type="checkbox"
                  id="rememberMe"
                  {...register("rememberMe")}
                  style={{
                    width:15,height:15,accentColor:"#10b981",
                    borderRadius:4,cursor:"pointer"
                  }}
                />
                <label htmlFor="rememberMe" style={{
                  fontSize:12,color:"rgba(255,255,255,0.35)",cursor:"pointer",userSelect:"none"
                }}>
                  Keep me signed in
                </label>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isLoading}
                className="shimmer-btn fade-up-5"
                style={{
                  marginTop:4,width:"100%",
                  padding:"14px 20px",borderRadius:12,border:"none",
                  background:"linear-gradient(135deg, #059669 0%, #10b981 40%, #34d399 80%, #10b981 100%)",
                  backgroundSize:"200% auto",
                  color:"#fff",fontSize:14,fontWeight:700,
                  cursor:isLoading ? "not-allowed" : "pointer",
                  opacity:isLoading ? 0.7 : 1,
                  display:"flex",alignItems:"center",justifyContent:"center",gap:8,
                  boxShadow:"0 8px 30px rgba(16,185,129,0.35), 0 2px 8px rgba(16,185,129,0.2)",
                  transition:"transform .15s, box-shadow .15s",
                }}
                onMouseEnter={e => {
                  if (!isLoading) {
                    (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 40px rgba(16,185,129,0.45), 0 4px 12px rgba(16,185,129,0.25)";
                  }
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 30px rgba(16,185,129,0.35), 0 2px 8px rgba(16,185,129,0.2)";
                }}
                onMouseDown={e => (e.currentTarget.style.transform = "translateY(1px)")}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin" style={{width:16,height:16}} viewBox="0 0 24 24" fill="none">
                      <circle opacity={0.25} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path opacity={0.75} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"/>
                    </svg>
                    Authenticating…
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight size={16} strokeWidth={2.5} />
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-7 pt-6" style={{ borderTop:"1px solid rgba(255,255,255,0.06)" }}>
              <p style={{ textAlign:"center",fontSize:12,color:"rgba(255,255,255,0.22)" }}>
                Need access?{" "}
                <span style={{ color:"rgba(255,255,255,0.45)",fontWeight:600 }}>
                  Contact your administrator
                </span>
              </p>
            </div>
          </div>

          {/* Below-card trust strip */}
          <div className="fade-up-5 flex items-center justify-center gap-5 mt-5">
            {["🔒 256-bit TLS", "✓ FSSAI Compliant", "◉ SPCB Registered"].map((label) => (
              <span key={label} style={{
                fontSize:10,color:"rgba(255,255,255,0.2)",fontWeight:600,
                letterSpacing:"0.05em",fontFamily:"monospace"
              }}>
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom gradient fade ── */}
      <div style={{
        position:"absolute",bottom:0,left:0,right:0,height:160,pointerEvents:"none",zIndex:5,
        background:"linear-gradient(to top, rgba(2,3,4,0.8) 0%, transparent 100%)"
      }} />
    </div>
  );
};

export default Login;
