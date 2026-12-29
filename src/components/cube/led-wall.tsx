"use client";

/*
 * A character on the page itself, the way the hero wall shows its agents: the LED panel (ledRenderer) drawn
 * straight onto a dark section, with no box or glass around it. Unlit LEDs stay faintly visible, so the grid
 * reads as a wall of dots with the character lit up in it.
 *
 * Runs at 30 fps while on screen and pauses when it scrolls away. Decorative; the label is for the character's
 * state.
 */

import { useEffect, useRef } from "react";

import type { Draw, State } from "./characters";
import { type Effects, ledRenderer, type ScreenSettings } from "./led-screen";

const FPS = 30;

/** On the wall: no camera grain or refresh band, which belong to a filmed panel; keep the glow, hot centres, spill and
 *  the faint unlit LEDs that make it a wall of dots. */
const EFFECTS: Effects = {
  glow: true, hot: true, spill: true, unlit: true, variance: true, fade: true, refresh: false, grain: false,
};

export function LedWall({ draw, state, label, className }: { draw: Draw; state: State; label: string; className?: string }) {
  const out = useRef<HTMLCanvasElement>(null);
  const settings = useRef<ScreenSettings>({ state, since: 0, pixel: "dots", res: 32, effects: EFFECTS });

  useEffect(() => { settings.current = { ...settings.current, state, since: performance.now() / 1000 }; }, [state]);

  useEffect(() => {
    const el = out.current;
    if (!el) return;
    const render = ledRenderer(el, draw);
    const frame = (t: number) => render(t, Math.round(el.getBoundingClientRect().width * Math.min(2, devicePixelRatio || 1)), settings.current);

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

  return <canvas ref={out} className={className} role="img" aria-label={`${label}, ${state}`} />;
}
