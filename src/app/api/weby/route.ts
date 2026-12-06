/**
 * Weby's chat endpoint for the site (see src/lib/weby-desk.ts).
 *
 *   POST /api/weby  {visitor, question, key}  -> {ticket}     send a question to Weby over DM
 *   GET  /api/weby?visitor=…&ticket=…         -> {answers}    Weby's reply, once it has one
 *
 * The browser polls GET until an answer arrives. `key` is the browser's id for the question, so a
 * retried POST sends it once.
 */

import { answers, ask, DeskError, MAX_QUESTION, VISITOR } from "@/lib/weby-desk";

/* A light brake on one visitor or address flooding Weby. It lives in this server instance's
   memory only, so it limits bursts, not a determined client. */
const WINDOW = 60_000;
const PER_WINDOW = 8;
const recent = new Map<string, number[]>();

function limited(...who: string[]): boolean {
  const now = Date.now();
  let over = false;
  for (const id of who) {
    const times = (recent.get(id) ?? []).filter((t) => now - t < WINDOW);
    if (times.length >= PER_WINDOW) over = true;
    times.push(now);
    recent.set(id, times);
  }
  if (recent.size > 5000) recent.clear();
  return over;
}

const fail = (error: unknown) => {
  const status = error instanceof DeskError ? error.status : 502;
  if (!(error instanceof DeskError) || status >= 500) console.error("weby:", error);
  const message = error instanceof DeskError && status < 500 ? error.message : "Weby can't be reached right now.";
  return Response.json({ error: message }, { status });
};

export async function POST(request: Request) {
  let body: { visitor?: unknown; question?: unknown; key?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON." }, { status: 400 });
  }
  const { visitor, question, key } = body;
  if (typeof visitor !== "string" || !VISITOR.test(visitor)) return Response.json({ error: "Bad visitor." }, { status: 400 });
  if (typeof key !== "string" || !VISITOR.test(key)) return Response.json({ error: "Bad key." }, { status: 400 });
  const text = typeof question === "string" ? question.trim() : "";
  if (!text || text.length > MAX_QUESTION)
    return Response.json({ error: `Ask in 1 to ${MAX_QUESTION} characters.` }, { status: 400 });

  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(`v:${visitor}`, `ip:${address}`))
    return Response.json({ error: "That's a lot of questions at once. Try again in a minute." }, { status: 429 });

  try {
    return Response.json({ ticket: await ask(visitor, text, key) });
  } catch (error) {
    return fail(error);
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const visitor = url.searchParams.get("visitor") ?? "";
  const ticket = url.searchParams.get("ticket") ?? "";
  if (!VISITOR.test(visitor) || !ticket) return Response.json({ error: "Bad request." }, { status: 400 });
  try {
    return Response.json({ answers: await answers(visitor, ticket) }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    return fail(error);
  }
}
