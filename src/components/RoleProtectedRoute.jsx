import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { ShieldAlert, ShieldCheck, RefreshCw } from "lucide-react";
import api from "../api/api";

// ==========================================
// LOADING SCREEN
// ==========================================

function RouteLoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8F9FE] px-5 py-10"
    >
      {/* Background decorations */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#5145E5]/10 blur-[120px]" />

      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#14E0C8]/10 blur-[120px]" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5145E5]/[0.05] blur-[90px]" />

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

        {/* Loading message */}
        <h2 className="mt-7 text-base font-bold text-[#18124A]">
          Preparing your workspace
        </h2>

        <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
          We're verifying your account permissions and
          getting your personalized workspace ready.
        </p>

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

        {/* Security indicator */}
        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-700">
          <ShieldCheck size={15} />
          Verifying account access
        </div>

        {/* Brand tagline */}
        <p className="mt-9 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-400">
          Discover. Match. Apply.
        </p>
      </div>
    </div>
  );
}

// ==========================================
// ERROR SCREEN
// ==========================================

function RouteErrorState({ message, onRetry }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F9FE] px-5 py-10">
      <div className="w-full max-w-md rounded-[28px] border border-indigo-100 bg-white p-7 text-center shadow-xl shadow-indigo-950/5 sm:p-10">

        {/* Logo */}
        <img
          src="/favicon.png"
          alt="Quantahire logo"
          className="mx-auto h-12 w-12 object-contain"
        />

        {/* Error icon */}
        <div className="mx-auto mt-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
          <ShieldAlert size={30} />
        </div>

        <h2 className="mt-5 text-xl font-extrabold text-[#18124A]">
          Unable to verify your session
        </h2>

        <p className="mt-3 text-sm leading-7 text-slate-500">
          {message}
        </p>

        <p className="mt-2 text-xs leading-6 text-slate-400">
          Please check your connection and try again.
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#5145E5] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#4237C9]"
        >
          <RefreshCw size={17} />
          Try Again
        </button>

        <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          Quantahire
        </p>
      </div>
    </div>
  );
}

// ==========================================
// ROLE PROTECTED ROUTE
// ==========================================

export default function RoleProtectedRoute({
  allowedRoles = [],
}) {
  const [state, setState] = useState({
    loading: true,
    role: null,
    error: "",
  });

  const [retryCount, setRetryCount] = useState(0);

  // ==========================================
  // VERIFY SESSION AND USER ROLE
  // ==========================================

  useEffect(() => {
    let active = true;

    const verify = async () => {
      setState({
        loading: true,
        role: null,
        error: "",
      });

      const token =
        localStorage.getItem("access") ||
        sessionStorage.getItem("access");

      // No authentication token
      if (!token) {
        if (active) {
          setState({
            loading: false,
            role: null,
            error: "",
          });
        }

        return;
      }

      try {
        const response = await api.get("/auth/me/");

        if (!active) return;

        const user = response.data.user || response.data;

        setState({
          loading: false,
          role: user.role,
          error: "",
        });
      } catch (error) {
        if (!active) return;

        // Invalid or expired session
        if ([401, 403].includes(error.response?.status)) {
          ["access", "refresh", "user"].forEach((key) => {
            localStorage.removeItem(key);
            sessionStorage.removeItem(key);
          });

          setState({
            loading: false,
            role: null,
            error: "",
          });

          return;
        }

        // Network or server error
        setState({
          loading: false,
          role: null,
          error:
            "We couldn't verify your account at the moment. Please try again.",
        });
      }
    };

    verify();

    return () => {
      active = false;
    };
  }, [retryCount]);

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (state.loading) {
    return <RouteLoadingState />;
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (state.error) {
    return (
      <RouteErrorState
        message={state.error}
        onRetry={() => {
          setState({
            loading: true,
            role: null,
            error: "",
          });

          setRetryCount((previous) => previous + 1);
        }}
      />
    );
  }

  // ==========================================
  // UNAUTHENTICATED USER
  // ==========================================

  if (!state.role || state.role === "admin") {
    return <Navigate to="/signin" replace />;
  }

  // ==========================================
  // ROLE VALIDATION
  // ==========================================

  if (!allowedRoles.includes(state.role)) {
    const destination =
      state.role === "employer"
        ? "/company/dashboard"
        : state.role === "job_seeker"
        ? "/worker/dashboard"
        : "/jobs";

    return <Navigate to={destination} replace />;
  }

  // ==========================================
  // AUTHORIZED CONTENT
  // ==========================================

  return <Outlet />;
}