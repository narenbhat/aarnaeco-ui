import React from "react";
import logoImg from "../../assets/ecoloop.png";

interface LogoSpinnerProps {
  size?: number;
  fullScreen?: boolean;
}

export const LogoSpinner: React.FC<LogoSpinnerProps> = ({
  size = 60,
  fullScreen = false,
}) => {
  const containerClassName = fullScreen
    ? "flex h-screen w-screen flex-col items-center justify-center relative overflow-hidden bg-[#090e1a] font-sans"
    : "flex flex-col items-center justify-center relative font-sans p-6 rounded-3xl bg-[#0d1527]/30 border border-white/5 backdrop-blur-sm";

  return (
    <div className={containerClassName}>
      {/* Background Enhancements for FullScreen */}
      {fullScreen && (
        <>
          {/* Radial brand glow spotlight */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: "radial-gradient(circle at center, rgba(16, 185, 129, 0.08) 0%, rgba(9, 14, 26, 1) 70%)"
          }} />
          {/* Grid mesh pattern */}
          <div className="absolute inset-0 pointer-events-none opacity-20" style={{
            backgroundImage: "linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)",
            backgroundSize: "24px 24px"
          }} />
        </>
      )}

      {/* Dynamic Keyframes Injection */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes webRotateCW {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes webRotateCCW {
            0% { transform: rotate(360deg); }
            100% { transform: rotate(0deg); }
          }
          @keyframes webPulseGlow {
            0%, 100% {
              transform: scale(0.96);
              filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.15));
            }
            50% {
              transform: scale(1.04);
              filter: drop-shadow(0 0 25px rgba(16, 185, 129, 0.45));
            }
          }
          @keyframes webLoadingBar {
            0% { width: 0%; }
            50% { width: 70%; }
            100% { width: 100%; }
          }
          .web-spinner-ring-outer {
            animation: webRotateCW 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }
          .web-spinner-ring-inner {
            animation: webRotateCCW 1.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }
          .web-spinner-logo-pulse {
            animation: webPulseGlow 2s ease-in-out infinite;
          }
        `,
      }} />

      <div
        className="relative flex items-center justify-center"
        style={{
          width: `${size * 1.8}px`,
          height: `${size * 1.8}px`,
        }}
      >
        {/* Outer Ring: Slow clockwise rotating gradient border */}
        <div
          className="web-spinner-ring-outer absolute rounded-full border border-dashed border-emerald-500/20 border-t-emerald-400 border-r-teal-400"
          style={{
            width: `${size * 1.5}px`,
            height: `${size * 1.5}px`,
            boxShadow: "0 0 30px rgba(16, 185, 129, 0.05)",
          }}
        />

        {/* Inner Ring: Fast counter-clockwise rotating dash segment */}
        <div
          className="web-spinner-ring-inner absolute rounded-full border-2 border-transparent border-b-emerald-400/60 border-l-teal-400/60"
          style={{
            width: `${size * 1.25}px`,
            height: `${size * 1.25}px`,
          }}
        />

        {/* Center Logo Container with premium glassmorphism */}
        <div
          className="web-spinner-logo-pulse flex items-center justify-center bg-slate-955 border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-lg"
          style={{
            width: `${size}px`,
            height: `${size}px`,
          }}
        >
          <img
            src={logoImg}
            alt="EcoLoop Logo"
            style={{
              width: `${size * 0.72}px`,
              height: `${size * 0.72}px`,
              objectFit: "contain",
            }}
          />
        </div>
      </div>

      {/* Decorative Brand Text & Minimalist Progress Bar for FullScreen loader */}
      {fullScreen && (
        <div className="mt-8 flex flex-col items-center gap-3 select-none">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold tracking-[0.3em] text-emerald-400 uppercase">
              EcoLoop System
            </span>
            <span className="text-xs text-slate-400 mt-1 font-light tracking-wide animate-pulse">
              Securing circular transaction pipeline...
            </span>
          </div>
          
          {/* Minimalist modern progress bar */}
          <div className="w-48 h-[2px] bg-slate-800 rounded-full overflow-hidden relative">
            <div 
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
              style={{
                animation: "webLoadingBar 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
