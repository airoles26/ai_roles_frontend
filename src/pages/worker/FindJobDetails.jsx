import { useEffect, useState } from "react";
import DOMPurify from "dompurify";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2,
  CalendarDays, CheckCircle2, Clock3, ExternalLink, Globe2, MapPin,
  Share2, Sparkles, Tag, Wifi, AlertCircle, RefreshCw, Wallet,
  ShieldCheck, ChevronRight,
} from "lucide-react";
import api from "../../api/api";

const BRAND = { primary: "#5145E5", dark: "#18124A", teal: "#14E0C8" };

function formatDate(value) {
  if (!value) return "Not specified";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not specified" : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function relativeDate(value) {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return formatDate(value);
}
function formatSalary(job) {
  const min = job?.salary_min;
  const max = job?.salary_max;
  if ((min == null || min === "") && (max == null || max === "")) return "Not disclosed";
  const currency = job?.currency || "";
  const fmt = (n) => Number(n).toLocaleString("en-US");
  if (min != null && min !== "" && max != null && max !== "") return `${currency} ${fmt(min)} – ${fmt(max)}`.trim();
  if (min != null && min !== "") return `${currency} ${fmt(min)}+`.trim();
  return `Up to ${currency} ${fmt(max)}`.trim();
}
function employmentLabel(value) {
  const names = { full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship", temporary: "Temporary", freelance: "Freelance" };
  return names[value] || (value ? value.replaceAll("_", " ").replace(/\b\w/g, (s) => s.toUpperCase()) : "Not specified");
}
function InfoTile({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E8E7F6] bg-white p-3.5 shadow-sm shadow-indigo-950/[0.025] transition-all duration-200 hover:border-[#5145E5]/30 hover:shadow-md sm:gap-4 sm:p-4">

      {/* Icon */}
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5145E5]/[0.08] text-[#5145E5] sm:h-12 sm:w-12">
        <Icon size={21} />
      </div>

      {/* Information */}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-500">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-bold leading-5 text-[#18124A]">
          {value}
        </p>
      </div>
    </div>
  );
}


function SidebarLine({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F3F1FF] text-[#5145E5]"><Icon size={17} /></span>
      <div className="min-w-0"><p className="text-xs text-slate-500">{label}</p><p className="mt-0.5 break-words text-sm font-semibold text-[#18124A]">{value}</p></div>
    </div>
  );
}
function Description({ value }) {
  const description = String(value ?? "").trim();

  if (!description) {
    return (
      <p className="text-slate-500">
        No detailed description is available for this job yet.
      </p>
    );
  }

  const isHtml = /<\/?[a-z][a-z0-9]*(?:\s[^<>]*|\s*\/?)>/i.test(description);

  if (!isHtml) {
    return (
      <div className="space-y-4 whitespace-pre-line break-words text-[15px] leading-8 text-slate-600">
        {description.split(/\n\s*\n/).filter(Boolean).map((part, index) => (
          <p key={index}>{part.trim()}</p>
        ))}
      </div>
    );
  }

  const sanitizedHtml = DOMPurify.sanitize(description, {
    ALLOWED_TAGS: [
      "div", "section", "span", "p", "br", "hr",
      "h1", "h2", "h3", "h4", "h5", "h6",
      "ul", "ol", "li", "strong", "b", "em", "i", "u",
      "a", "blockquote", "pre", "code",
      "table", "thead", "tbody", "tr", "th", "td",
    ],
    ALLOWED_ATTR: ["href", "title", "colspan", "rowspan", "start"],
    ALLOW_DATA_ATTR: false,
  });

  return (
    <div
      className="
        max-w-none overflow-x-auto break-words text-[15px] leading-8 text-slate-600
        [&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:text-2xl [&_h1]:font-extrabold [&_h1]:text-[#18124A]
        [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#18124A]
        [&_h3]:mb-3 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#18124A]
        [&_h4]:mt-4 [&_h4]:font-bold [&_h5]:font-bold [&_h6]:font-bold
        [&_p]:mb-4
        [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
        [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
        [&_li]:pl-1 [&_li_p]:mb-1
        [&_strong]:font-bold [&_strong]:text-[#18124A]
        [&_b]:font-bold [&_a]:break-all [&_a]:font-semibold [&_a]:text-[#5145E5] [&_a]:underline
        [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-200 [&_blockquote]:pl-4
        [&_hr]:my-6 [&_table]:w-full [&_table]:border-collapse
        [&_td]:border [&_td]:p-2 [&_th]:border [&_th]:p-2
        [&_pre]:overflow-x-auto [&_pre]:whitespace-pre-wrap
      "
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}

function LoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-[#F8F9FE] px-4"
    >
      {/* Background decorations */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#5145E5]/[0.06] blur-[100px]" />

      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#14E0C8]/[0.08] blur-[100px]" />

      <div className="relative flex w-full max-w-sm flex-col items-center text-center">

        {/* Animated logo container */}
        <div className="relative flex h-28 w-28 items-center justify-center">

          {/* Outer loading ring */}
          <div className="absolute inset-0 rounded-full border-[3px] border-[#5145E5]/10" />

          <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-r-[#14E0C8] border-t-[#5145E5] motion-reduce:animate-none" />

          {/* Logo */}
          <div className="flex h-[86px] w-[86px] items-center justify-center rounded-full border border-indigo-50 bg-white shadow-xl shadow-[#5145E5]/10">
            <img
              src="/favicon.png"
              alt="Quantahire"
              className="h-12 w-12 object-contain"
            />
          </div>
        </div>

        {/* Brand name */}
        <h2 className="mt-7 text-2xl font-extrabold tracking-tight text-[#18124A]">
          Quanta<span className="text-[#5145E5]">hire</span>
        </h2>

        {/* Loading message */}
        <p className="mt-5 text-base font-bold text-[#18124A]">
          Loading job details
        </p>

        <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
          We're preparing everything you need to explore
          your next career opportunity.
        </p>

        {/* Animated progress indicator */}
        <div className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-[#5145E5]/10">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#5145E5] via-[#796DF2] to-[#14E0C8] motion-reduce:animate-none" />
        </div>

        {/* Animated loading dots */}
        <div className="mt-5 flex items-center gap-1.5">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              style={{ animationDelay: `${delay}ms` }}
              className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#5145E5] motion-reduce:animate-none"
            />
          ))}
        </div>

        <p className="mt-10 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-400">
          Discover. Match. Apply.
        </p>
      </div>
    </div>
  );
}

export default function FindJobDetails() {
  const { slug } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true); setError(""); setJob(null);
      if (!slug) { setError("The job link is invalid or incomplete."); setLoading(false); return; }
      try {
        const response = await api.get(`/jobs/${slug}/`);
        if (!cancelled) setJob(response.data?.job || response.data);
      } catch (err) {
        if (!cancelled) setError(err.response?.status === 404 ? "This job could not be found or is no longer available." : "We couldn't load this opportunity. Please try again.");
      } finally { if (!cancelled) setLoading(false); }
    }
    load();
    return () => { cancelled = true; };
  }, [slug, retry]);

  async function shareJob() {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title: `${job.title} | Quantahire`, url }); return; }
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 2000); return; }
      window.prompt("Copy this job link:", url);
    } catch (err) { if (err.name !== "AbortError") console.error("Unable to share job", err); }
  }

  if (loading) return <LoadingState />;
  if (error || !job) return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#F8F9FE] px-4 py-20">
      <div className="w-full max-w-lg rounded-3xl border border-indigo-100 bg-white p-9 text-center shadow-xl shadow-indigo-950/5">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500"><AlertCircle size={30}/></span>
        <h1 className="mt-5 text-2xl font-extrabold text-[#18124A]">Opportunity unavailable</h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">{error || "This job could not be found."}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3"><Link to="/jobs" className="inline-flex items-center gap-2 rounded-xl bg-[#5145E5] px-5 py-3 text-sm font-bold text-white hover:bg-[#4237C9]"><ArrowLeft size={17}/> Browse jobs</Link><button onClick={() => setRetry(v => v+1)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><RefreshCw size={16}/> Try again</button></div>
      </div>
    </main>
  );

  const company = job.company || {};
  const companyName = company.name || "Company not specified";
  const location = job.remote ? (job.location ? `Remote · ${job.location}` : "Remote") : (job.location || job.country || "Not specified");
  const salary = formatSalary(job);
  const applyUrl = job.apply_url || job.source_url;
  const postedAt = job.posted_at || job.discovered_at;
  const skills = Array.isArray(job.skills) ? job.skills : [];

  return (
    <main className="min-h-screen bg-[#F8F9FE] pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-7 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 sm:text-sm">
          <Link to="/" className="hover:text-[#5145E5]">Home</Link><ChevronRight size={14}/><Link to="/jobs" className="hover:text-[#5145E5]">Explore jobs</Link><ChevronRight size={14}/><span className="max-w-[220px] truncate text-[#5145E5] sm:max-w-md">{job.title}</span>
        </nav>

        <section className="relative overflow-hidden rounded-[28px] bg-[#18124A] px-5 py-8 text-white shadow-xl shadow-indigo-950/10 sm:px-9 sm:py-10 lg:px-12">
          <div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full bg-[#5145E5]/60 blur-[85px]"/><div className="pointer-events-none absolute bottom-[-150px] left-[35%] h-64 w-64 rounded-full bg-[#14E0C8]/15 blur-[80px]"/>
          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="mb-5 flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"><Sparkles size={13} className="text-[#14E0C8]"/> Career opportunity</span>{job.is_featured && <span className="rounded-full bg-[#14E0C8] px-3 py-1.5 text-xs font-bold text-[#18124A]">Featured</span>}</div>
              <div className="flex items-start gap-4 sm:gap-5"><div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white p-2 sm:h-20 sm:w-20">{company.logo_url ? <img src={company.logo_url} alt={`${companyName} logo`} className="h-full w-full object-contain"/> : <Building2 className="text-[#5145E5]" size={30}/>}</div><div className="min-w-0"><p className="mb-2 text-sm font-semibold text-[#14E0C8]">{companyName}</p><h1 className="break-words text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">{job.title}</h1><div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-indigo-100"><span className="inline-flex items-center gap-1.5"><MapPin size={16}/>{location}</span><span className="inline-flex items-center gap-1.5"><BriefcaseBusiness size={16}/>{employmentLabel(job.employment_type)}</span><span className="inline-flex items-center gap-1.5"><Clock3 size={16}/>{relativeDate(postedAt)}</span></div></div></div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3 lg:flex-col lg:items-stretch"><button onClick={shareJob} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20">{copied ? <CheckCircle2 size={18}/> : <Share2 size={18}/>} {copied ? "Link copied" : "Share job"}</button>{applyUrl && <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14E0C8] px-7 py-3.5 text-sm font-extrabold text-[#18124A] transition hover:bg-[#7CF3E5]">Apply now <ArrowUpRight size={18}/></a>}</div>
          </div>
        </section>

        <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            {/* Job information cards */}
<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

  <InfoTile
    icon={MapPin}
    label="Location"
    value={location}
  />

  <InfoTile
    icon={BriefcaseBusiness}
    label="Employment"
    value={employmentLabel(job.employment_type)}
  />

  <InfoTile
    icon={Wifi}
    label="Work mode"
    value={job.remote ? "Remote" : "Not specified"}
  />

  <InfoTile
    icon={Wallet}
    label="Salary range"
    value={salary}
  />

</div>
            <section className="rounded-3xl border border-[#E8E7F6] bg-white p-5 shadow-sm shadow-indigo-950/[0.025] sm:p-8"><div className="mb-6 flex items-center gap-3"><span className="h-8 w-1 rounded-full bg-[#5145E5]"/><div><p className="text-xs font-bold uppercase tracking-widest text-[#5145E5]">Job description</p><h2 className="mt-1 text-xl font-extrabold text-[#18124A] sm:text-2xl">About this opportunity</h2></div></div><Description value={job.description}/></section>
            {skills.length > 0 && <section className="rounded-3xl border border-[#E8E7F6] bg-white p-5 sm:p-8"><div className="mb-5 flex items-center gap-3 text-[#5145E5]"><Tag size={21}/><h2 className="text-xl font-extrabold text-[#18124A]">Skills & technologies</h2></div><div className="flex flex-wrap gap-2">{skills.map((skill, i) => { const name = typeof skill === "string" ? skill : skill?.name; if (!name) return null; return <span key={skill?.id || skill?.slug || i} className="rounded-full border border-[#DCD8FF] bg-[#F5F3FF] px-4 py-2 text-sm font-semibold text-[#5145E5]">{name}</span>; })}</div></section>}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#5145E5] to-[#34268C] p-6 text-white sm:p-8"><div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#14E0C8]/20 blur-3xl"/><div className="relative"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><Sparkles size={21} className="text-[#14E0C8]"/></div><h2 className="mt-4 text-2xl font-extrabold">Your next career move starts here.</h2><p className="mt-2 max-w-xl text-sm leading-7 text-indigo-100">Explore the opportunity, review the requirements, and take the next step toward your career goals.</p>{applyUrl ? <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#14E0C8] px-6 py-3.5 text-sm font-bold text-[#18124A] hover:bg-[#7CF3E5]">Apply for this job <ArrowRight size={18}/></a> : <p className="mt-5 rounded-xl bg-white/10 p-4 text-sm">An application link is not available for this listing. Check the employer's website for further information.</p>}</div></section>
          </div>

          <aside className="min-w-0"><div className="space-y-5 lg:sticky lg:top-24"><section className="rounded-3xl border border-[#E8E7F6] bg-white p-6 shadow-sm shadow-indigo-950/[0.025]"><div className="mb-5 flex items-center gap-2"><Building2 size={19} className="text-[#5145E5]"/><h2 className="text-lg font-extrabold text-[#18124A]">About the company</h2></div><div className="flex items-center gap-3"><div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-indigo-100 bg-white p-2">{company.logo_url ? <img src={company.logo_url} alt={`${companyName} logo`} className="h-full w-full object-contain"/> : <Building2 className="text-[#5145E5]"/>}</div><div className="min-w-0"><p className="break-words font-extrabold text-[#18124A]">{companyName}</p>{company.location && <p className="mt-1 text-xs text-slate-500">{company.location}</p>}</div></div>{company.description && <p className="mt-4 line-clamp-5 text-sm leading-7 text-slate-600">{company.description}</p>}<div className="mt-5 space-y-2">{company.slug && <Link to={`/worker/jobs/company/${company.slug}`} className="flex items-center justify-between rounded-xl border border-indigo-100 bg-[#F8F7FF] px-4 py-3 text-sm font-bold text-[#5145E5] hover:bg-[#EFEDFF]">View company jobs <ArrowUpRight size={17}/></Link>}{company.website && <a href={company.website} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Visit company website <ExternalLink size={16}/></a>}</div></section>
            <section className="rounded-3xl border border-[#E8E7F6] bg-white p-6 shadow-sm shadow-indigo-950/[0.025]"><h2 className="text-lg font-extrabold text-[#18124A]">Job overview</h2><div className="mt-3 divide-y divide-slate-100"><SidebarLine icon={CalendarDays} label="Posted" value={formatDate(postedAt)}/>{job.category?.name && <SidebarLine icon={Tag} label="Category" value={job.category.name}/>}<SidebarLine icon={MapPin} label="Location" value={location}/><SidebarLine icon={BriefcaseBusiness} label="Job type" value={employmentLabel(job.employment_type)}/>{(job.application_deadline || job.expires_at) && <SidebarLine icon={Clock3} label="Application deadline" value={formatDate(job.application_deadline || job.expires_at)}/>}</div></section>
            <div className="flex items-start gap-3 rounded-2xl border border-[#C7F7EF] bg-[#ECFFFB] p-5"><ShieldCheck className="mt-0.5 shrink-0 text-[#138F83]" size={20}/><div><p className="text-sm font-bold text-[#18124A]">Apply with confidence</p><p className="mt-1 text-xs leading-6 text-slate-600">External application links take you to the employer's hiring page. Always review the employer and role before sharing personal information.</p></div></div>
          </div></aside>
        </div>
      </div>
    </main>
  );
}