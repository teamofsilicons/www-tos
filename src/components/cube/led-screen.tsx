"use client";

/*
 * The silicon cube's screen: a grid of LEDs behind a jet-black front. A character draws one frame of light into a
 * 32 × 32 canvas; this turns it into what the panel shows, on a grid of 16 to 64 LEDs a side, with dots, round, square or
 * flat (gapless) pixels. Each LED is lit at its pixel's colour and brightness; an unlit one is transparent, so the jet
 * front shows through.
 *
 * Effects make it look like a real panel filmed in a room, and each can be turned off to compare:
 * - glow: the diffuser spreads each LED's light (two blurred copies under the sharp dots);
 * - hot: bright LEDs burn toward white at their centres, as a camera sees them;
 * - spill: light washes across the black front around what is lit;
 * - unlit: the dark LEDs are faintly visible through the smoked front;
 * - variance: no two LEDs are quite the same brightness or tint;
 * - fade: LEDs and diffuser take a moment to light and to go dark, so motion leaves a short trail;
 * - refresh: a camera's view of the panel's refresh, a faint band rolling down;
 * - glass: the front's gloss, a soft reflection across the top;
 * - grain: a camera's noise over the whole front;
 * - room: the screen's light falls on the desk under the cube, in the colour it is showing.
 *
 * Runs at 30 fps while the screen is on the page and pauses when it scrolls away.
 */

import { useEffect, useRef } from "react";

import type { Draw, State } from "./characters";
import styles from "./page.module.css";

export const RES = 32;
const FPS = 30;

/** How each LED looks. dots: four round dots per pixel, like the cube's panel. round: one round LED per pixel.
 *  square: square LEDs with a thin gap. flat: no gaps, a continuous screen. */
export type PixelKind = "dots" | "round" | "square" | "flat";
export const PIXELS: { value: PixelKind; label: string }[] = [
  { value: "dots", label: "Dots" }, { value: "round", label: "Round" }, { value: "square", label: "Square" }, { value: "flat", label: "Flat" },
];
/** The panel's grid. The characters are drawn at 32; another grid shows the same drawing on that many LEDs. */
export const RESOLUTIONS = [16, 24, 32, 48, 64] as const;
export type Resolution = (typeof RESOLUTIONS)[number];

export type Effect = "glow" | "hot" | "spill" | "unlit" | "variance" | "fade" | "refresh" | "glass" | "grain" | "room";
export const EFFECTS: { value: Effect; label: string; on: boolean }[] = [
  { value: "glow", label: "Glow", on: true },
  { value: "hot", label: "Hot centres", on: true },
  { value: "spill", label: "Light spill", on: true },
  { value: "unlit", label: "Unlit LEDs", on: true },
  { value: "variance", label: "LED variance", on: true },
  { value: "fade", label: "Fade in and out", on: true },
  { value: "refresh", label: "Refresh band", on: false },
  { value: "glass", label: "Glass", on: true },
  { value: "grain", label: "Camera grain", on: true },
  { value: "room", label: "Light on the desk", on: true },
];
export type Effects = Record<Effect, boolean>;
export const DEFAULT_EFFECTS = Object.fromEntries(EFFECTS.map(e => [e.value, e.on])) as Effects;

type Props = { draw: Draw; state: State; label: string; pixel?: PixelKind; res?: Resolution; effects?: Effects; size?: number };

/** What a screen shows: whose state, since when (seconds, on the frame clock), on which LEDs, with which effects. */
export type ScreenSettings = { state: State; since: number; pixel: PixelKind; res: Resolution; effects: Effects };

/**
 * The panel's renderer, apart from the page: draws one frame of `draw` into `out` at `W` pixels square. LedScreen runs it
 * in a 2D canvas on the page; the 3D cube runs it into the texture on its front. `onRoom` gets the light the screen
 * throws (a colour and a strength from 0 to 1), for the desk under it.
 */
export function ledRenderer(out: HTMLCanvasElement, draw: Draw, onRoom?: (colour: string, strength: number) => void) {
    const canvas = (n = 0) => { const c = document.createElement("canvas"); c.width = c.height = n; return c; };
    // The character draws into `art` at 32 × 32; `panel` is that drawing on the chosen grid.
    const art = canvas(RES), g = art.getContext("2d")!;
    const panel = canvas(), pg = panel.getContext("2d", { willReadFrequently: true })!;
    const ctx = out.getContext("2d")!;
    const dots = canvas(), dctx = dots.getContext("2d")!;
    const mask = canvas();
    const S: Record<string, number> = {};
    let geo: { key: string; area: number; off: number; glow: number } | null = null;

    // Each LED's own brightness and tint, fixed for the panel's life, and what each LED showed last frame (for fade).
    let vary: Float32Array = new Float32Array(0), lit: Float32Array = new Float32Array(0);
    const sized = (n: number) => {
      if (vary.length === n * n * 3) return;
      vary = new Float32Array(n * n * 3);
      for (let i = 0; i < n * n; i++) {
        const b = .88 + Math.random() * .16;
        for (let k = 0; k < 3; k++) vary[i * 3 + k] = b * (.96 + Math.random() * .08);
      }
      lit = new Float32Array(n * n * 3);
    };

    // Camera grain: a tile of noise, drawn at a new offset every frame.
    const noise = canvas(128), nc = noise.getContext("2d")!, nd = nc.createImageData(128, 128);
    for (let i = 0; i < nd.data.length; i += 4) { const v = Math.random() * 255; nd.data[i] = nd.data[i + 1] = nd.data[i + 2] = v; nd.data[i + 3] = 255; }
    nc.putImageData(nd, 0, 0);
    const grain = ctx.createPattern(noise, "repeat")!;

    /** The LED mask: white where light comes through, for `n` × `n` LEDs of the given kind. */
    const build = (W: number, n: number, kind: PixelKind) => {
      out.width = out.height = dots.width = dots.height = mask.width = mask.height = W;
      const m = mask.getContext("2d")!;
      const area = W * .8, off = (W - area) / 2, pitch = area / n;
      m.clearRect(0, 0, W, W); m.fillStyle = "#fff";
      if (kind === "flat") m.fillRect(off, off, area, area);
      else if (kind === "square") {
        const s = pitch * .84;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) m.fillRect(off + x * pitch + (pitch - s) / 2, off + y * pitch + (pitch - s) / 2, s, s);
      } else {
        const per = kind === "dots" ? 2 : 1, cell = pitch / per, r = cell / 2 * .86;
        const dot = canvas(Math.ceil(r * 2 + 2)), ds = dot.width;
        const dc = dot.getContext("2d")!, gr = dc.createRadialGradient(ds / 2, ds / 2, 0, ds / 2, ds / 2, r);
        gr.addColorStop(0, "#fff"); gr.addColorStop(.7, "#fff"); gr.addColorStop(1, "rgba(255,255,255,0)");
        dc.fillStyle = gr; dc.fillRect(0, 0, ds, ds);
        for (let y = 0; y < n * per; y++) for (let x = 0; x < n * per; x++) m.drawImage(dot, off + (x + .5) * cell - ds / 2, off + (y + .5) * cell - ds / 2);
      }
      // The glow is the diffuser's, so it stays the same size whatever the grid.
      geo = { key: `${W}/${n}/${kind}`, area, off, glow: area / RES };
    };

    return (t: number, W: number, settings: ScreenSettings) => {
      const { state: st, since, pixel: kind, res: n, effects: fx } = settings;
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, RES, RES);
      draw(g, t, st, Math.max(0, t - since), S);
      g.globalAlpha = 1;

      // The drawing on n × n LEDs: fewer LEDs average the pixels they cover, more repeat them.
      if (panel.width !== n) panel.width = panel.height = n;
      sized(n);
      pg.globalCompositeOperation = "copy";
      pg.imageSmoothingEnabled = n < RES; pg.imageSmoothingQuality = "high";
      pg.drawImage(art, 0, 0, n, n);
      pg.globalCompositeOperation = "source-over";

      // Each LED: its own variance, its fade toward what it should show, then a lift of low values (like PWM on a real
      // panel). Then unpremultiply, so an unlit LED is transparent and a lit one is its colour at its brightness. The
      // average light is what falls on the desk.
      const id = pg.getImageData(0, 0, n, n), d = id.data;
      let sr = 0, sg = 0, sb = 0;
      for (let i = 0, p = 0; i < d.length; i += 4, p += 3) {
        const c: [number, number, number] = [0, 0, 0];
        for (let k = 0; k < 3; k++) {
          let v = (d[i + k] ?? 0) / 255;
          if (fx.variance) v *= vary[p + k] ?? 1;
          if (fx.fade) { const was = lit[p + k] ?? 0; v = was + (v - was) * (v > was ? .55 : .28); }
          lit[p + k] = v;
          c[k] = 255 * Math.pow(Math.min(1, v), .85);
        }
        sr += c[0]; sg += c[1]; sb += c[2];
        const m = Math.max(...c), s = m > 0 ? 255 / m : 0;
        d[i] = c[0] * s; d[i + 1] = c[1] * s; d[i + 2] = c[2] * s; d[i + 3] = m;
      }
      pg.putImageData(id, 0, 0);

      if (fx.room && onRoom) {
        const k = 1 / (n * n), r = sr * k, gg = sg * k, b = sb * k, m = Math.max(r, gg, b, 1);
        onRoom(`rgb(${Math.round(r / m * 255)} ${Math.round(gg / m * 255)} ${Math.round(b / m * 255)})`, Math.min(1, m / 255 * 9));
      }

      if (W < 1) return;  // not laid out yet
      if (!geo || geo.key !== `${W}/${n}/${kind}`) build(W, n, kind);
      const { area, off, glow } = geo!;
      dctx.globalCompositeOperation = "source-over"; dctx.clearRect(0, 0, W, W);
      dctx.imageSmoothingEnabled = false; dctx.drawImage(panel, off, off, area, area);
      dctx.globalCompositeOperation = "destination-in"; dctx.drawImage(mask, 0, 0);

      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.filter = "none";
      ctx.clearRect(0, 0, W, W);
      if (fx.unlit) { ctx.globalAlpha = kind === "flat" ? .012 : .028; ctx.drawImage(mask, 0, 0); }
      ctx.globalCompositeOperation = "lighter";
      if (fx.spill) { ctx.globalAlpha = .45; ctx.filter = `blur(${glow * 7}px)`; ctx.drawImage(dots, 0, 0); }
      if (fx.glow) {
        ctx.globalAlpha = st === "blocked" ? 1 : .8; ctx.filter = `blur(${glow * 2.6}px)`; ctx.drawImage(dots, 0, 0);
        ctx.globalAlpha = .7; ctx.filter = `blur(${glow * .7}px)`; ctx.drawImage(dots, 0, 0);
      }
      ctx.globalAlpha = 1; ctx.filter = "none"; ctx.drawImage(dots, 0, 0);
      if (kind !== "flat") ctx.drawImage(dots, 0, 0);
      // Hot centres: a grey copy pushed hard, so only the brightest LEDs add white.
      if (fx.hot) { ctx.globalAlpha = .22; ctx.filter = `grayscale(1) brightness(.6) contrast(5) blur(${glow * .15}px)`; ctx.drawImage(dots, 0, 0); }
      ctx.filter = "none"; ctx.globalCompositeOperation = "source-over";

      if (fx.refresh) {
        const y = ((t * .45) % 1.5 - .25) * W, band = ctx.createLinearGradient(0, y - W * .12, 0, y + W * .12);
        band.addColorStop(0, "rgba(0,0,0,0)"); band.addColorStop(.5, "rgba(0,0,0,1)"); band.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = .22; ctx.fillStyle = band; ctx.fillRect(0, 0, W, W);
        ctx.globalCompositeOperation = "source-over";
      }
      if (fx.grain) {
        ctx.globalAlpha = .045; ctx.globalCompositeOperation = "overlay";
        ctx.save(); ctx.translate(Math.random() * 128, Math.random() * 128); ctx.fillStyle = grain; ctx.fillRect(-128, -128, W + 128, W + 128); ctx.restore();
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = .025;
        ctx.save(); ctx.translate(Math.random() * 128, Math.random() * 128); ctx.fillStyle = grain; ctx.fillRect(-128, -128, W + 128, W + 128); ctx.restore();
      }
      ctx.globalAlpha = 1;
    };
}

export function LedScreen({ draw, state, label, pixel = "dots", res = 32, effects = DEFAULT_EFFECTS, size = 280 }: Props) {
  const unit = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const current = useRef<ScreenSettings>({ state, since: 0, pixel, res, effects });

  useEffect(() => { current.current = { ...current.current, state, since: performance.now() / 1000 }; }, [state]);
  useEffect(() => { current.current = { ...current.current, pixel, res, effects }; }, [pixel, res, effects]);

  useEffect(() => {
    const host = unit.current, el = box.current, out = screen.current;
    if (!host || !el || !out) return;
    const render = ledRenderer(out, draw, (colour, strength) => {
      host.style.setProperty("--room", colour); host.style.setProperty("--room-strength", String(strength));
    });
    const frame = (t: number) => render(t, Math.round(el.getBoundingClientRect().width * Math.min(2, devicePixelRatio || 1)), current.current);

    let raf = 0, last = 0, visible = true;
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || ms - last < 1000 / FPS - 1) return;
      last = ms;
      frame(ms / 1000);
    };
    const seen = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? true; });
    seen.observe(el);
    frame(performance.now() / 1000);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); seen.disconnect(); };
  }, [draw]);

  return <div ref={unit} className={styles.unit} style={{ width: size }} data-room={effects.room || undefined}>
    <div className={styles.room} aria-hidden="true" />
    <div ref={box} className={styles.face} data-glass={effects.glass || undefined} role="img" aria-label={`${label}, ${state}`}>
      <canvas ref={screen} />
    </div>
  </div>;
}
