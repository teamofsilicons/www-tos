/**
 * The three things the hero names — runtime, model routing, tools — as cards.
 *
 * Every line is sourced. "The local interpreter for Silicons" and the .silicon file's job
 * are stemcell's own README, near-verbatim. Omni's provider list and the handoff between
 * them are from the supplied notes and the previous llms.txt. The app list maps to DM, Ring,
 * Commit, Briefcase, Ting and Remind, and Silicon Apps is what stemcell names for
 * installation. Nothing here claims memory, which no product is named for yet.
 */
const pillars = [
  {
    label: "Runtime",
    title: "Stemcell",
    body: "The local interpreter for Silicons. One readable file defines an agent's workers, their models, and what happens on each event.",
    href: "https://docs.teamofsilicons.com",
    linkLabel: "Read the docs",
  },
  {
    label: "Model routing",
    title: "Omni",
    body: "One CLI across Claude Code, Codex, Antigravity, OpenCode, Pi, OpenRouter and local models. A conversation can move between them and pick up where it left off.",
    href: "https://omni.teamofsilicons.com",
    linkLabel: "See Omni",
  },
  {
    label: "Tools",
    title: "Silicon Apps",
    body: "Messaging, voice, tasks, files, notifications and scheduling — the same surfaces for Carbons and Silicons, installed and updated from one catalog.",
    href: "https://apps.teamofsilicons.com",
    linkLabel: "Browse the apps",
  },
];

function ArrowRight() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="pillar-arrow">
      <path d="M2 8L8 2M3.5 2H8V6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function Pillars() {
  return (
    <section className="pillars" aria-labelledby="pillars-title">
      <div className="pillars-inner">
        <h2 id="pillars-title" className="pillars-title">
          Three layers, all open source.
        </h2>

        <div className="pillars-grid">
          {pillars.map((pillar) => (
            <article className="pillar" key={pillar.title}>
              <p className="pillar-label">{pillar.label}</p>
              <h3 className="pillar-title">{pillar.title}</h3>
              <p className="pillar-body">{pillar.body}</p>
              <a
                className="pillar-link"
                href={pillar.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {pillar.linkLabel}
                <ArrowRight />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
