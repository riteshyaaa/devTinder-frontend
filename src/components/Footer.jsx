import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Logo from "./ui/Logo";

export default function Footer() {
  const user = useSelector((state) => state.user);
  const { pathname } = useLocation();
  if (!user && pathname === "/")
    return (
      <footer className="endbar">
        <div className="wrap">
          <a href="#top">
            <Logo />
          </a>
          <nav aria-label="Explore DevTinder">
            <a href="#how">How it works</a>
            <a href="#discover">Discover</a>
            <a href="#features">Features</a>
            <a href="#faq">FAQ</a>
          </nav>
          <nav aria-label="Account">
            <Link to="/login">Log in</Link>
            <Link to="/login?mode=signup">Sign up</Link>
          </nav>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    );
  return (
    <footer className="site-footer">
      <div className="wrap">
        <Link to={user ? "/feed" : "/"}>
          <Logo />
        </Link>
        {user ? (
          <>
            <Link to="/projects">Projects</Link>
            <Link to="/challenges">Challenges</Link>
            <Link to="/analytics">Analytics</Link>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/login?mode=signup">Sign up</Link>
          </>
        )}
      </div>
    </footer>
  );
}
