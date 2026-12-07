import React, { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Sparkles, ArrowRight, Building2, MapPin, ExternalLink, BadgeIndianRupee,
  Clock, RefreshCw, Info, SearchX, Edit2, ChevronDown, CheckCircle2,
} from "lucide-react";

const API = process.env.REACT_APP_API_URL || "";

const CONTRACT_LABELS = {
  full_time: "Full Time",
  part_time: "Part Time",
  contract: "Contract",
  permanent: "Permanent",
};

const postedAgo = (created) => {
  if (!created) return null;
  const days = Math.floor((Date.now() - new Date(created).getTime()) / 86400000);
  if (Number.isNaN(days) || days < 0) return null;
  if (days === 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days > 30) return "30+ days ago";
  return `${days} days ago`;
};

const matchStyle = (score) => {
  if (score >= 70) return { label: "Strong match", cls: "bg-emerald-50 text-emerald-700 border-emerald-200", bar: "bg-emerald-500" };
  if (score >= 40) return { label: "Good match", cls: "bg-amber-50 text-amber-700 border-amber-200", bar: "bg-amber-500" };
  return { label: "Partial match", cls: "bg-slate-50 text-slate-600 border-slate-200", bar: "bg-slate-400" };
};

function JobCard({ job }) {
  const match = matchStyle(job.matchScore || 0);
  const posted = postedAgo(job.created);

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all duration-200 flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-green-50 flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5 text-[#0076BC]" />
        </div>
        <span
          className={`text-[11px] font-bold px-2 py-1 rounded-full border ${match.cls}`}
          title="Based on how many of your resume's designation words and skills appear in this job"
        >
          {job.matchScore ?? 0}% · {match.label}
        </span>
      </div>

      <h3 className="font-bold text-slate-800 text-sm leading-snug mb-1 line-clamp-2" title={job.title}>
        {job.title}
      </h3>
      <p className="text-xs font-semibold text-[#0076BC] mb-3 line-clamp-1">{job.company}</p>

      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <span className="flex items-center gap-1 text-[10px] text-slate-500 bg-slate-50 border border-slate-100 px-2 py-1 rounded-full font-medium max-w-full">
          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
          <span className="truncate">{job.location}</span>
        </span>
        {job.contract && (
          <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-blue-50 text-[#0076BC] border border-blue-100">
            {CONTRACT_LABELS[job.contract] || job.contract}
          </span>
        )}
        {job.salary && (
          <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
            <BadgeIndianRupee className="w-3 h-3" /> {job.salary}
          </span>
        )}
      </div>

      {job.matchedSkills?.length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Your matching skills</p>
          <div className="flex flex-wrap gap-1">
            {job.matchedSkills.slice(0, 4).map((s) => (
              <span key={s} className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="w-2.5 h-2.5" /> {s}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto">
        {posted && (
          <p className="flex items-center gap-1 text-[10px] text-slate-400 mb-2">
            <Clock className="w-3 h-3" /> Posted {posted}
          </p>
        )}
        {job.applyUrl ? (
          <a
            href={job.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-1.5 bg-slate-50 text-slate-700 font-semibold py-2 rounded-xl hover:bg-[#0076BC] hover:text-white transition text-xs border border-slate-200"
          >
            View & Apply <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : null}
      </div>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm animate-pulse">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-slate-200" />
            <div className="w-24 h-5 rounded-full bg-slate-200" />
          </div>
          <div className="h-4 bg-slate-200 rounded w-3/4 mb-2" />
          <div className="h-3 bg-slate-100 rounded w-1/2 mb-4" />
          <div className="h-3 bg-slate-100 rounded w-2/3 mb-6" />
          <div className="h-8 bg-slate-100 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center">
      <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-3">
        <Icon className="w-6 h-6 text-slate-400" />
      </div>
      <h3 className="font-bold text-slate-700 mb-1">{title}</h3>
      <p className="text-slate-400 text-sm mb-4 max-w-md mx-auto">{text}</p>
      {action}
    </div>
  );
}

// "For You" job picker on the dashboard. Jobs come from the backend, which
// searches using the selected resume's designation + city and ranks results
// by designation/skill overlap.
export default function RecommendedJobs({ resumes, onEditResume, navigate }) {
  const [resumeId, setResumeId] = useState(resumes[0]?._id || "");
  const [state, setState] = useState({ status: "idle", data: null, error: "" });
  const cacheRef = useRef({});

  // Keep the selection valid if the resume list changes.
  useEffect(() => {
    if (!resumes.some((r) => r._id === resumeId)) setResumeId(resumes[0]?._id || "");
  }, [resumes, resumeId]);

  const load = useCallback(async (id, { force = false } = {}) => {
    if (!id) return;
    if (!force && cacheRef.current[id]) {
      setState({ status: "done", data: cacheRef.current[id], error: "" });
      return;
    }
    setState((s) => ({ ...s, status: "loading", error: "" }));
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API}/api/jobs/recommended`, {
        params: { resumeId: id, limit: 6 },
        headers: { Authorization: `Bearer ${token}` },
        timeout: 20000,
      });
      if (res.data?.sts !== 0) throw new Error(res.data?.msg);
      cacheRef.current[id] = res.data;
      setState({ status: "done", data: res.data, error: "" });
    } catch (err) {
      setState({
        status: "error",
        data: null,
        error: err.response?.data?.msg || "Could not load job recommendations right now.",
      });
    }
  }, []);

  useEffect(() => { load(resumeId); }, [resumeId, load]);

  if (!resumes.length) return null;

  const { status, data, error } = state;
  const jobs = data?.jobs || [];
  const selected = resumes.find((r) => r._id === resumeId);
  const jobsLink = data?.query
    ? `/jobs?q=${encodeURIComponent(data.query)}${data.location ? `&loc=${encodeURIComponent(data.location)}` : ""}`
    : "/jobs";

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" /> For You: Top Matches
          </h2>
          {status === "done" && data?.basedOn && (
            <p className="text-xs text-slate-500 mt-1">
              Searching <span className="font-semibold text-slate-700">"{data.query}"</span>
              {data.location && <> in <span className="font-semibold text-slate-700">{data.location}</span></>}
              {data.basedOn.skills?.length > 0 && <> · ranked by your skills: {data.basedOn.skills.slice(0, 4).join(", ")}</>}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {resumes.length > 1 && (
            <label className="relative">
              <span className="sr-only">Pick a resume to match jobs against</span>
              <select
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                className="appearance-none text-xs font-semibold bg-white border border-slate-200 rounded-xl pl-3 pr-8 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[220px] truncate"
              >
                {resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {(r.personalInfo?.fullName || "Untitled")} — {r.personalInfo?.designation || "No designation"}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </label>
          )}
          <button
            onClick={() => navigate(jobsLink)}
            className="flex items-center gap-1.5 text-sm font-semibold text-[#0076BC] hover:underline whitespace-nowrap"
          >
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {status === "done" && data?.isDemo && jobs.length > 0 && (
        <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-4">
          <Info className="w-4 h-4 shrink-0 mt-px" />
          <span>These are <b>sample listings</b> — live job search isn't configured on the server yet, so companies and salaries are placeholders.</span>
        </div>
      )}

      {(status === "loading" || status === "idle") && <SkeletonGrid />}

      {status === "error" && (
        <EmptyState
          icon={RefreshCw}
          title="Couldn't load jobs"
          text={error}
          action={
            <button
              onClick={() => load(resumeId, { force: true })}
              className="inline-flex items-center gap-2 px-5 py-2 bg-[#0076BC] text-white rounded-xl font-semibold text-sm hover:opacity-90 transition"
            >
              <RefreshCw className="w-4 h-4" /> Try again
            </button>
          }
        />
      )}

      {status === "done" && data?.reason === "missing_profile" && (
        <EmptyState
          icon={Edit2}
          title="Add a job title or skills"
          text="This resume has no designation or skills yet, so we can't match jobs to it. Add them and your matches will appear here."
          action={
            selected && (
              <button
                onClick={() => onEditResume(selected)}
                className="inline-flex items-center gap-2 px-5 py-2 bg-[#0076BC] text-white rounded-xl font-semibold text-sm hover:opacity-90 transition"
              >
                <Edit2 className="w-4 h-4" /> Edit resume
              </button>
            )
          }
        />
      )}

      {status === "done" && !data?.reason && jobs.length === 0 && (
        <EmptyState
          icon={SearchX}
          title="No openings found right now"
          text={`We couldn't find current listings for "${data?.query || "your role"}". Try the Jobs page with a broader keyword.`}
          action={
            <button
              onClick={() => navigate(jobsLink)}
              className="inline-flex items-center gap-2 px-5 py-2 bg-[#0076BC] text-white rounded-xl font-semibold text-sm hover:opacity-90 transition"
            >
              Browse jobs <ArrowRight className="w-4 h-4" />
            </button>
          }
        />
      )}

      {status === "done" && jobs.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job) => <JobCard key={job.id} job={job} />)}
        </div>
      )}
    </div>
  );
}
