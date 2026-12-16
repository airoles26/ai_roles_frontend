import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/api";

export default function Index() {
  const [destination, setDestination] = useState(null);

  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      const token =
        localStorage.getItem("access") ||
        sessionStorage.getItem("access");

      // Visitors can browse the public homepage.
      if (!token) {
        if (active) setDestination("/home");
        return;
      }

      try {
        const { data } = await api.get("/auth/me/");

        if (!active) return;

        const user = data.user || data;

        switch (user.role) {
          case "employer":
            setDestination("/employer/dashboard");
            break;

          case "job_seeker":
            setDestination("/jobseeker/dashboard");
            break;

          default:
            setDestination("/home");
        }
      } catch (error) {
        if (!active) return;

        if ([401, 403].includes(error.response?.status)) {
          localStorage.removeItem("access");
          sessionStorage.removeItem("access");
        }

        // Keep the public homepage accessible.
        setDestination("/home");
      }
    };

    checkAuth();

    return () => {
      active = false;
    };
  }, []);

  if (destination) {
    return <Navigate to={destination} replace />;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8F9FE] px-5"
    >
      {/* Background decorations */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#5145E5]/10 blur-[120px]" />

      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#14E0C8]/10 blur-[120px]" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5145E5]/[0.04] blur-[90px]" />

      {/* Loading content */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">

        {/* Animated logo */}
        <div className="relative flex h-28 w-28 items-center justify-center">

          {/* Outer ring */}
          <div className="absolute inset-0 rounded-full border-[3px] border-[#5145E5]/10" />

          {/* Spinning ring */}
          <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-r-[#14E0C8] border-t-[#5145E5] motion-reduce:animate-none" />

          {/* Quantahire logo */}
          <div className="flex h-[86px] w-[86px] items-center justify-center rounded-full border border-indigo-50 bg-white shadow-xl shadow-[#5145E5]/10">
            <img
              src="/favicon.png"
              alt="Quantahire logo"
              className="h-12 w-12 object-contain"
            />
          </div>
        </div>

        {/* Brand name */}
        <h1 className="mt-7 text-3xl font-extrabold tracking-tight text-[#18124A]">
          Quanta<span className="text-[#5145E5]">hire</span>
        </h1>

        {/* Brand description */}
        <p className="mt-2 text-xs font-semibold tracking-wide text-slate-500">
          Quantum-powered careers. Intelligent opportunities.
        </p>

        {/* Loading message */}
        <div className="mt-9">
          <p className="text-base font-bold text-[#18124A]">
            Loading your experience
          </p>

          <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">
            Preparing your gateway to smarter job discovery
            and meaningful career opportunities.
          </p>
        </div>

        {/* Animated progress indicator */}
        <div className="mt-7 h-1.5 w-52 overflow-hidden rounded-full bg-[#5145E5]/10">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#5145E5] via-[#796DF2] to-[#14E0C8] motion-reduce:animate-none" />
        </div>

        {/* Animated loading dots */}
        <div className="mt-5 flex items-center gap-1.5">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              style={{
                animationDelay: `${delay}ms`,
              }}
              className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#5145E5] motion-reduce:animate-none"
            />
          ))}
        </div>
      </div>

      {/* Bottom branding */}
      <div className="absolute bottom-8 left-0 right-0 text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">
          Discover. Match. Apply.
        </p>

        <p className="mt-2 text-[11px] text-slate-400">
          The future of job searching
        </p>
      </div>
    </div>
  );
}