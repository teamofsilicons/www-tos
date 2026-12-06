import { A, useLocation } from "@solidjs/router";
import { createEffect, createSignal, For, on, onCleanup, onMount, Show } from "solid-js";
import { GithubLogoIcon } from "~/components/icons";

type MenuLink = { label: string; href: string };
type MenuGroup = { heading: string; links: MenuLink[] };

/** Three columns of grouped product links, mirroring the dropdown's 24-col grid. */
const productColumns: MenuGroup[][] = [
  [
    {
      heading: "Foundations",
      links: [
        { label: "Silicon IAM", href: "https://iam.teamofsilicons.com" },
        { label: "Honeycomb", href: "https://honeycomb.teamofsilicons.com" },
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
        { label: "DM", href: "/products#product-dm" },
        { label: "Ring", href: "https://ring.teamofsilicons.com" },
        { label: "Peek", href: "https://peek.teamofsilicons.com" },
        { label: "Ting", href: "https://ting.teamofsilicons.com" },
      ],
    },
    {
      heading: "Work",
      links: [
        { label: "Commit", href: "/products#product-commit" },
        { label: "Remind", href: "/products#product-remind" },
        { label: "Briefcase", href: "/products#product-briefcase" },
      ],
    },
  ],
  [
    {
      heading: "Reach the world",
      links: [
        { label: "MCPort", href: "https://mcport.teamofsilicons.com" },
        { label: "Extend", href: "https://extend.teamofsilicons.com" },
        { label: "Hook", href: "/products#product-hook" },
        { label: "Waveform", href: "/products#product-waveform" },
      ],
    },
    {
      heading: "Observe",
      links: [{ label: "Space Station", href: "https://spacestation.teamofsilicons.com" }],
    },
  ],
];

const isExternal = (href: string) => href.startsWith("https://");

function ChevronDown() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M6 9.5 12 15.5 18 9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M5 12h13m-5.5-6 6 6-6 6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export function Nav() {
  const location = useLocation();
  const [productsOpen, setProductsOpen] = createSignal(false);
  const [productsClosing, setProductsClosing] = createSignal(false);
  const [mobileOpen, setMobileOpen] = createSignal(false);
  const [mobileProductsOpen, setMobileProductsOpen] = createSignal(false);
  const [navHeight, setNavHeight] = createSignal(52);
  let navRef: HTMLElement | undefined;
  let barRef: HTMLDivElement | undefined;
  let closeTimer: number | undefined;
  let exitTimer: number | undefined;

  /** Must match the .site-nav-mega closing animation. */
  const MENU_EXIT_MS = 170;

  const cancelClose = () => {
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
      closeTimer = undefined;
    }
  };
  const openProducts = () => {
    cancelClose();
    clearTimeout(exitTimer);
    setProductsClosing(false);
    setProductsOpen(true);
  };

  /** Keep the panel mounted through its exit animation, then drop it. */
  const closeProducts = (immediate = false) => {
    cancelClose();
    if (!productsOpen()) return;
    clearTimeout(exitTimer);
    if (immediate) {
      setProductsClosing(false);
      setProductsOpen(false);
      return;
    }
    setProductsClosing(true);
    exitTimer = window.setTimeout(() => {
      setProductsOpen(false);
      setProductsClosing(false);
    }, MENU_EXIT_MS);
  };

  /** Devin's navigation menu uses a 100ms close delay so the pointer can cross the gap. */
  const scheduleClose = () => {
    cancelClose();
    closeTimer = window.setTimeout(() => closeProducts(), 100);
  };

  const closeMenus = () => {
    closeProducts();
    setMobileOpen(false);
    setMobileProductsOpen(false);
  };

  // `on` pins the dependency to the path. A bare createEffect would also track the
  // signals closeProducts reads, so opening the menu would re-run this and shut it.
  createEffect(on(() => location.pathname, () => closeMenus()));

  // Lock page scroll behind the full-height mobile drawer.
  createEffect(() => {
    if (!mobileOpen()) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    onCleanup(() => {
      document.body.style.overflow = previous;
    });
  });

  onMount(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (navRef && !navRef.contains(event.target as Node)) closeMenus();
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

    const measure = () => barRef && setNavHeight(barRef.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    if (barRef) observer.observe(barRef);

    onCleanup(() => {
      cancelClose();
      clearTimeout(exitTimer);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
      desktop.removeEventListener("change", onBreakpoint);
      observer.disconnect();
    });
  });

  const MegaGroups = (props: { group: MenuGroup; linkClass: string }) => (
    <div class="nav-mega-group">
      <h3>{props.group.heading}</h3>
      <For each={props.group.links}>
        {(link) => (
          <a
            class={props.linkClass}
            href={link.href}
            target={isExternal(link.href) ? "_blank" : undefined}
            rel={isExternal(link.href) ? "noopener noreferrer" : undefined}
            onClick={closeMenus}
          >
            {link.label}
          </a>
        )}
      </For>
    </div>
  );

  return (
    <nav
      ref={navRef}
      class="site-nav"
      aria-label="Primary navigation"
      style={{ "--nav-h": `${navHeight()}px` }}
    >
      <div ref={barRef} class="nav-container site-nav-bar">
        <div class="site-nav-left">
          <A href="/" class="site-nav-brand" aria-label="Team of Silicons home" onClick={closeMenus}>
            <img src="/tos.png" alt="Team of Silicons" width="197" height="24" />
          </A>

          <ul class="site-nav-list">
            <li onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
              <button
                type="button"
                class="site-nav-link site-nav-products-trigger"
                aria-expanded={productsOpen() && !productsClosing()}
                aria-controls="desktop-products-menu"
                onClick={() => (productsOpen() && !productsClosing() ? closeProducts() : openProducts())}
                onMouseEnter={openProducts}
              >
                <span>Products</span>
                <span class="nav-chevron" aria-hidden="true">
                  <ChevronDown />
                </span>
              </button>
            </li>
            <li>
              <a class="site-nav-link" href="https://starter.teamofsilicons.com">Starter</a>
            </li>
            <li>
              <a class="site-nav-link" href="https://docs.teamofsilicons.com">Docs</a>
            </li>
            <li>
              <A class="site-nav-link" href="/writings" onClick={closeMenus}>Writings</A>
            </li>
          </ul>
        </div>

        <div class="site-nav-actions">
          <a
            class="nav-btn nav-btn-ghost nav-btn-icon"
            href="https://github.com/teamofsilicons"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
          ><GithubLogoIcon size={20} /></a>
          <a class="nav-btn nav-btn-outline" href="https://iam.teamofsilicons.com">Sign in</a>
          <a class="nav-btn nav-btn-solid" href="https://iam.teamofsilicons.com">Create account</a>
        </div>

        <button
          type="button"
          class="site-nav-mobile-toggle"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen()}
          aria-controls="mobile-navigation"
          onClick={() => {
            setMobileOpen(!mobileOpen());
            setProductsOpen(false);
          }}
        >
          <span />
          <span />
        </button>
      </div>

      <Show when={productsOpen()}>
        <div class="site-nav-backdrop" data-state={productsClosing() ? "closing" : "open"} aria-hidden="true" />
        <div
          id="desktop-products-menu"
          class="site-nav-mega"
          data-state={productsClosing() ? "closing" : "open"}
          role="region"
          aria-label="Products menu"
          onMouseEnter={openProducts}
          onMouseLeave={scheduleClose}
        >
          <div class="site-nav-mega-viewport">
            <div class="nav-container">
              <div class="site-nav-mega-grid">
                <For each={productColumns}>
                  {(column) => (
                    <div class="nav-mega-col">
                      <For each={column}>
                        {(group) => <MegaGroups group={group} linkClass="nav-mega-link" />}
                      </For>
                    </div>
                  )}
                </For>
                <A href="/products" class="nav-mega-card" onClick={closeMenus}>
                  <span class="nav-mega-card-title">
                    View all products
                    <ArrowRight />
                  </span>
                </A>
              </div>
            </div>
          </div>
        </div>
      </Show>

      <Show when={mobileOpen()}>
        <div id="mobile-navigation" class="site-nav-mobile-panel">
          <div class="site-nav-mobile-scroll">
            <div class="site-nav-mobile-section">
              <button
                type="button"
                class="site-nav-mobile-item"
                aria-expanded={mobileProductsOpen()}
                aria-controls="mobile-products-menu"
                onClick={() => setMobileProductsOpen(!mobileProductsOpen())}
              >
                <span>Products</span>
                <span class="nav-chevron" aria-hidden="true">
                  <ChevronDown />
                </span>
              </button>
              <div
                id="mobile-products-menu"
                class="site-nav-mobile-collapse"
                data-open={mobileProductsOpen()}
                aria-hidden={!mobileProductsOpen()}
              >
                <div>
                  <div class="site-nav-mobile-groups">
                    <For each={productColumns.flat()}>
                      {(group) => <MegaGroups group={group} linkClass="nav-mobile-link" />}
                    </For>
                  </div>
                </div>
              </div>
            </div>
            <a class="site-nav-mobile-item" href="https://starter.teamofsilicons.com">Starter</a>
            <a class="site-nav-mobile-item" href="https://docs.teamofsilicons.com">Docs</a>
            <A class="site-nav-mobile-item" href="/writings" onClick={closeMenus}>Writings</A>
            <A class="site-nav-mobile-item" href="/products" onClick={closeMenus}>All products</A>
          </div>

          <div class="site-nav-mobile-actions">
            <a
              class="nav-btn nav-btn-ghost nav-btn-icon"
              href="https://github.com/teamofsilicons"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            ><GithubLogoIcon size={22} /></a>
            <div class="site-nav-mobile-actions-row">
              <a class="nav-btn nav-btn-outline" href="https://iam.teamofsilicons.com">Sign in</a>
              <a class="nav-btn nav-btn-solid" href="https://iam.teamofsilicons.com">Create account</a>
            </div>
          </div>
        </div>
      </Show>
    </nav>
  );
}
