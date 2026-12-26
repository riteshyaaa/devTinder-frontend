import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "user",
  initialState: null,
  reducers: {
    addUser: (state, action) => {
     return action.payload; 
      
    },
    updateUsage: (state, { payload }) => {
      if (state?._id !== payload.accountId) return;
      const next = payload.usage;
      const previous = state.dailyUsage;
      if (previous?.day > next.day) return;
      state.dailyUsage = previous?.day === next.day ? {
        day: next.day,
        swipes: Math.max(previous.swipes, next.swipes),
        superLikes: Math.max(previous.superLikes, next.superLikes),
      } : next;
    },
    removeUser: () => null,
  },
});


export const { addUser, removeUser, updateUsage } = userSlice.actions;
export default userSlice.reducer;
