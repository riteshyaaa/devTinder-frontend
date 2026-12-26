import { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import "./discover.css";
import { addFeed } from "../utils/feedSlice";
import { useSelector, useDispatch } from "react-redux";
import SwipeableCard from "./SwipeableCard";
import MatchModal from "./MatchModal";
import FeedFilter from "./FeedFilter";
import useFeed from "../hooks/useFeed";
import { CardSkeleton, ErrorState, EmptyState } from "./Shimmer";

const Feed = () => {
  const {
    feed,
    loading,
    error,
    filters,
    undoHistory,
    undoLoading,
    undoError,
    superLikesRemaining,
    boostActive,
    boostEndTime,
    getFeed,
    handleSwipe,
    handleSuperLike,
    handleBoost,
    handleUndo,
    updateFilters,
    resetFilters,
    retry,
  } = useFeed();
  const dispatch = useDispatch();
  const stage = useRef(null);
  const currentUser = useSelector((state) => state.user);
  const [matchedUser, setMatchedUser] = useState(null);
  const [showMatch, setShowMatch] = useState(false);
  const [boostLoading, setBoostLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    getFeed();
  }, [getFeed]);

  useEffect(() => { setActionError(""); }, [feed]);

  const onSwipe = async (status, userId) => {
    const swipedUser = feed?.find((u) => u._id === userId);
    setActionError("");
    const result = await handleSwipe(status, userId);

    if (result.success && result.isMatch && swipedUser) {
      setMatchedUser(swipedUser);
      setShowMatch(true);
    }
    if (!result.success) setActionError(result.error);
    return result;
  };

  const onSuperLike = async (userId) => {
    const swipedUser = feed?.find((u) => u._id === userId);
    setActionError("");
    const result = await handleSuperLike(userId);

    if (result.success && result.isMatch && swipedUser) {
      setMatchedUser(swipedUser);
      setShowMatch(true);
    } else if (!result.success) {
      setActionError(result.error);
    }
    return result;
  };

  const onBoost = async () => {
    setActionError("");
    setBoostLoading(true);
    const result = await handleBoost();
    if (!result.success) setActionError(result.error);
    setBoostLoading(false);
  };

  const handleCloseMatch = () => {
    setShowMatch(false);
    setMatchedUser(null);
  };

  // Format boost remaining time
  const getBoostTimeRemaining = () => {
    if (!boostEndTime) return "";
    const remaining = Math.max(0, boostEndTime - Date.now());
    const mins = Math.floor(remaining / 60000);
    return `${mins}m`;
  };

  if (loading && !feed) {
    return (
      <div className="flex flex-col items-center my-10">
        <CardSkeleton />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={retry} />;
  }

  const filtered =
    filters.skills.length ||
    filters.experienceLevel ||
    filters.location ||
    filters.smartMatch;
  const upcoming = feed?.slice(1, 5) || [];

  return (
    <div className="discovery mx-auto py-6 px-4">
      {/* Filter Panel */}
      <aside className="discover-tools">
        <h1>Discover</h1>
        <img
          className="discover-art"
          src="/pair.png"
          alt=""
          width="204"
          height="143"
        />
        <p className="text-slate-400 mt-2 mb-6">Find someone to build with.</p>
        <FeedFilter
          filters={filters}
          onFiltersChange={updateFilters}
          onReset={resetFilters}
        />
      </aside>

      {/* Feed Content */}
      <div
        ref={stage}
        tabIndex={-1}
        aria-label="Current profile"
        role="region"
        className="discover-stage flex flex-col items-center min-w-0"
        aria-busy={loading}
      >
        {!feed?.length ? (
          <EmptyState
            title={filtered ? "No profiles match these filters" : "You’ve reached the end"}
            description={
              filtered
                ? "Try another stack or broaden your search."
                : "Check back for new developers or explore open projects."
            }
            action={
              filtered
                ? { label: "Clear Filters", onClick: resetFilters }
                : { label: "Check for new profiles", onClick: retry }
            }
          />
        ) : (
          <>
            {/* Boost & Super Like Status Bar */}
            <div className="discover-status">
              {/* Boost Button */}
              <button
                onClick={onBoost}
                disabled={boostActive || boostLoading}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  boostActive
                    ? "bg-ember-600 hover:bg-ember-700 text-white shadow-md shadow-amber-500/30"
                    : "bg-white/5 hover:bg-white/10 text-amber-300 border border-amber-500/30"
                }`}
                aria-label={
                  boostActive
                    ? `Boost active (${getBoostTimeRemaining()} remaining)`
                    : "Boost your profile"
                }
                title="Boost your profile visibility for 30 minutes"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                  />
                </svg>
                {boostLoading ? (
                  <span className="w-3 h-3 border-2 border-amber-300/30 border-t-amber-300 rounded-full animate-spin" />
                ) : boostActive ? (
                  `Boost Active (${getBoostTimeRemaining()})`
                ) : (
                  "Boost Profile"
                )}
              </button>

              {/* Super Like Counter Badge */}
              <div className="px-3 py-1.5 rounded-xl bg-ember-500/10 border border-ember-500/20 text-ember-300 text-xs font-mono font-medium flex items-center gap-1.5">
                <span>★</span>
                <span>
                  {superLikesRemaining} Super Like
                  {superLikesRemaining !== 1 ? "s" : ""} left
                </span>
              </div>
            </div>

            {/* Action feedback */}
            <AnimatePresence>
              {actionError && (
                <motion.div
                  role="alert" initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs mb-3 max-w-sm"
                >
                  {actionError}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Swipeable Card */}
            <AnimatePresence mode="wait">
              <motion.div
                className="w-full"
                key={feed[0]._id}
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <SwipeableCard
                  user={feed[0]}
                  onSwipe={onSwipe}
                  onSuperLike={onSuperLike}
                  superLikesRemaining={superLikesRemaining}
                />
              </motion.div>
            </AnimatePresence>
          </>
        )}

        {undoError && (
          <p role="alert" className="mt-3 text-rose-300">
            {undoError}
          </p>
        )}
        {/* Undo Action Pill */}
        <AnimatePresence>
          {undoHistory.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 flex items-center gap-2 z-10"
            >
              <button
                onClick={handleUndo}
                disabled={undoLoading}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-all flex items-center gap-2 shadow-lg"
                aria-label="Undo last swipe"
              >
                {undoLoading ? (
                  <span className="w-3.5 h-3.5 border-2 border-amber-300/30 border-t-amber-300 rounded-full animate-spin" />
                ) : (
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
                    />
                  </svg>
                )}
                <span>Undo ({undoHistory[0]?.user.firstName})</span>
              </button>
              {undoHistory.length > 1 && (
                <span className="px-2 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] font-mono text-slate-400">
                  +{undoHistory.length - 1} more
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <aside className="discover-next">
        {upcoming.length === 0 && (
          <section className="discover-account">
            <Avatar firstName={currentUser.firstName} lastName={currentUser.lastName} photoUrl={currentUser.photoUrl} />
            <h2>{currentUser.firstName} {currentUser.lastName}</h2>
            <p>{currentUser.skills?.join(" / ") || "Add skills to your profile to highlight what you share with other developers."}</p>
          </section>
        )}
        {upcoming.length > 0 && (
          <section>
            <h2>Up next</h2>
            {upcoming.map((person) => (
              <button
                key={person._id}
                disabled={loading || undoLoading}
                onClick={() => {
                  dispatch(
                    addFeed([
                      person,
                      ...feed.filter((item) => item._id !== person._id),
                    ]),
                  );
                  stage.current.focus({ preventScroll: true });
                  stage.current.scrollIntoView({ block: "nearest" });
                }}
                aria-label={`Preview ${person.firstName} ${person.lastName || ""}`}
              >
                <Avatar
                  firstName={person.firstName}
                  lastName={person.lastName}
                  photoUrl={person.photoUrl}
                  size="sm"
                />
                <span>
                  <strong>
                    {person.firstName} {person.lastName}
                  </strong>
                  <small>
                    {person.skills?.slice(0, 3).join(" \u00b7 ") ||
                      person.location ||
                      person.experienceLevel}
                  </small>
                </span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            ))}
          </section>
        )}
        <section className="discover-links">
          <h2>Collaborate</h2>
          <Link to="/projects">
            <img src="/build.png" alt="" />
            Browse projects <span aria-hidden="true">&rarr;</span>
          </Link>
          <Link to="/requests">
            <img src="/connect.png" alt="" />
            Review requests <span aria-hidden="true">&rarr;</span>
          </Link>
          <Link to="/profile">
            <img src="/profile.png" alt="" />
            Edit your profile <span aria-hidden="true">&rarr;</span>
          </Link>
        </section>
      </aside>

      {/* Match Modal */}
      <MatchModal
        show={showMatch}
        matchedUser={matchedUser}
        currentUser={currentUser}
        onClose={handleCloseMatch}
      />
    </div>
  );
};

export default Feed;
