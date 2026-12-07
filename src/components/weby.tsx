"use client";

import dynamic from "next/dynamic";
import { type FormEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CHARACTERS, type State } from "./cube/characters";
import { LedWall } from "./cube/led-wall";

// three.js is heavy, so the 3D cube loads only once Weby is opened.
const Cube3D = dynamic(() => import("./cube/cube-3d").then((m) => m.Cube3D), { ssr: false });

/** Weby's face on the cube's screen: Hoot, the owl. */
/* Two looks: "wall" (the default) puts Hoot straight on a black section in
   the hero wall's LEDs, as the background the chat sits over; "cube"
   (/?weby=cube) drops the 3D cube in on the page's paper instead. */
type Look = "cube" | "wall";
const FACE = CHARACTERS.find((c) => c.name === "Hoot") ?? CHARACTERS[0]!;


/**
 * Weby: the section between the hero and the cards ("hero-b"), where the Silicon
 * cube answers questions. It is not on the page until the hero's "Learn more from
 * Weby" asks for it (or the URL is /#weby): then it mounts, the page scrolls to
 * it, and once it is in view the cube drops in from above, says hello in a
 * bubble, and an input opens under it. No chat window: the bubbles sit on the
 * page itself.
 *
 * The two halves talk through one window event, so the hero can stay a server
 * component and only this file and its button ship as client code.
 *
 * Weby is a real Silicon, si:weby, running on Stemcell (weby/weby.silicon) and
 * reached over Silicon DM through the site's relay (/api/weby, src/lib/weby-desk.ts).
 * `reply()` sends the question and polls for Weby's answer.
 *
 * The cube is the live 3D Silicon cube from silicon-ui-package's lab
 * (components/cube, copied from lab/app/cube and lab/app/characters), with Hoot on
 * its screen. The screen follows the conversation: thinking while Weby types, a
 * message when it speaks, idle in between. The drop itself is CSS on the cube's
 * wrapper; the cube's own floor shadow is held off (`grounded`) until it lands.
 */

const OPEN_EVENT = "weby:open";

type Message = { id: number; from: "weby" | "you"; text: string };

const GREETING =
  "Hi, I'm Weby. Ask me anything about Team of Silicons: the runtime, the models, the apps.";

const UNREACHABLE = "I can't reach my desk right now. Please try again in a little while.";
const SLOW = "I'm taking longer than usual to answer. Please ask again in a moment.";

/** This tab's anonymous visitor id: it keeps the visitor's questions in one
    conversation with Weby, and only this tab can read the answers. */
function visitorId(): string {
  const saved = sessionStorage.getItem("weby:visitor");
  if (saved) return saved;
  const id = crypto.randomUUID();
  sessionStorage.setItem("weby:visitor", id);
  return id;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Asks Weby over DM (through /api/weby) and waits for its answer: usually a
    few seconds, while the agent reads the question and writes back. */
async function reply(question: string): Promise<string[]> {
  const visitor = visitorId();
  const key = crypto.randomUUID();
  let ticket = "";
  for (let attempt = 0; attempt < 3 && !ticket; attempt++) {
    try {
      const res = await fetch("/api/weby", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ visitor, question, key }),
      });
      const body = (await res.json()) as { ticket?: string; error?: string };
      if (body.ticket) ticket = body.ticket;
      else if (res.status < 500) return [body.error ?? UNREACHABLE];
    } catch {}
    if (!ticket) await wait(1000 * (attempt + 1));
  }
  if (!ticket) return [UNREACHABLE];

  const query = new URLSearchParams({ visitor, ticket });
  const until = Date.now() + 120_000;
  for (let delay = 1200; Date.now() < until; delay = Math.min(delay + 300, 3000)) {
    await wait(delay);
    try {
      const res = await fetch(`/api/weby?${query}`, { cache: "no-store" });
      if (!res.ok) continue;
      const { answers } = (await res.json()) as { answers?: string[] };
      if (answers?.length) return answers;
    } catch {}
  }
  return [SLOW];
}

export function WebyButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      className={className}
      aria-controls="weby"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      {children}
    </button>
  );
}

type Stage = "waiting" | "dropping" | "talking";

export function Weby() {
  const [open, setOpen] = useState(false);
  const [look, setLook] = useState<Look>("wall");
  const [stage, setStage] = useState<Stage>("waiting");
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  const [landed, setLanded] = useState(false);
  const [spoke, setSpoke] = useState(0);
  const [draft, setDraft] = useState("");
  const section = useRef<HTMLElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const nextId = useRef(0);

  // Open on the hero's button, or straight away for a /#weby link.
  useEffect(() => {
    const show = () => {
      if (new URLSearchParams(window.location.search).get("weby") === "cube") setLook("cube");
      setOpen(true);
      // Already open: just bring it back into view.
      section.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    if (window.location.hash === "#weby") show();
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  // Once mounted, scroll to it; start the drop when most of it is on screen, so
  // the fall happens where the visitor can see it rather than during the scroll.
  useEffect(() => {
    if (!open || !section.current) return;
    const el = section.current;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStage((s) => (s === "waiting" ? "dropping" : s));
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [open]);

  // The drop takes ~1s; then Weby types and says hello.
  useEffect(() => {
    if (stage !== "dropping") return;
    const t0 = setTimeout(() => setLanded(true), 550);   // the first touchdown in weby-drop
    const t1 = setTimeout(() => setTyping(true), 1000);
    const t2 = setTimeout(() => {
      setTyping(false);
      setMessages([{ id: nextId.current++, from: "weby", text: GREETING }]);
      setSpoke(Date.now());
      setStage("talking");
    }, 2100);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [stage]);

  // The screen shows a message for a few seconds after Weby speaks, then rests.
  const [screen, setScreen] = useState<State>("idle");
  useEffect(() => {
    if (typing) return setScreen("thinking");
    if (!spoke) return setScreen("idle");
    setScreen("message");
    const t = setTimeout(() => setScreen("idle"), 2800);
    return () => clearTimeout(t);
  }, [typing, spoke]);

  useEffect(() => {
    if (stage === "talking") input.current?.focus({ preventScroll: true });
  }, [stage]);

  // The input wraps and grows with the question. Its height is set as a 14px
  // design size (--weby-input-h), measured as a ratio against the one-line
  // field, so it also works on iOS, where the field is laid out larger and
  // scaled down (see .weby-input in styles.css).
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.setProperty("--weby-input-h", "40px");
    const border = el.offsetHeight - el.clientHeight;
    const needed = (40 * (el.scrollHeight + border)) / el.offsetHeight;
    el.style.setProperty("--weby-input-h", `${Math.max(40, Math.round(needed))}px`);
  }, [draft, stage]);

  // The thread is a frame that scrolls: keep it on the newest message.
  useEffect(() => {
    const el = thread.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  async function ask(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || typing) return;
    setDraft("");
    setMessages((m) => [...m, { id: nextId.current++, from: "you", text }]);
    setTyping(true);
    const answers = await reply(text);
    setTyping(false);
    setMessages((m) => [...m, ...answers.map((text) => ({ id: nextId.current++, from: "weby" as const, text }))]);
    setSpoke(Date.now());
  }

  if (!open) return null;

  return (
    <section ref={section} id="weby" className="weby" data-stage={stage} data-look={look} aria-label="Ask Weby">
      <div className="weby-stage">
        {look === "wall" && (
          <div className="weby-hoot">
            <LedWall draw={FACE.draw} state={screen} label="Weby" className="weby-wall" />
          </div>
        )}
        {look === "cube" && (
          <div className="weby-device">
            <Cube3D draw={FACE.draw} state={screen} label="Weby" width={240} grounded={landed} />
          </div>
        )}

        <div className="weby-chat">
        <div
          ref={thread}
          className="weby-thread"
          aria-live="polite"
          aria-busy={typing}
          data-scrolled={scrolled || undefined}
          onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 1)}
        >
          {messages.map((m) => (
            <p key={m.id} className={`weby-bubble weby-bubble-${m.from}`}>
              {m.text}
            </p>
          ))}
        </div>

        <form className="weby-ask" onSubmit={ask} hidden={stage !== "talking"}>
          <textarea
            ref={input}
            className="weby-input"
            rows={1}
            value={draft}
            maxLength={500}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              // Enter sends; Shift+Enter (or Enter while composing) adds a line.
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Ask Weby anything"
            aria-label="Ask Weby anything"
            autoComplete="off"
          />
          <button type="submit" className="weby-send" aria-label="Send" disabled={!draft.trim() || typing}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
        </div>
      </div>
    </section>
  );
}
