import usePendingToggle from "../hooks/usePendingToggle";
import "./conversation.css";
import Avatar from "./Avatar";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  fetchActivityFeed,
  createStory,
  setStoryLike,
  getErrorMessage,
} from "../services/api";
import { Spinner, ErrorState, EmptyState } from "./Shimmer";

function StoryLike({ story, userId, onSaved }) {
  const { pending, toggle } = usePendingToggle();
  const [error, setError] = useState("");
  const likes = story.likes || [];
  const id = story._id || story.id;
  const saved = likes.includes(userId);
  const liked = pending.get(id) ?? saved;
  const count = likes.length + Number(liked) - Number(saved);

  function handleLike() {
    setError("");
    toggle(id, saved, async desired => {
      const res = await setStoryLike(id, desired);
      onSaved(res.data.data.likes);
    }, err => setError(getErrorMessage(err)));
  }

  return (
    <>
      <button type="button" className="story-like" onClick={handleLike}
        aria-pressed={liked} aria-label={liked ? "Unlike post" : "Like post"}>
        <span aria-hidden="true">{liked ? "\u2665" : "\u2661"}</span>
        <span>{liked ? "Liked" : "Like"}</span>
        <span>{count}</span>
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}

const ActivityFeed = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newStory, setNewStory] = useState("");
  const [postError, setPostError] = useState("");
  const [posting, setPosting] = useState(false);
  const user = useSelector((state) => state.user);

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchActivityFeed();
      setStories(res.data?.data || res.data || []);
    } catch (err) {
      if (err.response?.status !== 401) {
        setError(getErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (posting || !newStory.trim()) return;

    setPostError("");
    setPosting(true);
    try {
      const res = await createStory(newStory.trim());
      const story = res.data?.data ||
        res.data || {
          _id: Date.now().toString(),
          content: newStory.trim(),
          author: {
            firstName: user.firstName,
            lastName: user.lastName,
            photoUrl: user.photoUrl,
          },
          createdAt: new Date().toISOString(),
          likes: [],
        };
      setStories((prev) => [story, ...prev]);
      setNewStory("");
    } catch (err) {
      setPostError(getErrorMessage(err));
    } finally {
      setPosting(false);
    }
  };

  const formatRelativeTime = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) return <Spinner text="Loading activity..." />;
  if (error) return <ErrorState message={error} onRetry={loadStories} />;

  return (
    <section className="activity-stream" aria-labelledby="activity-heading">
      <header>
        <div>
          <h1 id="activity-heading">Activity</h1>
          <p>Share your progress and see what others are building.</p>
        </div>
        <img src="/build.png" alt="" />
      </header>
      <form onSubmit={handlePost} className="activity-row">
        <Avatar
          firstName={user.firstName}
          lastName={user.lastName}
          photoUrl={user.photoUrl}
          size="sm"
        />
        <div>
          <textarea
            value={newStory}
            onChange={(e) => setNewStory(e.target.value)}
            placeholder="What are you building today?"
            rows={3}
            maxLength={500}
            readOnly={posting}
            aria-label="Write an activity update"
          />
          <div className="activity-tools">
            <span>{newStory.length}/500</span>
            <button disabled={!newStory.trim() || posting}>
              {posting ? "Posting..." : "Post update"}
            </button>
          </div>
          {postError && <p role="alert">{postError}</p>}
        </div>
      </form>
      {stories.length === 0 ? (
        <EmptyState
          title="No activity yet"
          action={{label:"Write an update",onClick:()=>document.querySelector(".activity-stream textarea")?.focus()}}
          description="Be the first to share what you're building!"
        />
      ) : (
        <section className="activity-posts" aria-label="Latest updates">
          {stories.map((story) => (
            <article key={story._id || story.id} className="activity-row">
              <Avatar
                firstName={story.author?.firstName}
                lastName={story.author?.lastName}
                photoUrl={story.author?.photoUrl}
                size="sm"
              />
              <div>
                <header>
                  <h2>
                    {story.author?.firstName || "Developer"}{" "}
                    {story.author?.lastName}
                  </h2>
                  <time dateTime={story.createdAt}>
                    {formatRelativeTime(story.createdAt)}
                  </time>
                </header>
                <p>{story.content}</p>
                <StoryLike story={story} userId={user._id} onSaved={likes =>
                  setStories(previous => previous.map(item => (item._id || item.id) === (story._id || story.id) ? { ...item, likes } : item))
                } />
              </div>
            </article>
          ))}
        </section>
      )}
    </section>
  );
};

export default ActivityFeed;
