import { combineReducers, configureStore } from "@reduxjs/toolkit";
import authReducer, { setUnauthenticated } from "./authSlice.jsx";
import userReducer, { addUser, removeUser } from "./userSlice.jsx";
import userFeed from "./feedSlice.jsx";
import userConnections from "./connectionSlice.jsx";
import userRequest from "./requestSlice.jsx";
import notificationReducer from "./notificationSlice.jsx";

const rootReducer = combineReducers({
    auth: authReducer,
    user: userReducer,
    feed: userFeed,
    connections: userConnections,
    requests: userRequest,
    notifications: notificationReducer,
});

const appStore = configureStore({
  reducer(state, action) {
    const switchingAccounts = addUser.match(action) && state?.user &&
      state.user._id !== action.payload?._id;
    if (removeUser.match(action) || setUnauthenticated.match(action) || switchingAccounts) {
      state = undefined;
    }
    return rootReducer(state, action);
  },
});

export default appStore;
