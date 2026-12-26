import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { fetchProfileAnalytics, getErrorMessage } from "../services/api";
import { Spinner, ErrorState } from "./Shimmer";

// Feed appearances are lifetime totals. Rates use the selected window.
const ProfileAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeRange, setTimeRange] = useState("week"); // week | month | all

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchProfileAnalytics(timeRange);
      const result = res.data?.data ?? res.data;
      setAnalytics(result?.matchCount != null ? result : null);
    } catch (err) {
      if (err.response?.status !== 401) {
        setError(getErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) return <Spinner text="Loading analytics..." />;
  if (error || !analytics)
    return (
      <ErrorState
        message={error || "Analytics unavailable."}
        onRetry={loadAnalytics}
      />
    );
  const data = analytics;
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Profile Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            See how developers interact with your profile.
          </p>
        </div>
        {/* Time Range Toggle */}
        <div className="join">
          {["week", "month", "all"].map((range) => (
            <button
              key={range}
              aria-pressed={timeRange === range}
              onClick={() => setTimeRange(range)}
              className={`join-item px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                timeRange === range
                  ? "bg-ember-600 text-white shadow-md shadow-black/10"
                  : "bg-white/5 text-slate-400 hover:text-white border border-white/10"
              }`}
            >
              {range === "week"
                ? "7 Days"
                : range === "month"
                  ? "30 Days"
                  : "All Time"}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4 mb-8">
        {[
          { label: "Lifetime feed appearances", value: data.profileViews },
          { label: "Interested", value: data.interestedCount },
          { label: "Matches", value: data.matchCount },
          { label: "Chats answered", value: data.responseRate == null ? "N/A" : `${data.responseRate}%` },
        ].map((stat, i) => {
          return (
            <motion.div
              key={stat.label}
              className="rounded-2xl bg-brand-surface/80 border border-white/5 hover:border-ember-500/30 p-4 text-center backdrop-blur-md transition-all duration-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <p className="text-2xl font-black text-white mt-2.5">
                {stat.value}
              </p>
              <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mt-1">
                {stat.label}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Detailed Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6">
        {/* Match Rate */}
        <div className="rounded-2xl bg-brand-surface/80 backdrop-blur-xl border border-white/10 p-5 shadow-lg shadow-black/20">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <svg
                className="w-4 h-4 text-emerald-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 21a9 9 0 100-18 9 9 0 000 18zm0 0a8.949 8.949 0 004.951-1.488A3.987 3.987 0 0013.5 16.5h-3a3.987 3.987 0 00-3.451 2.012A8.948 8.948 0 0012 21z"
                />
              </svg>
            </div>
            <span className="text-white">Match Rate</span>
          </h3>
          <div className="flex items-end gap-3">
            <span className="text-4xl font-bold text-white">
              {data.matchRate == null ? "N/A" : data.matchRate + "%"}
            </span>
            <span className="text-sm text-slate-400 mb-1">
              of your interests led to matches
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden mt-3">
            <div
              className="h-full rounded-full bg-emerald-700 hover:bg-emerald-800 transition-all duration-500"
              style={{ width: `${data.matchRate ?? 0}%` }}
            />
          </div>
        </div>

        {/* Activity Streak */}
        <div className="rounded-2xl bg-brand-surface/80 backdrop-blur-xl border border-white/10 p-5 shadow-lg shadow-black/20">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-ember-500/10 border border-orange-500/30 flex items-center justify-center">
              <svg
                className="w-4 h-4 text-orange-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <span className="text-white">Last seven days</span>
          </h3>
          <div className="flex items-end gap-3">
            <span className="text-4xl font-bold text-white">
              {data.weekActivity?.filter(Boolean).length ?? 0}
            </span>
            <span className="text-sm text-slate-400 mb-1">days active</span>
          </div>
          <div className="flex gap-1.5 mt-3">
            {data.weekActivity?.map((active, i) => (
              <div
                key={i}
                className={`w-full h-2.5 rounded-full transition-all ${
                  active ? "bg-ember-600 hover:bg-ember-700" : "bg-white/10"
                }`}
                role="img"
                title={`${i === 6 ? "Today" : i === 5 ? "Yesterday" : 6 - i + " days ago"}: ${
                  active ? "Active" : "Inactive"
                }`}
                aria-label={`${i === 6 ? "Today" : i === 5 ? "Yesterday" : 6 - i + " days ago"}: ${
                  active ? "Active" : "Inactive"
                }`}
              />
            ))}
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 mt-2">
            <span>6 days ago</span>
            <span>Today</span>
          </div>
        </div>

        {data.topSkills?.length > 0 && (
          <section>
            <h3 className="text-lg font-bold mb-2">Profile skills</h3>
            <p>{data.topSkills.map((skill) => skill.name).join(", ")}</p>
          </section>
        )}
        {data.tips?.length > 0 && (
          <section>
            <h3 className="text-lg font-bold mb-2">Suggested updates</h3>
            <ul className="list-disc pl-5">
              {data.tips.map((tip) => (
                <li key={tip}>{tip.split(" \u2014 ")[0]}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <section className="visibility-summary">
        <img src="/profile.png" alt="" />
        <div>
          <h2>Profile visibility</h2>
          <p>Estimated from profile details, recent activity and boosts.</p>
          <Link to="/profile">Update your profile</Link>
        </div>
        <strong>{data.visibilityScore ?? 0}/100</strong>
      </section>
    </div>
  );
};

export default ProfileAnalytics;
