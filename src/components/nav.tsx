"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { GithubLogoIcon } from "@/components/icons";

type MenuLink = { label: string; href: string };
type MenuGroup = { heading: string; links: MenuLink[] };

/** Three columns of grouped product links, mirroring the dropdown's 24-col grid. */
const productColumns: MenuGroup[][] = [
  [
    {
      heading: "Foundations",
      links: [
        { label: "Silicon Accounts", href: "https://accounts.teamofsilicons.com" },
        { label: "Silicon Apps", href: "https://apps.teamofsilicons.com" },
      ],
    },
    {
      heading: "Build and run Silicons",
      links: [
        { label: "Stemcell", href: "https://docs.teamofsilicons.com" },
        { label: "Silicon CLI", href: "https://github.com/teamofsilicons/silicon-cli" },
        { label: "Omni", href: "https://omni.teamofsilicons.com" },
        { label: "Starter", href: "https://starter.teamofsilicons.com" },
      ],
    },
  ],
  [
    {
      heading: "Communicate",
      links: [
        { label: "DM", href: "https://dm.teamofsilicons.com" },
        { label: "Ring", href: "https://ring.teamofsilicons.com" },
        { label: "Peek", href: "https://peek.teamofsilicons.com" },
        { label: "Ting", href: "https://ting.teamofsilicons.com" },
      ],
    },
    {
      heading: "Work",
      links: [
        { label: "Commit", href: "https://commit.teamofsilicons.com" },
        { label: "Remind", href: "https://remind.teamofsilicons.com" },
        { label: "Briefcase", href: "https://briefcase.teamofsilicons.com" },
      ],
    },
  ],
  [
    {
      heading: "Reach the world",
      links: [
        { label: "MCPort", href: "https://mcport.teamofsilicons.com" },
        { label: "Extend", href: "https://extend.teamofsilicons.com" },
        { label: "Hook", href: "https://hook.teamofsilicons.com" },
        { label: "Waveform", href: "https://waveform.teamofsilicons.com" },
      ],
    },
    {
      heading: "Observe",
      links: [{ label: "Space Station", href: "https://spacestation.teamofsilicons.com" }],
    },
  ],
];

const isExternal = (href: string) => href.startsWith("https://");

/** Must match the .site-nav-mega closing animation. */
const MENU_EXIT_MS = 170;

function ChevronDown() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M6 9.5 12 15.5 18 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M5 12h13m-5.5-6 6 6-6 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MegaGroups({
  group,
  linkClass,
  onNavigate,
}: {
  group: MenuGroup;
  linkClass: string;
  onNavigate: () => void;
}) {
  return (
    <div className="nav-mega-group">
      <h3>{group.heading}</h3>
      {group.links.map((link) => (
        <a
          key={link.href + link.label}
          className={linkClass}
          href={link.href}
          target={isExternal(link.href) ? "_blank" : undefined}
          rel={isExternal(link.href) ? "noopener noreferrer" : undefined}
          onClick={onNavigate}
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}

export function Nav() {
  const pathname = usePathname();
  const [productsOpen, setProductsOpen] = useState(false);
  const [productsClosing, setProductsClosing] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [navHeight, setNavHeight] = useState(52);
  const navRef = useRef<HTMLElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const exitTimer = useRef<number | undefined>(undefined);
  const productsOpenRef = useRef(false);

  // Mirror the open state into a ref so the listeners below can read it without
  // re-subscribing on every change.
  useEffect(() => {
    productsOpenRef.current = productsOpen;
  }, [productsOpen]);

  const cancelClose = useCallback(() => {
    if (closeTimer.current !== undefined) {
      clearTimeout(closeTimer.current);
      closeTimer.current = undefined;
    }
  }, []);

  const openProducts = useCallback(() => {
    cancelClose();
    clearTimeout(exitTimer.current);
    setProductsClosing(false);
    setProductsOpen(true);
  }, [cancelClose]);

  /** Keep the panel mounted through its exit animation, then drop it. */
  const closeProducts = useCallback(
    (immediate = false) => {
      cancelClose();
      if (!productsOpenRef.current) return;
      clearTimeout(exitTimer.current);
      if (immediate) {
        setProductsClosing(false);
        setProductsOpen(false);
        return;
      }
      setProductsClosing(true);
      exitTimer.current = window.setTimeout(() => {
        setProductsOpen(false);
        setProductsClosing(false);
      }, MENU_EXIT_MS);
    },
    [cancelClose],
  );

  /** A 100ms close delay so the pointer can cross the gap to the panel. */
  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => closeProducts(), 100);
  }, [cancelClose, closeProducts]);

  const closeMenus = useCallback(() => {
    closeProducts();
    setMobileOpen(false);
    setMobileProductsOpen(false);
  }, [closeProducts]);

  // Close everything on a route change, keyed to the path alone so opening a menu
  // cannot re-run this and immediately shut it.
  useEffect(() => {
    setProductsOpen(false);
    setProductsClosing(false);
    setMobileOpen(false);
    setMobileProductsOpen(false);
  }, [pathname]);

  // Lock page scroll behind the full-height mobile drawer.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) closeMenus();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenus();
    };
    const onScroll = () => closeProducts();
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onBreakpoint = () => {
      if (desktop.matches) {
        setMobileOpen(false);
        setMobileProductsOpen(false);
      } else {
        closeProducts(true);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    desktop.addEventListener("change", onBreakpoint);

    const bar = barRef.current;
    const measure = () => bar && setNavHeight(bar.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    if (bar) observer.observe(bar);

    return () => {
      cancelClose();
      clearTimeout(exitTimer.current);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
      desktop.removeEventListener("change", onBreakpoint);
      observer.disconnect();
    };
  }, [cancelClose, closeMenus, closeProducts]);

  return (
    <nav
      ref={navRef}
      className="site-nav"
      aria-label="Primary navigation"
      style={{ "--nav-h": `${navHeight}px` } as CSSProperties}
    >
      <div ref={barRef} className="nav-container site-nav-bar">
        <div className="site-nav-left">
          <Link href="/" className="site-nav-brand" aria-label="Team of Silicons home" onClick={closeMenus}>
            <Image src="/tos.png" alt="Team of Silicons" width={197} height={24} priority />
          </Link>

          <ul className="site-nav-list">
            <li onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
              <button
                type="button"
                className="site-nav-link site-nav-products-trigger"
                aria-expanded={productsOpen && !productsClosing}
                aria-controls="desktop-products-menu"
                onClick={() => (productsOpen && !productsClosing ? closeProducts() : openProducts())}
                onMouseEnter={openProducts}
              >
                <span>Products</span>
                <span className="nav-chevron" aria-hidden="true">
                  <ChevronDown />
                </span>
              </button>
            </li>
            <li>
              <a className="site-nav-link" href="https://starter.teamofsilicons.com">Starter</a>
            </li>
            <li>
              <a className="site-nav-link" href="https://docs.teamofsilicons.com">Docs</a>
            </li>
          </ul>
        </div>

        <div className="site-nav-actions">
          <a
            className="nav-btn nav-btn-ghost nav-btn-icon"
            href="https://github.com/teamofsilicons"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
          ><GithubLogoIcon size={20} /></a>
          <a className="nav-btn nav-btn-outline" href="https://accounts.teamofsilicons.com">Sign in</a>
          <a className="nav-btn nav-btn-solid" href="https://accounts.teamofsilicons.com">Create account</a>
        </div>

        <button
          type="button"
          className="site-nav-mobile-toggle"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => {
            setMobileOpen((open) => !open);
            setProductsOpen(false);
          }}
        >
          <span />
          <span />
        </button>
      </div>

      {productsOpen && (
        <>
          <div className="site-nav-backdrop" data-state={productsClosing ? "closing" : "open"} aria-hidden="true" />
          <div
            id="desktop-products-menu"
            className="site-nav-mega"
            data-state={productsClosing ? "closing" : "open"}
            role="region"
            aria-label="Products menu"
            onMouseEnter={openProducts}
            onMouseLeave={scheduleClose}
          >
            <div className="site-nav-mega-viewport">
              <div className="nav-container">
                <div className="site-nav-mega-grid">
                  {productColumns.map((column, index) => (
                    <div className="nav-mega-col" key={index}>
                      {column.map((group) => (
                        <MegaGroups
                          key={group.heading}
                          group={group}
                          linkClass="nav-mega-link"
                          onNavigate={closeMenus}
                        />
                      ))}
                    </div>
                  ))}
                  <a href="https://github.com/teamofsilicons" className="nav-mega-card" onClick={closeMenus}>
                    <span className="nav-mega-card-title">
                      Everything on GitHub
                      <ArrowRight />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {mobileOpen && (
        <div id="mobile-navigation" className="site-nav-mobile-panel">
          <div className="site-nav-mobile-scroll">
            <div className="site-nav-mobile-section">
              <button
                type="button"
                className="site-nav-mobile-item"
                aria-expanded={mobileProductsOpen}
                aria-controls="mobile-products-menu"
                onClick={() => setMobileProductsOpen((open) => !open)}
              >
                <span>Products</span>
                <span className="nav-chevron" aria-hidden="true">
                  <ChevronDown />
                </span>
              </button>
              <div
                id="mobile-products-menu"
                className="site-nav-mobile-collapse"
                data-open={mobileProductsOpen ? "true" : "false"}
                aria-hidden={!mobileProductsOpen}
              >
                <div>
                  <div className="site-nav-mobile-groups">
                    {productColumns.flat().map((group) => (
                      <MegaGroups
                        key={group.heading}
                        group={group}
                        linkClass="nav-mobile-link"
                        onNavigate={closeMenus}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <a className="site-nav-mobile-item" href="https://starter.teamofsilicons.com">Starter</a>
            <a className="site-nav-mobile-item" href="https://docs.teamofsilicons.com">Docs</a>
            <a className="site-nav-mobile-item" href="https://github.com/teamofsilicons">Everything on GitHub</a>
          </div>

          <div className="site-nav-mobile-actions">
            <a
              className="nav-btn nav-btn-ghost nav-btn-icon"
              href="https://github.com/teamofsilicons"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            ><GithubLogoIcon size={22} /></a>
            <div className="site-nav-mobile-actions-row">
              <a className="nav-btn nav-btn-outline" href="https://accounts.teamofsilicons.com">Sign in</a>
              <a className="nav-btn nav-btn-solid" href="https://accounts.teamofsilicons.com">Create account</a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
