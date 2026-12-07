import { getImageProps } from "next/image";
import { GithubLogoIcon } from "@/components/icons";
import { WebyButton } from "@/components/weby";
import wallDesktop from "../../public/silicon-wall-agents-2880x1440-front.png";
import wallTablet from "../../public/silicon-wall-agents-tablet-2048x1536.png";
import wallMobile from "../../public/silicon-wall-agents-mobile-s3e-1080x1350.png";

/**
 * The hero is the copy over the Silicon wall, whose agents fill the space below it.
 * The headline and subhead are the supplied copy, used as written.
 *
 * The wall comes in three crops: 2:1 for desktop, 4:3 for tablet (768px up) and
 * 4:5 for mobile, switched by a <picture> at the same breakpoints styles.css uses
 * to place each one (getImageProps is next/image's art-direction route). Each is
 * a multi-MB PNG, so next/image serves them resized and as AVIF/WebP. There is
 * no blur placeholder, which getImageProps does not render, and no `preload`,
 * which would preload the fallback <img> on every screen; the hero is black
 * underneath, and the image loads eagerly at high priority instead.
 *
 * It is decorative, so it carries an empty alt and the layer is hidden from
 * assistive tech; the hero's meaning is in the heading.
 */
const wallCommon = { alt: "", sizes: "100vw" };
const desktop = getImageProps({ ...wallCommon, src: wallDesktop }).props.srcSet;
const tablet = getImageProps({ ...wallCommon, src: wallTablet }).props.srcSet;
const { srcSet: mobile, ...wallImg } = getImageProps({
  ...wallCommon,
  src: wallMobile,
  loading: "eager",
  fetchPriority: "high",
}).props;

export function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <h1 className="hero-headline">Open Infra for Persistent Agents</h1>

        <p className="hero-subhead">
          Open-source runtime, model routing, and tools so agents can have accounts, memory,
          and real collaboration surfaces.
        </p>

        <div className="hero-actions">
          {/* Weby leads because it is the product showing itself: a persistent
              agent with an account, met before anything is asked of the visitor.
              It opens the Weby section under the hero (weby.tsx). */}
          <WebyButton className="hero-cta">Learn more from Weby</WebyButton>
          {/* The open-source claim in the subhead, made checkable. Account sign-up
              stays in the nav, so the hero does not repeat it. */}
          <a
            className="hero-cta hero-cta-secondary"
            href="https://github.com/teamofsilicons"
            target="_blank"
            rel="noopener noreferrer"
          >
            <GithubLogoIcon size={16} />
            View on GitHub
          </a>
        </div>
      </div>

      <div className="hero-art" aria-hidden="true">
        <picture>
          <source media="(min-width: 1024px)" srcSet={desktop} />
          <source media="(min-width: 768px)" srcSet={tablet} />
          <img {...wallImg} srcSet={mobile} className="hero-art-image" />
        </picture>
      </div>
    </section>
  );
}
