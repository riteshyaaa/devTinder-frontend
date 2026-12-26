import { useState } from "react";

const stories = [
  {
    audience: "Side project builders",
    title: "Put a gig on the map.",
    copy: "Pick a venue or a map pin. Maya needs a developer to keep these showtimes in sync.",
    tab: "Project board",
  },
  {
    audience: "Pair programmers",
    title: "Debug it together.",
    copy: "Alex spots a bug. Friday shows appear on Saturday when the listings switch to UTC.",
    tab: "Chat",
  },
  {
    audience: "Open-source teams",
    title: "Bring in contributors.",
    copy: "The map is live. Maya shares the first release and invites other developers to help add cities.",
    tab: "Activity feed",
  },
  {
    audience: "Learners",
    title: "Practice between projects.",
    copy: "Turn the showtime bug into a coding exercise. How would you display the same gig across time zones?",
    tab: "Challenges",
  },
];

const venues = [
  { name: "West End Hall", show: "Jazz trio", time: "7:30 PM" },
  { name: "River Room", show: "Acoustic set", time: "8:00 PM" },
  { name: "Eastside Club", show: "Synth night", time: "10:00 PM" },
];

export default function Studio() {
  const [active, setActive] = useState(0);
  const venue = venues[active];

  function venueControls(i) {
    return {
      "aria-label": venues[i].name,
      "aria-pressed": active === i,
      onClick: () => setActive(i),
      onPointerEnter: (event) => {
        if (event.pointerType === "mouse") setActive(i);
      },
    };
  }

  const [step, setStep] = useState(0);
  const [applied, setApplied] = useState(false);
  const [sent, setSent] = useState(false);
  const [posted, setPosted] = useState(false);
  const [solution, setSolution] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [update, setUpdate] = useState(
    "Gig Atlas is live in Toronto! We need help mapping venues in Austin. Anyone interested?",
  );
  const story = stories[step];
  return (
    <section className="studio" id="features">
      <div className="wrap">
        <h2>
          Build <em>Gig Atlas</em> together
        </h2>
        <div
          className="story-nav"
          style={{ "--chapter": step }}
          role="group"
          aria-label="Explore product demos"
        >
          {stories.map((item, i) => (
            <button
              key={item.tab}
              aria-pressed={step === i}
              onClick={() => setStep(i)}
            >
              {item.tab}
            </button>
          ))}
        </div>
        <div className="studio-grid">
          <div className="story-copy">
            <div
              className="gig-street"
              role="group"
              aria-label="Explore sample venues"
            >
              <img src="/venues.png" width="204" height="81" alt="" />
              {venues.map((place, i) => (
                <button type="button" key={place.name} {...venueControls(i)}>
                  <span className="marquee" aria-hidden="true" />
                  {i === active && (
                    <span className="gig-notes" aria-hidden="true">
                      <i>♪</i>
                      <i>♫</i>
                      <i>♪</i>
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="gig-bill" aria-live="polite" aria-atomic="true">
              <span className="gig-meter" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <span key={active}>
                {venue.show} · {venue.name}
              </span>
              <b>{venue.time}</b>
            </div>
            <div key={story.tab} className="story-text">
              <span className="kicker">{story.audience}</span>
              <h3>{story.title}</h3>
              <p>{story.copy}</p>
            </div>
            <button
              className="next-scene"
              onClick={() => setStep((step + 1) % stories.length)}
            >
              {step === 3
                ? "Replay the story"
                : "Next · " + stories[step + 1].tab}{" "}
              →
            </button>
          </div>
          <div className="demo-window studio-screen">
            <div className="window-title">
              <span>{story.tab} demo</span>Sample data
            </div>
            <div className="screen-body" key={step}>
              {step === 0 && (
                <>
                  <div className="author">
                    <img src="/dev1.png" alt="" /> Maya Chen
                  </div>
                  <div className="venue-map">
                    <div
                      className="map-art"
                      role="group"
                      aria-label="Sample concert venues"
                    >
                      <img src="/atlas.png" width="170" height="46" alt="" />
                      {venues.map((place, i) => (
                        <button
                          className="map-pin"
                          key={place.name}
                          type="button"
                          {...venueControls(i)}
                        />
                      ))}
                    </div>
                    <div className="venue-listing">
                      <div key={venue.name}>
                        <b>{venue.name}</b> · {venue.show}
                      </div>
                      <span>{venue.time}</span>
                    </div>
                  </div>

                  <h4>Gig Atlas</h4>
                  <p>Looking for a backend partner to sync concert listings.</p>
                  <strong>Node.js · TypeScript</strong>
                  {applied && (
                    <p role="status">
                      Maya’s sample applicant list now includes you.
                    </p>
                  )}
                  <button onClick={() => setApplied(!applied)}>
                    {applied ? "Applied · Reset demo" : "Apply to project →"}
                  </button>
                </>
              )}
              {step === 1 && (
                <>
                  <div className="author">
                    <img src="/dev0.png" alt="" />
                    Alex Rivera
                  </div>
                  <p className="bubble">
                    The {venue.time} show at {venue.name} is a day off. Are we
                    using the venue’s time zone?
                  </p>
                  {sent && (
                    <p role="status" className="bubble reply">
                      That fixed it! The show is on Friday again.
                    </p>
                  )}
                  <button onClick={() => setSent(!sent)}>
                    {sent ? "Reset chat" : "Send sample reply →"}
                  </button>
                </>
              )}
              {step === 2 && (
                <>
                  <div className="author">
                    <img src="/dev1.png" alt="" />
                    Maya Chen
                  </div>
                  {posted ? (
                    <p role="status" className="bubble">
                      {update}
                    </p>
                  ) : (
                    <textarea
                      aria-label="Sample activity update"
                      rows="4"
                      maxLength={200}
                      value={update}
                      onChange={(event) => setUpdate(event.target.value)}
                    />
                  )}
                  <button
                    disabled={!update.trim()}
                    onClick={() => setPosted(!posted)}
                  >
                    {posted
                      ? "Posted locally · Edit demo"
                      : "Post sample update →"}
                  </button>
                </>
              )}
              {step === 3 && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitted(true);
                  }}
                >
                  <h4>Time zone shift</h4>
                  <label htmlFor="answer">
                    How would you convert a UTC timestamp to show {venue.time}{" "}
                    at {venue.name} in Toronto?
                  </label>
                  <textarea
                    id="answer"
                    placeholder="Write your approach…"
                    required
                    value={solution}
                    onChange={(e) => {
                      setSolution(e.target.value);
                      setSubmitted(false);
                    }}
                  />
                  {submitted && (
                    <p role="status">
                      ✓ Your sample solution is ready. Edit it to try again.
                    </p>
                  )}
                  <button disabled={!solution.trim() || submitted}>
                    {submitted ? "Submitted locally" : "Submit demo solution →"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
