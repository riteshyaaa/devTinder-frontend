import Journey from "./Journey";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const developers = [
  {
    name: "Maya Chen",
    role: "Frontend developer",
    city: "Toronto",
    avatar: 1,
    skills: ["React", "TypeScript", "Node.js"],
    bio: "I’m building a concert map for independent venues. Looking for someone who knows their way around a ticketing API.",
  },
  {
    name: "Alex Rivera",
    role: "Systems engineer",
    city: "Austin",
    avatar: 0,
    skills: ["Rust", "Go", "Python"],
    bio: "I’m making a terminal tool for exploring big log files. Want to pair on making search faster?",
  },
  {
    name: "Priya Das",
    role: "Full-stack developer",
    city: "Bengaluru",
    avatar: 3,
    skills: ["Python", "React", "Go"],
    bio: "I’m working on a study planner for my coding group. I’d love a teammate to tackle calendar sync.",
  },
  {
    name: "Marcus Thorne",
    role: "Backend developer",
    city: "London",
    avatar: 2,
    skills: ["Node.js", "Rust", "TypeScript"],
    bio: "Building a real-time scoreboard for our next hackathon. Looking for someone to design the live rankings view.",
  },
];
const stack = ["React", "Python", "TypeScript", "Node.js", "Rust", "Go"];
const choices = [
  ["Pass", "×", "Passed on"],
  ["Super like", "★", "Super liked"],
  ["Connect", "✓", "Sent a demo request to"],
];

function profileContent(dev) {
  return (
    <>
      <div className="bio">
        <img
          src={"/dev" + dev.avatar + ".png"}
          width="88"
          height="72"
          alt=""
          draggable="false"
        />
        <div>
          <h3>{dev.name}</h3>
          {dev.role}
          <br />
          {dev.city}
        </div>
      </div>
      <p>{dev.bio}</p>
      <ul>
        {dev.skills.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

export default function DiscoveryShowcase() {
  const [skill, setSkill] = useState("");
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState("");
  const [intent, setIntent] = useState("");
  const [departure, setDeparture] = useState(null);
  const leavingCard = useRef(null);

  useEffect(() => {
    if (!departure) return;
    const animation = leavingCard.current?.getAnimations()[0];
    if (!animation) {
      setDeparture(null);
      return;
    }
    const finish = () => setDeparture(null);
    animation.addEventListener("finish", finish);
    animation.addEventListener("cancel", finish);
    return () => {
      animation.removeEventListener("finish", finish);
      animation.removeEventListener("cancel", finish);
    };
  }, [departure]);

  const people = developers.filter(
    (person) => !skill || person.skills.includes(skill),
  );
  const dev = people[index % people.length];
  function explore(name) {
    filter(name);
    const section = document.getElementById("discover");
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: "center" });
  }
  function filter(next) {
    setDeparture(null);
    setIntent("");
    setSkill(next);
    setIndex(0);
    setMessage("");
  }
  function choose([action, , label], offset = 0) {
    setDeparture({ dev, intent: action, start: offset * 0.55 });
    setIntent("");
    setMessage(label + " " + dev.name + ".");
    setIndex(index + 1);
  }
  return (
    <>
      <div
        className="stack-picker"
        aria-label="Explore sample profiles by skill"
        role="group"
      >
        <div className="wrap">
          {stack.map((name) => (
            <button
              aria-label={"Explore " + name + " sample profiles"}
              key={name}
              aria-pressed={skill === name}
              onClick={() => explore(name)}
            >
              <img
                src={"/stack/" + name + ".svg"}
                width="32"
                height="32"
                alt=""
              />
              {name}
              <span aria-hidden="true">↓</span>
            </button>
          ))}
        </div>
      </div>
      <Journey />
      <section
        className="playground"
        id="discover"
        tabIndex={-1}
        aria-labelledby="discovery-title"
      >
        <div className="wrap playground-grid">
          <div>
            <span className="kicker">Discovery playground</span>
            <h2 id="discovery-title">
              Who would you <em>build with?</em>
            </h2>
            <p>
              Pick a stack. Swipe right to connect, left to pass, or use the
              buttons below.
            </p>
            <label htmlFor="stack">Filter by skill</label>
            <select
              id="stack"
              value={skill}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All technologies</option>
              {stack.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </div>
          <div className="deck" data-intent={intent}>
            <div className="demo-window">
              <div className="window-title">
                Sample profiles
                {(intent || departure) && (
                  <span
                    className="decision-stamp"
                    data-action={intent || departure.intent}
                    aria-hidden="true"
                  >
                    {intent || departure.intent}
                  </span>
                )}
                <span>
                  {(index % people.length) + 1} / {people.length}
                </span>
              </div>
              <div className="profile-stage">
                <motion.div
                  key={dev.name}
                  className="demo-person"
                  drag="x"
                  dragMomentum={false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.55}
                  onDrag={(_, { offset }) =>
                    setIntent(
                      Math.abs(offset.x) < 40
                        ? ""
                        : offset.x > 0
                          ? "Connect"
                          : "Pass",
                    )
                  }
                  onDragEnd={(_, { offset }) => {
                    setIntent("");
                    if (Math.abs(offset.x) > 85)
                      choose(offset.x > 0 ? choices[2] : choices[0], offset.x);
                  }}
                >
                  {profileContent(dev)}
                </motion.div>
                {departure && (
                  <div
                    key={"exit-" + index}
                    aria-hidden="true"
                    className="departing"
                    style={{ "--start-x": departure.start + "px" }}
                    data-action={departure.intent}
                    ref={leavingCard}
                  >
                    {profileContent(departure.dev)}
                  </div>
                )}
              </div>
              <div className="decisions">
                {choices.map((choice) => {
                  const [label, icon] = choice;
                  return (
                    <button key={label} onClick={() => choose(choice)}>
                      <span aria-hidden="true">{icon}</span>
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div role="status" className="demo-status">
              {message
                ? message + " Up next: " + dev.name
                : "Demo only. No real requests are sent."}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
