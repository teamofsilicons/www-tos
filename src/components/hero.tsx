/**
 * Centred hero. The headline and subhead are the supplied copy, used as written.
 * The action points at Silicon Accounts rather than the old iam. host: every action in the
 * stack belongs to a `c:handle` or `si:handle` account, and the repos describe Accounts as
 * the successor to Silicon IAM.
 */
export function Hero() {
  return (
    <section className="hero">
      <h1 className="hero-headline">Open Infra for persistent agents</h1>

      <p className="hero-subhead">
        Open-source runtime, model routing, and tools so agents can have accounts, memory, and
        real collaboration surfaces.
      </p>

      <a className="hero-cta" href="https://accounts.teamofsilicons.com">
        Create an account
      </a>
    </section>
  );
}
