const steps = [
  [
    "profile",
    "Build your profile",
    "Add your skills, link your GitHub, and share what you’d like to work on.",
  ],
  [
    "connect",
    "Find a collaborator",
    "Browse by skill, experience, or location. Send a request when you find a fit.",
  ],
  [
    "build",
    "Start building",
    "Once connected, share code in chat or hop on a video call to share your screen.",
  ],
];
export default function Journey() {
  return (
    <section id="how" className="journey wrap">
      <h2>How it works</h2>
      <ol>
        {steps.map(([asset, title, text]) => (
          <li key={asset}>
            <img width="88" height="72" alt="" src={"/" + asset + ".png"} />
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
