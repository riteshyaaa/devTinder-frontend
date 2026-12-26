import { useEffect } from "react";
import useAuth from "../hooks/useAuth";

/**
 * AuthInitializer — Runs once on application mount.
 * Triggers session verification to restore the authenticated user if a valid session cookie exists.
 */
const AuthInitializer = ({ children }) => {
  const { isAuthInitialized, fetchUser } = useAuth();

  useEffect(() => {
    if (!isAuthInitialized) {
      fetchUser();
    }
  }, [isAuthInitialized, fetchUser]);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel("devtinder-auth");
    channel.onmessage = event => {
      if (event.data === "logout") window.location.replace("/login");
    };
    return () => channel.close();
  }, []);

  return children;
};

export default AuthInitializer;
