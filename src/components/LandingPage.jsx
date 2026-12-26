import { useState } from "react";
import Studio from "./landing/Studio";
import "./landing/experience.css";
import { Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import DiscoveryShowcase from "./landing/DiscoveryShowcase";

const questions = [
  [
    "Can I join if I’m still learning?",
    "Yes. Add your experience level and the skills you’re learning to help other developers decide if you’d be a good fit.",
  ],
  [
    "Do I need a project to get started?",
    "You can explore open projects or find someone to pair program with before starting your own.",
  ],
  [
    "Who can message me?",
    "Chat and video calls are available between developers who have accepted a connection request.",
  ],
];
function renderDetails(items) {
  return items.map(([title, copy]) => (
    <details key={title}>
      <summary>{title}</summary>
      <p>{copy}</p>
    </details>
  ));
}
function followPointer(event) {
  if (event.pointerType !== "mouse") return;
  const scene = event.currentTarget;
  const bounds = scene.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  scene.style.setProperty("--sky-x", 18 * x + "px");
  scene.style.setProperty("--sky-y", 12 * y + "px");
}

export default function LandingPage() {
  const [paused, setPaused] = useState(false);
  const user = useSelector((state) => state.user);

  if (user) return <Navigate to="/feed" replace />;
  return (
    <div className="landing" data-paused={paused}>
      <section className="intro wrap">
        <div>
          <h1>
            Find your next
            <br />
            <em>dev partner.</em>
          </h1>
          <p>
            Meet developers who share your interests, match by tech stack, and
            build projects together.
          </p>
          <div className="actions">
            <Link className="action" to="/login?mode=signup">
              Get started <span aria-hidden="true">→</span>
            </Link>
            <a href="#discover" className="action secondary">
              <span className="play" aria-hidden="true" />
              Try demo
            </a>
          </div>
        </div>

        <div className="scene" onPointerMove={paused ? undefined : followPointer}>
          <img
            className="sky"
            src="/sunset.png"
            width="204"
            height="143"
            alt=""
          />
          <img
            className="pair"
            src="/pair.png"
            width="204"
            height="143"
            alt="Two developers in headphones coding together at a desk"
          />
          <span className="speech" aria-hidden="true" />
          <span className="heart-target" aria-hidden="true" />
          <span className="blink" aria-hidden="true" />
          <span className="blink partner" aria-hidden="true" />
          <span className="puff" aria-hidden="true" />
          <button
            type="button"
            className="motion-switch"
            aria-label={paused ? "Resume animations" : "Pause animations"}
            title={paused ? "Resume animations" : "Pause animations"}
            onClick={() => setPaused(!paused)}
          >
            <span aria-hidden="true" />
          </button>
        </div>
      </section>
      <DiscoveryShowcase />
      <Studio />
      <section className="wrap split" id="faq">
        <h2>Before you join</h2>
        <div>{renderDetails(questions)}</div>
      </section>
      <section className="launch">
        <div className="wrap">
          <div>
            <h2>
              Ready to ship
              <br />
              something together?
            </h2>
            <Link className="action dark" to="/login?mode=signup">
              Join DevTinder <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="rocket">
            <img src="/launch.png" alt="" width="144" height="90" />
          </div>
        </div>
      </section>
    </div>
  );
}
