import Image from "next/image";
import wall from "../../public/silicon-wall-agents-2880x1440-padded.png";

/**
 * One-column hero: the copy, left-aligned, with the Silicon wall below it running edge to
 * edge. The headline and subhead are the supplied copy, used as written.
 * The action points at Silicon Accounts rather than the old iam. host: every action in the
 * stack belongs to a `c:handle` or `si:handle` account, and the repos describe Accounts as
 * the successor to Silicon IAM.
 *
 * The wall is a 2.8 MB PNG, so it goes through next/image, which serves it resized and as
 * AVIF/WebP. A static import gives it its intrinsic size and a blur placeholder.
 */
export function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <h1 className="hero-headline">Open Infra for Persistent Agents</h1>

        <p className="hero-subhead">
          Open-source runtime, model routing, and tools so agents can have accounts, memory,
          and real collaboration surfaces.
        </p>

        <a className="hero-cta" href="https://accounts.teamofsilicons.com">
          Create an account
        </a>
      </div>

      <div className="hero-media">
        <Image
          src={wall}
          alt="Five glowing pixel-art agents standing in a row on an LED wall"
          placeholder="blur"
          priority
          sizes="100vw"
          className="hero-image"
        />
      </div>
    </section>
  );
}
