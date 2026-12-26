import { useCallback, useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addFeed, removeUserFromFeed, restoreProfile } from "../utils/feedSlice";
import {
  fetchFeed,
  sendConnectionRequest,
  sendSuperLike,
  boostProfile,
  undoLastSwipe,
  getErrorMessage,
} from "../services/api";
import { updateUsage } from "../utils/userSlice";

const MAX_UNDO_HISTORY = 3;
const DAILY_SUPER_LIKES = 3;


/**
 * Custom hook for feed logic.
 *
 * Features:
 * - Feed fetching with filters + advanced sorting (boost priority and recent activity)
 * - Swipe: interested / ignored
 * - Super Like: limited daily (3/day), shows high interest to the other user
 * - Boost: 30-min profile visibility boost
 * - Multi-undo: revert last 3 ignored swipes
 */
const useFeed = () => {
  const account = useSelector((state) => state.user);
  const accountId = account._id;

  const boostKey = "devtinder-boost-end:" + accountId;
  const [undoError, setUndoError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ skills: [], experienceLevel: "", location: "", smartMatch: false });
  const [undoHistory, setUndoHistory] = useState([]);
  const [undoLoading, setUndoLoading] = useState(false);
  const [day, setDay] = useState(() => new Date().toISOString().slice(0, 10));
  useEffect(() => {
    const timer = setInterval(() => setDay(new Date().toISOString().slice(0, 10)), 30000);
    return () => clearInterval(timer);
  }, []);
  const usage = account.dailyUsage?.day === day ? account.dailyUsage : {};
  const swipesRemaining = 50 - (usage.swipes || 0);
  const superLikesRemaining = DAILY_SUPER_LIKES - (usage.superLikes || 0);
  const [boostActive, setBoostActive] = useState(false);
  const [boostEndTime, setBoostEndTime] = useState(null);
  const feed = useSelector((store) => store.feed);
  const dispatch = useDispatch();
  const latestFeedRequest = useRef(0);
  const undoHistoryRef = useRef([]);

  const clearError = useCallback(() => setError(""), []);

  const syncUsage = useCallback(response => {
    if (response?.data?.usage) dispatch(updateUsage({ accountId, usage: response.data.usage }));
  }, [dispatch, accountId]);

  const getFeed = useCallback(
    async (forceRefresh = false, customFilters = null) => {
      if (feed && !forceRefresh && !customFilters) return;
      setError("");
      const request = ++latestFeedRequest.current;
      setLoading(true);
      try {
        const activeFilters = customFilters || filters;
        // Add advanced sort params — backend handles prioritization
        const params = {
          ...activeFilters,
          sortBy: "smart", // tells backend: active boosts first, then recent activity
        };
        const res = await fetchFeed(params);
        if (request === latestFeedRequest.current) dispatch(addFeed(res.data));
      } catch (err) {
        if (request === latestFeedRequest.current && err.response?.status !== 401) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (request === latestFeedRequest.current) setLoading(false);
      }
    },
    [feed, dispatch, filters]
  );

  const handleSwipe = useCallback(
    async (status, userId) => {
      const swipedUser = feed?.find((u) => u._id === userId);
      try {
        const res = await sendConnectionRequest(status, userId);
        dispatch(removeUserFromFeed(userId));

        syncUsage(res);

        // Store in undo history (only "ignored" can be undone, max 3)
        if (status === "ignored" && swipedUser) {
          setUndoError("");
          const newHistory = [{ user: swipedUser, status }, ...undoHistoryRef.current].slice(0, MAX_UNDO_HISTORY);
          undoHistoryRef.current = newHistory;
          setUndoHistory(newHistory);
        }

        const isMatch = res.data?.isMatch || res.data?.data?.isMatch || false;
        return { success: true, isMatch };
      } catch (err) {
        syncUsage(err.response);
        return { success: false, error: getErrorMessage(err) };
      }
    },
    [dispatch, feed, syncUsage]
  );

  /**
   * Super Like — limited to DAILY_SUPER_LIKES per day.
   * Sends with special "superlike" status so the other user sees it highlighted.
   */
  const handleSuperLike = useCallback(
    async (userId) => {
      if (superLikesRemaining <= 0) {
        return { success: false, error: "No Super Likes remaining today. Resets at midnight UTC!" };
      }
      try {
        const res = await sendSuperLike(userId);
        dispatch(removeUserFromFeed(userId));
        syncUsage(res);
        const isMatch = res.data?.isMatch || res.data?.data?.isMatch || false;
        return { success: true, isMatch, isSuperLike: true };
      } catch (err) {
        syncUsage(err.response);
        return { success: false, error: getErrorMessage(err) };
      }
    },
    [dispatch, syncUsage, superLikesRemaining]
  );

  /**
   * Boost — increases profile visibility for 30 minutes.
   */
  const handleBoost = useCallback(async () => {
    try {
      const res = await boostProfile();
      setBoostActive(true);
      const endTime = Date.parse(res.data?.data?.boostExpiresAt) || Date.now() + 30 * 60 * 1000;
      setBoostEndTime(endTime);
      localStorage.setItem(boostKey, endTime.toString());

      return { success: true };
    } catch (err) {
      return { success: false, error: getErrorMessage(err) };
    }
  }, [boostKey]);

  // Check and manage existing boost timer on mount and when boostEndTime changes
  useEffect(() => {
    const stored = localStorage.getItem(boostKey) || Date.parse(account.boostExpiresAt);
    let timerId = null;

    if (stored) {
      const endTime = parseInt(stored, 10);
      if (endTime > Date.now()) {
        setBoostActive(true);
        setBoostEndTime(endTime);
        const remaining = endTime - Date.now();
        timerId = setTimeout(() => {
          setBoostActive(false);
          setBoostEndTime(null);
          localStorage.removeItem(boostKey);
        }, remaining);
      } else {
        setBoostActive(false);
        setBoostEndTime(null);
        localStorage.removeItem(boostKey);
      }
    }

    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, [boostEndTime, boostKey, account.boostExpiresAt]);

  /**
   * Undo — reverts the most recent ignored swipe (up to last 3).
   */
  const handleUndo = useCallback(async () => {
    if (undoHistoryRef.current.length === 0) {
      return { success: false, error: "Nothing to undo" };
    }

    if (undoLoading) return;
    setUndoError("");
    setUndoLoading(true);
    const toUndo = undoHistoryRef.current[0];
    try {
      await undoLastSwipe(toUndo.user._id);
    } catch (err) {
      const message = getErrorMessage(err);
      setUndoError("Could not undo. " + message);
      return { success: false, error: message };
    } finally {
      setUndoLoading(false);
    }

    dispatch(restoreProfile(toUndo.user));

    // Remove from undo history
    const newHistory = undoHistoryRef.current.slice(1);
    undoHistoryRef.current = newHistory;
    setUndoHistory(newHistory);
    return { success: true };
  }, [dispatch, undoLoading]);

  const updateFilters = useCallback(
    (newFilters) => {
      setFilters(newFilters);
      getFeed(true, newFilters);
    },
    [getFeed]
  );

  const resetFilters = useCallback(() => {
    const empty = { skills: [], experienceLevel: "", location: "", smartMatch: false };
    setFilters(empty);
    getFeed(true, empty);
  }, [getFeed]);

  const retry = useCallback(() => {
    setError("");
    return getFeed(true);
  }, [getFeed]);

  return {
    feed,
    loading,
    error,
    filters,
    undoHistory,
    undoLoading,
    undoError,
    swipesRemaining,
    superLikesRemaining,
    boostActive,
    boostEndTime,
    clearError,
    getFeed,
    handleSwipe,
    handleSuperLike,
    handleBoost,
    handleUndo,
    updateFilters,
    resetFilters,
    retry,
  };
};

export default useFeed;
