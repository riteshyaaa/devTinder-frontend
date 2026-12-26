import { createSlice } from "@reduxjs/toolkit";

const feedSlice = createSlice({
  name: "feed",
  initialState: null,
  reducers: {
    addFeed: (state, action) => {
      return action.payload;
    },
    restoreProfile: (state, { payload }) => [
      payload,
      ...(state || []).filter((user) => user._id !== payload._id),
    ],
    removeUserFromFeed: (state, action) => {
      if (!state || !Array.isArray(state)) return null;
      const newArray = state.filter((r) => r._id !== action.payload);
      return newArray;
    },
  },
});

export const { addFeed, removeUserFromFeed, restoreProfile } = feedSlice.actions;

export default feedSlice.reducer;
