import { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useSearchParams,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  BriefcaseBusiness,
  MapPin,
  Globe2,
  Wifi,
  Clock3,
  FileText,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Wallet,
  Sparkles,
  X,
} from "lucide-react";

import api from "../../api/api";

// ==========================================
// HELPERS
// ==========================================

function employmentLabel(value) {
  const labels = {
    full_time: "Full-time",
    part_time: "Part-time",
    contract: "Contract",
    internship: "Internship",
    temporary: "Temporary",
    freelance: "Freelance",
  };

  return labels[value] || value || "Not specified";
}

function formatSalary(job) {
  const min = job.salary_min;
  const max = job.salary_max;
  const currency = job.currency || "";

  const format = (value) =>
    Number(value).toLocaleString("en-US");

  if (min != null && max != null) {
    return `${currency} ${format(min)} – ${format(max)}`.trim();
  }

  if (min != null) {
    return `${currency} ${format(min)}+`.trim();
  }

  if (max != null) {
    return `Up to ${currency} ${format(max)}`.trim();
  }

  return "Not disclosed";
}

function relativeDate(value) {
  if (!value) return "Recently posted";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently posted";
  }

  const days = Math.max(
    0,
    Math.floor(
      (Date.now() - date.getTime()) / 86400000
    )
  );

  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function safeWebsite(value) {
  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

// ==========================================
// COMPANY LOGO
// ==========================================

function CompanyLogo({
  company,
  className = "h-14 w-14",
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [company?.logo_url]);

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-indigo-100 bg-white p-2 ${className}`}
    >
      {company?.logo_url && !failed ? (
        <img
          src={company.logo_url}
          alt={`${company.name} logo`}
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <Building2
          size={28}
          className="text-[#5145E5]"
        />
      )}
    </div>
  );
}

// ==========================================
// LOADING SCREEN
// ==========================================

function LoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-[#F8F9FE] px-5"
    >
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#5145E5]/10 blur-[120px]" />

      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#14E0C8]/10 blur-[120px]" />

      <div className="relative flex max-w-sm flex-col items-center text-center">
        <div className="relative flex h-28 w-28 items-center justify-center">

          <div className="absolute inset-0 rounded-full border-[3px] border-[#5145E5]/10" />

          <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-r-[#14E0C8] border-t-[#5145E5] motion-reduce:animate-none" />

          <div className="flex h-[86px] w-[86px] items-center justify-center rounded-full bg-white shadow-xl shadow-indigo-500/10">
            <img
              src="/favicon.png"
              alt="Quantahire"
              className="h-12 w-12 object-contain"
            />
          </div>
        </div>

        <h2 className="mt-7 text-2xl font-extrabold text-[#18124A]">
          Quanta
          <span className="text-[#5145E5]">hire</span>
        </h2>

        <p className="mt-5 font-bold text-[#18124A]">
          Loading company profile
        </p>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Discovering company information and available
          career opportunities.
        </p>

        <div className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-indigo-100">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#5145E5] to-[#14E0C8] motion-reduce:animate-none" />
        </div>

        <p className="mt-9 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-400">
          Discover. Match. Apply.
        </p>
      </div>
    </div>
  );
}

// ==========================================
// ERROR STATE
// ==========================================

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#F8F9FE] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-indigo-100 bg-white p-8 text-center shadow-xl shadow-indigo-950/5">

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
          <AlertCircle size={30} />
        </div>

        <h2 className="mt-5 text-xl font-extrabold text-[#18124A]">
          Company unavailable
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          {message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#5145E5] px-5 py-3.5 text-sm font-bold text-white"
        >
          <RefreshCw size={17} />
          Try again
        </button>

        <Link
          to="/jobs"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#5145E5]"
        >
          <ArrowLeft size={16} />
          Explore other jobs
        </Link>
      </div>
    </div>
  );
}

// ==========================================
// STAT CARD
// ==========================================

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E8E7F6] bg-white p-4 shadow-sm sm:gap-4 sm:p-5">

      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5145E5]/10 text-[#5145E5] sm:h-12 sm:w-12">
        <Icon size={21} />
      </div>

      <div className="min-w-0">
        <p className="text-xl font-extrabold text-[#18124A] sm:text-2xl">
          {Number(value || 0).toLocaleString()}
        </p>

        <p className="mt-1 text-xs font-medium text-slate-500">
          {label}
        </p>
      </div>
    </div>
  );
}

// ==========================================
// JOB CARD
// ==========================================

function CompanyJobCard({ job, company }) {
  const href = `/jobs/${job.slug || job.id}`;

  return (
    <article className="group rounded-2xl border border-[#E8E7F6] bg-white p-5 shadow-sm transition-all duration-200 hover:border-[#5145E5]/30 hover:shadow-lg hover:shadow-indigo-950/5 sm:p-6">

      {/* Job heading */}
      <div className="flex items-start gap-4">

        <CompanyLogo company={company} />

        <div className="min-w-0 flex-1">
          <Link
            to={href}
            className="break-words text-lg font-extrabold leading-snug text-[#18124A] transition hover:text-[#5145E5]"
          >
            {job.title}
          </Link>

          <p className="mt-1 text-sm font-medium text-slate-500">
            {company.name}
          </p>
        </div>

        {job.is_featured && (
          <span className="hidden shrink-0 items-center gap-1 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700 sm:inline-flex">
            <Sparkles size={13} />
            Featured
          </span>
        )}
      </div>

      {/* Job information */}
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-600">

        <span className="inline-flex items-center gap-1.5">
          <MapPin
            size={16}
            className="shrink-0 text-[#5145E5]"
          />
          {job.location || job.country || "Not specified"}
        </span>

        <span className="inline-flex items-center gap-1.5">
          <BriefcaseBusiness
            size={16}
            className="shrink-0 text-[#5145E5]"
          />
          {employmentLabel(job.employment_type)}
        </span>

        {job.remote && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-teal-700">
            <Wifi size={16} />
            Remote
          </span>
        )}

        <span className="inline-flex items-center gap-1.5">
          <Wallet
            size={16}
            className="shrink-0 text-[#5145E5]"
          />
          {formatSalary(job)}
        </span>
      </div>

      {/* Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Clock3 size={15} />
          {relativeDate(
            job.posted_at || job.discovered_at
          )}
        </span>

        <Link
          to={href}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5145E5] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#4237C9]"
        >
          View job
          <ArrowRight
            size={16}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}

// ==========================================
// EMPTY STATE
// ==========================================

function EmptyState({ onReset }) {
  return (
    <div className="rounded-3xl border border-[#E8E7F6] bg-white px-5 py-14 text-center">

      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5145E5]/10 text-[#5145E5]">
        <BriefcaseBusiness size={30} />
      </div>

      <h3 className="mt-5 text-xl font-extrabold text-[#18124A]">
        No matching opportunities
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
        There are no available jobs matching your current
        search. Try adjusting your filters.
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-6 rounded-xl bg-[#5145E5] px-6 py-3 text-sm font-bold text-white"
      >
        Clear filters
      </button>
    </div>
  );
}

// ==========================================
// MAIN COMPANY JOBS PAGE
// ==========================================

export default function CompanyJobs() {
  const { slug } = useParams();

  const [params, setParams] = useSearchParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const search = params.get("search") || "";
  const remote = params.get("remote") || "";
  const employmentType =
    params.get("employment_type") || "";
  const ordering = params.get("ordering") || "latest";

  const page = Math.max(
    1,
    parseInt(params.get("page"), 10) || 1
  );

  const [searchInput, setSearchInput] = useState(search);

  const queryString = params.toString();

  // ==========================================
  // SYNC SEARCH INPUT
  // ==========================================

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // ==========================================
  // RESET WHEN COMPANY CHANGES
  // ==========================================

  useEffect(() => {
    setData(null);
    setLoading(true);
  }, [slug]);

  // ==========================================
  // FETCH COMPANY AND JOBS
  // ==========================================

  useEffect(() => {
    const controller = new AbortController();

    async function loadCompany() {
      setLoading(true);
      setError("");

      try {
        const query = new URLSearchParams(queryString);

        query.set("page_size", "12");

        const response = await api.get(
          `/jobs/company/${encodeURIComponent(slug)}/?${query.toString()}`,
          {
            signal: controller.signal,
          }
        );

        if (!controller.signal.aborted) {
          setData(response.data);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.response?.status === 404
            ? "This company or page could not be found."
            : "We couldn't load the company information. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCompany();

    return () => controller.abort();
  }, [slug, queryString, retry]);

  // ==========================================
  // UPDATE URL FILTERS
  // ==========================================

  function updateFilter(key, value) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);

      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }

      if (key !== "page") {
        next.delete("page");
      }

      return next;
    });
  }

  function handleSearch(event) {
    event.preventDefault();
    updateFilter("search", searchInput.trim());
  }

  function resetFilters() {
    setSearchInput("");
    setParams(new URLSearchParams());
  }

  function changePage(nextPage) {
    updateFilter("page", String(nextPage));

    document
      .getElementById("company-open-jobs")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  // ==========================================
  // INITIAL LOADING AND ERROR
  // ==========================================

  if (loading && !data) {
    return <LoadingState />;
  }

  if (!data) {
    return (
      <ErrorState
        message={error || "Company not found."}
        onRetry={() => setRetry((value) => value + 1)}
      />
    );
  }

  const company = data.company || {};
  const stats = data.stats || {};
  const pagination = data.jobs || {};

  const jobs = Array.isArray(pagination.results)
    ? pagination.results
    : [];

  const totalPages = pagination.total_pages || 1;
  const website = safeWebsite(company.website);

  const activeFilters = [
    search,
    remote,
    employmentType,
  ].filter(Boolean).length;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <main className="min-h-screen bg-[#F8F9FE] pb-16">

      <div className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 sm:text-sm"
        >
          <Link
            to="/"
            className="hover:text-[#5145E5]"
          >
            Home
          </Link>

          <ChevronRight size={14} />

          <Link
            to="/jobs"
            className="hover:text-[#5145E5]"
          >
            Explore jobs
          </Link>

          <ChevronRight size={14} />

          <span className="text-[#5145E5]">
            {company.name}
          </span>
        </nav>

        {/* ======================================
            COMPANY HERO
        ====================================== */}

        <section className="relative overflow-hidden rounded-[28px] bg-[#18124A] px-5 py-8 text-white shadow-xl shadow-indigo-950/10 sm:px-9 sm:py-10 lg:px-12">

          <div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full bg-[#5145E5]/60 blur-[85px]" />

          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-[#14E0C8]/15 blur-[80px]" />

          <div className="relative z-10">

            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

              <div className="flex min-w-0 items-start gap-4 sm:gap-6">

                <CompanyLogo
                  company={company}
                  className="h-20 w-20 sm:h-24 sm:w-24"
                />

                <div className="min-w-0">

                  <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#14E0C8] sm:text-xs">
                    <Building2 size={13} />
                    Company profile
                  </div>

                  <h1 className="break-words text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                    {company.name}
                  </h1>

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-indigo-100">

                    {company.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={17} />
                        {company.location}
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1.5">
                      <BriefcaseBusiness size={17} />
                      {stats.total_jobs || 0} open positions
                    </span>

                  </div>
                </div>
              </div>

              {website && (
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#14E0C8] px-6 py-3.5 text-sm font-extrabold text-[#18124A] transition hover:bg-[#7CF3E5]"
                >
                  <Globe2 size={18} />
                  Visit website
                  <ArrowUpRight size={17} />
                </a>
              )}
            </div>

            <p className="mt-6 max-w-3xl text-sm leading-7 text-indigo-100/80 sm:text-base">
              Discover career opportunities at {company.name}.
              Explore available positions and find your next
              career opportunity.
            </p>
          </div>
        </section>

        {/* ======================================
            COMPANY STATISTICS
        ====================================== */}

        <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            icon={BriefcaseBusiness}
            label="Open positions"
            value={stats.total_jobs}
          />

          <StatCard
            icon={Wifi}
            label="Remote jobs"
            value={stats.remote_jobs}
          />

          <StatCard
            icon={Clock3}
            label="Full-time jobs"
            value={stats.full_time_jobs}
          />

          <StatCard
            icon={FileText}
            label="Contract jobs"
            value={stats.contract_jobs}
          />

        </section>

        {/* ======================================
            ABOUT COMPANY
        ====================================== */}

        {company.description && (
          <section className="mt-7 rounded-3xl border border-[#E8E7F6] bg-white p-5 shadow-sm sm:p-8">

            <div className="mb-5 flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5145E5]/10 text-[#5145E5]">
                <Building2 size={22} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5145E5]">
                  Get to know the company
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-[#18124A]">
                  About {company.name}
                </h2>
              </div>
            </div>

            <p className="whitespace-pre-line break-words text-[15px] leading-8 text-slate-600">
              {company.description}
            </p>

          </section>
        )}

        {/* ======================================
            OPEN POSITIONS
        ====================================== */}

        <section
          id="company-open-jobs"
          className="mt-9 scroll-mt-24"
          aria-busy={loading}
        >

          {/* Heading */}
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#5145E5]">
                Career opportunities
              </p>

              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#18124A] sm:text-3xl">
                Open positions
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {pagination.count || 0} opportunities found
              </p>
            </div>

            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#5145E5]"
            >
              Explore all jobs
              <ArrowRight size={16} />
            </Link>

          </div>

          {/* ======================================
              SEARCH AND FILTERS
          ====================================== */}

          <div className="rounded-2xl border border-[#E8E7F6] bg-white p-3 shadow-sm sm:p-4">

            <div className="flex flex-col gap-3 sm:flex-row">

              <form
                onSubmit={handleSearch}
                className="flex min-w-0 flex-1 gap-2"
              >

                <div className="relative min-w-0 flex-1">

                  <Search
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="search"
                    aria-label="Search company jobs"
                    value={searchInput}
                    onChange={(event) =>
                      setSearchInput(event.target.value)
                    }
                    placeholder="Search company jobs..."
                    className="w-full rounded-xl border border-slate-200 bg-[#F8F9FE] py-3.5 pl-11 pr-3 text-sm text-[#18124A] outline-none focus:border-[#5145E5] focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-[#5145E5] px-4 text-sm font-bold text-white transition hover:bg-[#4237C9] sm:px-6"
                >
                  Search
                </button>

              </form>

              <button
                type="button"
                aria-expanded={showFilters}
                aria-controls="company-job-filters"
                onClick={() =>
                  setShowFilters((previous) => !previous)
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-[#F8F7FF] px-5 py-3 text-sm font-bold text-[#5145E5]"
              >
                <SlidersHorizontal size={18} />

                Filters

                {activeFilters > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5145E5] text-[10px] text-white">
                    {activeFilters}
                  </span>
                )}
              </button>
            </div>

            {/* Expandable filters */}
            {showFilters && (
              <div
                id="company-job-filters"
                className="mt-4 border-t border-slate-100 pt-4"
              >

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                  <div>
                    <label
                      htmlFor="employment-filter"
                      className="mb-2 block text-xs font-bold text-[#18124A]"
                    >
                      Employment type
                    </label>

                    <select
                      id="employment-filter"
                      value={employmentType}
                      onChange={(event) =>
                        updateFilter(
                          "employment_type",
                          event.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#5145E5]"
                    >
                      <option value="">All employment types</option>
                      <option value="full_time">Full-time</option>
                      <option value="part_time">Part-time</option>
                      <option value="contract">Contract</option>
                      <option value="internship">Internship</option>
                      <option value="temporary">Temporary</option>
                      <option value="freelance">Freelance</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="remote-filter"
                      className="mb-2 block text-xs font-bold text-[#18124A]"
                    >
                      Work mode
                    </label>

                    <select
                      id="remote-filter"
                      value={remote}
                      onChange={(event) =>
                        updateFilter("remote", event.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#5145E5]"
                    >
                      <option value="">All work modes</option>
                      <option value="true">Remote</option>
                      <option value="false">Non-remote</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ordering-filter"
                      className="mb-2 block text-xs font-bold text-[#18124A]"
                    >
                      Sort by
                    </label>

                    <select
                      id="ordering-filter"
                      value={ordering}
                      onChange={(event) =>
                        updateFilter(
                          "ordering",
                          event.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#5145E5]"
                    >
                      <option value="latest">Latest jobs</option>
                      <option value="oldest">Oldest jobs</option>
                      <option value="salary_high">Highest salary</option>
                      <option value="title">Job title A-Z</option>
                    </select>
                  </div>

                </div>

                <div className="mt-4 flex justify-end">

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5145E5]"
                  >
                    <X size={16} />
                    Reset filters
                  </button>

                </div>
              </div>
            )}
          </div>

          {/* Refreshing indicator */}
          {loading && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2 text-sm font-medium text-[#5145E5]"
            >
              <RefreshCw
                size={16}
                className="animate-spin motion-reduce:animate-none"
              />
              Updating opportunities...
            </div>
          )}

          {/* Error while filtering */}
          {error && (
            <div
              role="alert"
              className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700"
            >
              <span>{error}</span>

              <button
                type="button"
                onClick={() => setRetry((value) => value + 1)}
                className="font-bold"
              >
                Retry
              </button>
            </div>
          )}

          {/* ======================================
              JOB LIST
          ====================================== */}

          <div className="mt-5 space-y-4">

            {!loading && !error && jobs.length === 0 ? (
              <EmptyState onReset={resetFilters} />
            ) : (
              jobs.map((job) => (
                <CompanyJobCard
                  key={job.id}
                  job={job}
                  company={company}
                />
              ))
            )}

          </div>

          {/* ======================================
              PAGINATION
          ====================================== */}

          {totalPages > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E7F6] bg-white p-4 sm:p-5">

              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => changePage(page - 1)}
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 px-4 py-2.5 text-sm font-semibold text-[#5145E5] transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <p className="text-sm font-medium text-slate-500">
                Page{" "}
                <span className="font-bold text-[#18124A]">
                  {pagination.page || page}
                </span>
                {" "}of{" "}
                <span className="font-bold text-[#18124A]">
                  {totalPages}
                </span>
              </p>

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => changePage(page + 1)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5145E5] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#4237C9] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={18} />
              </button>

            </div>
          )}
        </section>

        {/* ======================================
            BOTTOM CTA
        ====================================== */}

        <section className="relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-r from-[#5145E5] to-[#34268C] p-6 text-white sm:p-9">

          <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-[#14E0C8]/20 blur-3xl" />

          <div className="relative">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-[#14E0C8]">
              <Sparkles size={24} />
            </div>

            <h2 className="mt-5 text-2xl font-extrabold sm:text-3xl">
              Your next opportunity awaits.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-indigo-100">
              Explore more companies, discover relevant jobs,
              and find opportunities aligned with your skills
              and career ambitions on Quantahire.
            </p>

            <Link
              to="/jobs"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#14E0C8] px-6 py-3.5 text-sm font-extrabold text-[#18124A] transition hover:bg-[#7CF3E5]"
            >
              Discover more jobs
              <ArrowRight size={18} />
            </Link>

          </div>
        </section>

      </div>
    </main>
  );
}