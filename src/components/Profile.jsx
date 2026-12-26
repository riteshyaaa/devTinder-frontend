import { useSelector } from "react-redux";
import EditProfile from "./EditProfile";
import ProfileCompleteness from "./ProfileCompleteness";
import PortfolioSection from "./PortfolioSection";
import LookingForSection from "./LookingForSection";
import GitHubSection from "./GitHubSection";

const Profile = () => {
  const user = useSelector((store) => store.user);

  if (!user) return null;

  return (
    <div className="profile-settings max-w-4xl mx-auto px-4 py-6">
      <header className="profile-title">
        <div>
          <h1>Your profile</h1>
          <nav aria-label="Profile sections">
            <a href="#details">Edit details</a>
            <a href="#goals">Looking for</a>
            <a href="#portfolio">Portfolio</a>
            <a href="#github">GitHub</a>
          </nav>
        </div>
        <img src="/profile.png" alt="" />
      </header>
      <ProfileCompleteness user={user} />

      {/* GitHub Integration */}
      <GitHubSection user={user} />

      {/* Looking For Status */}
      <LookingForSection user={user} />

      {/* Portfolio Showcase */}
      <PortfolioSection user={user} />

      {/* Edit Profile Form */}
      <EditProfile user={user} />
    </div>
  );
};

export default Profile;
