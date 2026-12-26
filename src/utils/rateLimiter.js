/**
 * Client-side swipe rate limiter.
 *
 * Tracks daily swipe count in localStorage. Resets at midnight.
 * Free tier: 50 swipes/day. Shows remaining count.
 *
 */

const storageKey = (userId) => "devtinder-swipe-limit:" + userId;
const DAILY_LIMIT = 50;

/**
 * Get current swipe data from localStorage.
 * Resets automatically if the stored date is not today.
 */
export const getSwipeData = (userId) => {
  try {
    const stored = localStorage.getItem(storageKey(userId));
    if (stored) {
      const data = JSON.parse(stored);
      if (data.date === new Date().toDateString()) {
        return data;
      }
    }
  } catch {
    // Corrupted data — reset
  }
  // Default: fresh day
  return { count: 0, date: new Date().toDateString() };
};

/**
 * Record a swipe action. Returns updated data.
 */
export const recordSwipe = (userId) => {
  const data = getSwipeData(userId);
  data.count += 1;
  data.date = new Date().toDateString();
  localStorage.setItem(storageKey(userId), JSON.stringify(data));
  return data;
};

/**
 * Check if user can still swipe today.
 */
export const canSwipe = (userId) => {
  const data = getSwipeData(userId);
  return data.count < DAILY_LIMIT;
};

/**
 * Get remaining swipes for today.
 */
export const getRemaining = (userId) => {
  const data = getSwipeData(userId);
  return Math.max(0, DAILY_LIMIT - data.count);
};

/**
 * Reset swipe counter (for testing or premium override).
 */
export const resetSwipeLimit = (userId) => {
  localStorage.removeItem(storageKey(userId));
};

/**
 * React hook for swipe rate limiting.
 */
export const useSwipeLimit = (userId) => {
  const data = getSwipeData(userId);
  return {
    canSwipe: data.count < DAILY_LIMIT,
    remaining: Math.max(0, DAILY_LIMIT - data.count),
    used: data.count,
    limit: DAILY_LIMIT,
    recordSwipe: () => recordSwipe(userId),
    reset: () => resetSwipeLimit(userId),
  };
};
