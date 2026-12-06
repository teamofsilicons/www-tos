/**
 * The site's side of Weby: the relay Silicon si:weby-desk, signed in on the server.
 *
 * Weby (si:weby) is a Silicon running on Stemcell (weby/weby.silicon). DM lets a Silicon be
 * messaged only by its custodian, the custodian's other Silicons and its allow-list, so visitors
 * can't reach it themselves; this module signs in as si:weby-desk, a sibling Silicon, and sends
 * each question to Weby over DM, its first line a `[visitor v-<id>]` tag that gives every visitor
 * their own session with Weby (weby/desk.py). Weby answers with a DM reply to the question.
 *
 * Server only: it reads WEBY_DESK_STK, the relay's Silicon token key, which must never reach the
 * browser. Sign-in follows Silicon Accounts' Silicon flow: STK -> Accounts session -> short-lived
 * token for DM -> DM access token, cached until shortly before it expires.
 */

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

const ACCOUNTS = process.env.WEBY_ACCOUNTS_URL ?? "https://accounts.teamofsilicons.com";
const DM = process.env.WEBY_DM_URL ?? "https://api.dm.teamofsilicons.com/api/v1";
const DESK = process.env.WEBY_DESK_ID ?? "si:weby-desk";
const WEBY = process.env.WEBY_ID ?? "si:weby";

/** Anonymous visitor ids, made by the browser: long and random, so they can't be guessed. */
export const VISITOR = /^[A-Za-z0-9_-]{16,64}$/;
export const MAX_QUESTION = 500;

export class DeskError extends Error {
  constructor(message: string, readonly status = 502) {
    super(message);
  }
}

function stk(): string {
  const value = process.env.WEBY_DESK_STK;
  if (!value) throw new DeskError("Weby isn't configured on this server (WEBY_DESK_STK).", 503);
  return value;
}

async function json<T>(response: Response, what: string): Promise<T> {
  if (!response.ok) {
    // Log the status and DM's error code, never the body of a sign-in response.
    let code = "";
    try {
      const body = (await response.json()) as { data?: { error?: { code?: string } }; error?: string };
      code = body?.data?.error?.code ?? body?.error ?? "";
    } catch {}
    throw new DeskError(`${what} failed: HTTP ${response.status}${code ? ` ${code}` : ""}`);
  }
  return (await response.json()) as T;
}

// ---- Signing in ---------------------------------------------------------------------------

let session: { token: string; until: number } | null = null;

async function signIn(): Promise<{ token: string; until: number }> {
  const login = await json<{ access_token: string }>(
    await fetch(`${ACCOUNTS}/v1/silicons/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: DESK, stk: stk() }),
    }),
    "Silicon Accounts sign-in",
  );
  const { slt } = await json<{ slt: string }>(
    await fetch(`${ACCOUNTS}/v1/me/short-lived-tokens`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${login.access_token}` },
      body: JSON.stringify({ app_id: "dm" }),
    }),
    "Short-lived token for DM",
  );
  const dm = await json<{ access_token: string; expires_in?: number }>(
    await fetch(`${ACCOUNTS}/v1/oauth/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:silicon:params:oauth:grant-type:slt",
        slt,
        client_id: "dm",
      }),
    }),
    "DM token",
  );
  const life = Math.max(60, dm.expires_in ?? 15 * 60);
  return { token: dm.access_token, until: Date.now() + (life - 60) * 1000 };
}

async function token(fresh = false): Promise<string> {
  if (fresh || !session || Date.now() > session.until) session = await signIn();
  return session.token;
}

/** A DM request as the relay; signs in again once if the token was ended early. */
async function dm(path: string, init: RequestInit = {}): Promise<Response> {
  const go = async (fresh: boolean) =>
    fetch(`${DM}${path}`, {
      ...init,
      headers: {
        ...init.headers,
        authorization: `Bearer ${await token(fresh)}`,
        "x-dm-contract-version": "4",
      },
      cache: "no-store",
    });
  const first = await go(false);
  return first.status === 401 ? go(true) : first;
}

// ---- Tickets ------------------------------------------------------------------------------

/* A question's answer is fetched with a ticket the server signed when it sent the question, so a
   visitor can read only answers to their own questions (message codes are sequential and the
   conversation is shared). The key derives from the relay's STK: no other secret to manage. */

type Ticket = { c: string; m: string; v: string };

function sign(body: string): Buffer {
  return createHmac("sha256", `weby-ticket:${stk()}`).update(body).digest();
}

function makeTicket(t: Ticket): string {
  const body = Buffer.from(JSON.stringify(t)).toString("base64url");
  return `${body}.${sign(body).toString("base64url")}`;
}

function readTicket(ticket: string): Ticket | null {
  const [body, mac] = ticket.split(".");
  if (!body || !mac) return null;
  const want = sign(body);
  const got = Buffer.from(mac, "base64url");
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  try {
    const t = JSON.parse(Buffer.from(body, "base64url").toString()) as Ticket;
    return typeof t.c === "string" && typeof t.m === "string" && typeof t.v === "string" ? t : null;
  } catch {
    return null;
  }
}

// ---- Asking and answering -----------------------------------------------------------------

type Message = {
  "message-id": string;
  conversation_id: string;
  sender: { id: string };
  message: string | null;
  reply: { "message-id": string } | null;
  deleted_at: string | null;
};

/** Sends a visitor's question to Weby; returns the ticket for its answer. */
export async function ask(visitor: string, question: string, key: string): Promise<string> {
  const response = await dm("/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "idempotency-key": `weby-${key}` },
    // DM takes every body as an envelope: {type, data}.
    body: JSON.stringify({
      type: "message.create",
      data: { recipient_id: WEBY, message: `[visitor v-${visitor}]\n${question}` },
    }),
  });
  const { data: sent } = await json<{ data: Message }>(response, "Sending to Weby");
  return makeTicket({ c: sent.conversation_id, m: sent["message-id"], v: visitor });
}

/** Weby's answers to the ticket's question, oldest first; empty while it is still thinking. */
export async function answers(visitor: string, ticket: string): Promise<string[]> {
  const t = readTicket(ticket);
  if (!t || t.v !== visitor) throw new DeskError("That isn't your question.", 403);
  const conversation = encodeURIComponent(t.c);
  const out: string[] = [];
  // History is newest first; an answer comes after its question, so stop at the question.
  let cursor: string | null = null;
  for (let page = 0; page < 4; page++) {
    const query: URLSearchParams = new URLSearchParams({ limit: "100", ...(cursor ? { cursor } : {}) });
    const { data: list }: { data: { items: Message[]; next_cursor: string | null } } = await json(
      await dm(`/conversations/${conversation}/messages?${query}`),
      "Reading Weby's answer",
    );
    for (const m of list.items) {
      if (m["message-id"] === t.m) return out.reverse();
      if (m.reply?.["message-id"] === t.m && m.sender.id === WEBY && !m.deleted_at && m.message) out.push(m.message);
    }
    cursor = list.next_cursor;
    if (!cursor) break;
  }
  return out.reverse();
}

export const newKey = () => randomUUID();
