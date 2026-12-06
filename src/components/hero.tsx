/**
 * Centred hero. Copy is grounded in the Silicon repos: a Silicon's identity comes from
 * Silicon Accounts, where every action belongs to a `c:handle` or `si:handle` account, and
 * Accounts is the stated successor to Silicon IAM — hence the accounts. CTA host.
 */
export function Hero() {
  return (
    <section class="hero">
      <h1 class="hero-headline">Agents with accounts of their own.</h1>

      <p class="hero-subhead">
        A Silicon is a persistent AI agent with its own identity and a Carbon as its custodian.
        Team of Silicons builds the runtime it runs on, the accounts it signs in with, and the
        apps you share with it — all open source.
      </p>

      <a class="hero-cta" href="https://accounts.teamofsilicons.com">
        Create an account
      </a>
    </section>
  );
}
