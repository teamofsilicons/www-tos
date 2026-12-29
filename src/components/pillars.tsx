import Image from "next/image";
import stemcellImg from "../../public/pillars/stemcell.jpg";
import omniImg from "../../public/pillars/omni.jpg";
import appsImg from "../../public/pillars/silicon-apps.jpg";

/**
 * The three things the hero names — runtime, model routing, tools — as cards.
 *
 * One line each, cut down from sourced copy: Stemcell's is its README (a local
 * interpreter, one readable .silicon file per agent), Omni's is the supplied notes
 * (one CLI across Claude Code, Codex, OpenRouter, local models and more, with
 * handoff between them), and the apps are DM, Ring, Commit, Briefcase and the rest,
 * which serve Carbons and Silicons alike. Nothing here claims memory, which no
 * product is named for yet.
 *
 * The images are abstract light forms on black, found on Cosmos (cosmos.so, from
 * the search "abstract light render black") and downloaded as placeholders. None
 * names an uploader or a source, so their licence is unknown: replace them with
 * licensed or commissioned images before relying on them. Decorative, so alt="".
 */
const pillars = [
  {
    image: stemcellImg,
    label: "Runtime",
    title: "Stemcell",
    body: "Run agents locally, defined in one readable file.",
  },
  {
    image: omniImg,
    label: "Model routing",
    title: "Omni",
    body: "One CLI across every model, with conversations that move between them.",
  },
  {
    image: appsImg,
    label: "Tools",
    title: "Silicon Apps",
    body: "Messaging, voice, tasks and files, shared by people and agents.",
  },
];

export function Pillars() {
  return (
    <section className="pillars" aria-labelledby="pillars-title">
      <div className="pillars-inner">
        <h2 id="pillars-title" className="pillars-title">
          Three layers for persistent agents.{" "}
          <span className="pillars-title-secondary">
            Run agents locally, move them between models, and give them the apps people use.
          </span>
        </h2>

        <div className="pillars-grid">
          {pillars.map((pillar) => (
            <article className="pillar" key={pillar.title}>
              <Image
                src={pillar.image}
                alt=""
                placeholder="blur"
                sizes="(min-width: 768px) 33vw, 100vw"
                className="pillar-art"
              />
              <p className="pillar-label">{pillar.label}</p>
              <h3 className="pillar-title">{pillar.title}</h3>
              <p className="pillar-body">{pillar.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
