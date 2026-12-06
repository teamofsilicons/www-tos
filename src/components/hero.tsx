import Image from "next/image";
import wall from "../../public/silicon-wall-agents-2880x1440-front.png";

/**
 * The hero runs on the Silicon wall as a background, with the copy over it.
 * The headline and subhead are the supplied copy, used as written. The action
 * points at Silicon Accounts rather than the old iam. host: every action in the
 * stack belongs to a `c:handle` or `si:handle` account, and the repos describe
 * Accounts as the successor to Silicon IAM.
 *
 * The wall is a 3.6 MB PNG, so it goes through next/image, which serves it resized
 * and as AVIF/WebP. A static import gives it its intrinsic size and a blur
 * placeholder. It is decorative here, so it carries an empty alt and the layer is
 * hidden from assistive tech; the hero's meaning is in the heading.
 */
export function Hero() {
  return (
    <section className="hero">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-bg-pin">
          <Image
            src={wall}
            alt=""
            fill
            priority
            placeholder="blur"
            sizes="100vw"
            className="hero-bg-image"
          />
        </div>
      </div>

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
    </section>
  );
}
