/**
 * Smoke test for the built site: `npm run build`, then `npm test`.
 *
 * Starts `next start` on a free port, checks what the site serves, and stops it again. Exits with 1
 * if any check fails. It calls no other service: the server gets no Weby key, and without one
 * src/lib/weby-desk.ts gives up before its first request (that is the 503 expected below). As a
 * second guard, Weby's two addresses point at a local port where nothing listens.
 */

import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { get as httpGet } from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const SITE = "https://www.teamofsilicons.com";
const NOWHERE = "http://127.0.0.1:9";
const START_LIMIT = 30_000;
const REQUEST_LIMIT = 10_000;
const TOTAL_LIMIT = 50_000;

// ---- The server ---------------------------------------------------------------------------

const env = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => !name.startsWith("WEBY_")),
);
const server = spawn(
  process.execPath,
  // Port 0 lets the system pick a free one; the server prints which.
  [createRequire(import.meta.url).resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", "0"],
  {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: {
      ...env,
      NODE_ENV: "production",
      NEXT_TELEMETRY_DISABLED: "1",
      // Empty rather than unset, so a developer's .env file can't fill it in.
      WEBY_DESK_STK: "",
      WEBY_ACCOUNTS_URL: NOWHERE,
      WEBY_DM_URL: NOWHERE,
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
const stopped = once(server, "exit").catch(() => {});

let log = "";
for (const stream of [server.stdout, server.stderr]) {
  stream.setEncoding("utf8").on("data", (text) => (log += text));
}

const running = () => server.pid && server.exitCode === null && server.signalCode === null;

// Whatever ends this process, the server goes with it.
process.on("exit", () => running() && server.kill("SIGKILL"));
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => process.exit(1));
setTimeout(() => {
  console.error(`FAIL  not finished after ${TOTAL_LIMIT / 1000} seconds\n\n${log}`);
  process.exit(1);
}, TOTAL_LIMIT).unref();

let origin = "";

const get = (path, init = {}) =>
  fetch(new URL(path, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(REQUEST_LIMIT),
    ...init,
  });

async function started() {
  const end = Date.now() + START_LIMIT;
  while (Date.now() < end) {
    if (!running()) throw new Error("the server stopped before it answered");
    origin ||= log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0] ?? "";
    if (origin && (await get("/robots.txt").catch(() => null))) return;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`the server did not answer within ${START_LIMIT / 1000} seconds`);
}

// ---- Helpers ------------------------------------------------------------------------------

function expect(ok, message) {
  if (!ok) throw new Error(message);
}

/** Asks for a path, insists on the status, and returns the response with its text. */
async function load(path, status = 200, init) {
  const response = await get(path, init);
  const text = await response.text();
  const asked = `${init?.method ?? "GET"} ${path}`;
  expect(response.status === status, `${asked} gave ${response.status}, expected ${status}`);
  return { text, headers: response.headers, type: response.headers.get("content-type") ?? "" };
}

const all = (text, pattern) => [...new Set([...text.matchAll(pattern)].map((match) => match[1]))];
const noindex = (html) => /<meta name="robots" content="[^"]*noindex/.test(html);

/** The local path of one of the site's own public addresses. */
function local(address) {
  const url = new URL(address);
  expect(url.origin === SITE, `${address} is not on ${SITE}`);
  return url.pathname + url.search;
}

const visitor = (name) => `smoke-test-visitor-${name}`;
const question = (changes) => ({
  visitor: visitor("one"),
  key: "smoke-test-question-key",
  question: "What is a Silicon?",
  ...changes,
});

/* The route counts questions per address and per visitor. Each check uses addresses of its own, from
   the ranges reserved for documentation, so no check uses up another's share. */
const send = (body, address) =>
  get("/api/weby", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": address },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

/** Insists on an answer that is `{error}` and nothing more, and returns the message. */
async function refusal(response, status, what) {
  const text = await response.text();
  expect(response.status === status, `${what} gave ${response.status}, expected ${status}`);
  const { error, ...rest } = JSON.parse(text);
  expect(typeof error === "string" && error, `${what} gave no error message`);
  expect(!Object.keys(rest).length, `${what} gave more than an error: ${Object.keys(rest)}`);
  return error;
}

// ---- Checks -------------------------------------------------------------------------------

const checks = {
  "home page has its title and canonical link, and may be indexed": async () => {
    const { text } = await load("/");
    expect(text.includes("<title>Team of Silicons</title>"), "the title is missing or different");
    const [canonical] = all(text, /<link rel="canonical" href="([^"]+)"/g);
    expect(canonical, "there is no canonical link");
    expect(local(canonical) === "/", `the canonical link is ${canonical}`);
    expect(!noindex(text), "the page is marked noindex");
  },

  "unknown page gives 404 and is marked noindex": async () => {
    const { text } = await load("/no-such-page", 404);
    expect(noindex(text), "the page is not marked noindex");
  },

  "misspelled addresses lead to the right ones, and the right ones stay": async () => {
    // fetch() can't be relied on to send another Host.
    const ask = (host, path) =>
      new Promise((resolve, reject) => {
        const options = { headers: { host }, signal: AbortSignal.timeout(REQUEST_LIMIT) };
        httpGet(new URL(path, origin), options, (response) => {
          response.resume();
          resolve(`${response.statusCode} ${response.headers.location ?? ""}`.trim());
        }).on("error", reject);
      });
    const wanted = {
      "dm.teamofsilicon.com /abc?x=1&y=a%20b": "308 https://dm.teamofsilicons.com/abc?x=1&y=a%20b",
      "ring.teamsofsilicon.com /": "308 https://ring.teamofsilicons.com",
      "docs.dm.teamsofsilicons.com /a/b?x=1": "308 https://docs.dm.teamofsilicons.com/a/b?x=1",
      "docs.teamsofsilicons.com /a": "308 https://docs.teamofsilicons.com/a",
      "no-such-product.teamofsilicon.com /": "307 https://www.teamofsilicons.com/",
      "no-such-product.teamofsilicon.com /abc": "307 https://www.teamofsilicons.com/",
      "www.teamofsilicons.com /": "200",
      "dm.teamofsilicons.com /": "200",
    };
    for (const [asked, answer] of Object.entries(wanted)) {
      const given = await ask(...asked.split(" "));
      expect(given === answer, `${asked} gave ${given}, expected ${answer}`);
    }
  },

  "robots.txt and llms.txt are served": async () => {
    const [robots, llms] = await Promise.all([load("/robots.txt"), load("/llms.txt")]);
    expect(robots.text.includes(`Sitemap: ${SITE}/sitemap.xml`), "robots.txt names no sitemap");
    expect(llms.text.startsWith("# Team of Silicons"), "llms.txt has lost its heading");
  },

  "llms.txt names every product of the menu": async () => {
    const { text } = await load("/llms.txt");
    const nav = readFileSync(new URL("../src/components/nav.tsx", import.meta.url), "utf8");
    const products = all(nav, /label: "[^"]+", href: "([^"]+)"/g);
    expect(products.length, "no product found in nav.tsx");
    const missing = products.filter((address) => !text.includes(`](${address})`));
    expect(!missing.length, `it does not link ${missing.join(", ")}`);
  },

  "every answer carries the security headers": async () => {
    const wanted = {
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      "content-security-policy": "frame-ancestors 'none'",
      "x-frame-options": "DENY",
    };
    const asked = [["/"], ["/no-such-page", 404], ["/llms.txt"], ["/api/weby", 400], ["/api/notes", 404]];
    for (const { headers } of await Promise.all(asked.map(([path, status]) => load(path, status)))) {
      for (const [name, value] of Object.entries(wanted)) {
        expect(headers.get(name) === value, `${name} is "${headers.get(name)}"`);
      }
    }
  },

  "sitemaps are served and every address in them works": async () => {
    const maps = await Promise.all([load("/sitemap.xml"), load("/sitemap-pages.xml")]);
    const [index, pages] = maps.map(({ text }) => all(text, /<loc>([^<]+)<\/loc>/g));
    expect(index.includes(`${SITE}/sitemap-pages.xml`), "sitemap.xml does not list sitemap-pages.xml");
    expect(pages.includes(`${SITE}/`), "sitemap-pages.xml does not list the home page");
    await Promise.all([...index, ...pages].map((address) => load(local(address))));
  },

  "every script, style and font of the home page is served": async () => {
    const { text: html } = await load("/");
    const files = all(html, /(\/_next\/[^"'\\\s()?]+\.(?:js|css|woff2))/g);
    const types = { js: "javascript", css: "text/css", woff2: "font/woff2" };
    const check = async (path) => {
      const kind = path.split(".").pop();
      const { text, type } = await load(path);
      expect(text, `${path} is empty`);
      expect(type.includes(types[kind]), `${path} is served as "${type}"`);
      // The setting that holds Weby's key belongs to the server alone.
      expect(!text.includes("WEBY_DESK"), `${path} mentions Weby's server settings`);
      if (kind !== "css") return;
      const fonts = all(text, /url\(["']?([^"')]+\.woff2)["']?\)/g);
      await Promise.all(fonts.map((font) => load(new URL(font, new URL(path, origin)).pathname)));
    };
    for (const kind of Object.keys(types)) {
      expect(files.some((path) => path.endsWith(`.${kind}`)), `the page loads no .${kind} file`);
    }
    await Promise.all(files.map(check));
  },

  "the home page asks for one small font ahead of time": async () => {
    const { text: html } = await load("/");
    const fonts = all(html, /<link rel="preload" href="([^"]+)" as="font"/g);
    expect(fonts.length === 1, `it asks for ${fonts.length} fonts`);
    const size = (await (await get(fonts[0])).arrayBuffer()).byteLength;
    expect(size < 150_000, `${fonts[0]} has ${size} bytes`);
  },

  "every image of the home page is served": async () => {
    const { text: html } = await load("/");
    // The originals behind the resized copies, then the icon and the pictures for shared links.
    const images = all(html, /\/_next\/image\?url=([^&"'\\\s]+)/g).map(decodeURIComponent);
    const icons = all(html, /<link rel="icon" href="([^"]+)"/g);
    const cards = all(html, /<meta (?:property|name)="(?:og|twitter):image" content="([^"]+)"/g);
    expect(images.length && icons.length && cards.length, "the page has lost its images");
    const load200 = async (path) => {
      const { type } = await load(path);
      expect(type.startsWith("image/"), `${path} is served as "${type}"`);
    };
    await Promise.all([...images, ...icons, ...cards.map(local)].map(load200));
  },

  "/api/notes is off in production": async () => {
    const methods = ["GET", "POST", "PATCH", "DELETE"];
    await Promise.all(methods.map((method) => load("/api/notes", 404, { method })));
  },

  "/api/weby refuses bad questions": async () => {
    const bad = {
      "a body that is not JSON": "not JSON",
      "a missing visitor": question({ visitor: undefined }),
      "a short visitor id": question({ visitor: "short" }),
      "a visitor id with other characters": question({ visitor: `${visitor("one")}\n` }),
      "a bad key": question({ key: "short" }),
      "a missing question": question({ question: undefined }),
      "an empty question": question({ question: "  \n " }),
      "a question of 501 characters": question({ question: "a".repeat(501) }),
    };
    await Promise.all(
      Object.entries(bad).map(async ([what, body]) =>
        refusal(await send(body, "192.0.2.1"), 400, what),
      ),
    );
  },

  "/api/weby refuses bad requests for an answer": async () => {
    const ask = (query) => get(`/api/weby?${new URLSearchParams(query)}`);
    const one = visitor("one");
    await Promise.all([
      ask({}).then((r) => refusal(r, 400, "no visitor and no ticket")),
      ask({ visitor: one }).then((r) => refusal(r, 400, "no ticket")),
      ask({ visitor: "short", ticket: "a.b" }).then((r) => refusal(r, 400, "a short visitor id")),
      ask({ visitor: one, ticket: "made-up" }).then((r) => refusal(r, 403, "a made-up ticket")),
    ]);
  },

  // 503 means it stopped for want of a key; a request that went out and failed would give 502.
  "/api/weby without a key gives a plain error and calls nobody": async () => {
    const longest = question({ visitor: visitor("two"), question: "a".repeat(500) });
    const ticket = new URLSearchParams({ visitor: visitor("one"), ticket: "bWFkZQ.dXA" });
    const messages = await Promise.all([
      send(question(), "192.0.2.2").then((r) => refusal(r, 503, "a question")),
      send(longest, "192.0.2.2").then((r) => refusal(r, 503, "a question of 500 characters")),
      get(`/api/weby?${ticket}`).then((r) => refusal(r, 503, "asking for an answer")),
    ]);
    for (const message of messages) {
      expect(message === "Weby can't be reached right now.", `the error says "${message}"`);
    }
  },

  "/api/weby takes 8 questions a minute per address and per visitor": async () => {
    const nine = async (who, make) => {
      const answers = await Promise.all(Array.from({ length: 9 }, (_, n) => make(n)));
      const statuses = answers.map(({ status }) => status).sort();
      const wanted = [...Array(8).fill(503), 429].sort();
      expect(`${statuses}` === `${wanted}`, `9 questions from one ${who} gave ${statuses}`);
    };
    await Promise.all([
      nine("address", (n) => send(question({ visitor: visitor(`address-${n}`) }), "198.51.100.1")),
      nine("visitor", (n) => send(question({ visitor: visitor("busy") }), `203.0.113.${n + 1}`)),
    ]);
  },
};

// ---- Run ----------------------------------------------------------------------------------

let failed = 0;
try {
  await started();
  await Promise.all(
    Object.entries(checks).map(async ([name, check]) => {
      try {
        await check();
        console.log(`ok    ${name}`);
      } catch (error) {
        failed++;
        console.error(`FAIL  ${name}: ${error.message}`);
      }
    }),
  );
} catch (error) {
  failed++;
  console.error(`FAIL  ${error.message}`);
} finally {
  if (running()) {
    server.kill();
    const timer = setTimeout(() => server.kill("SIGKILL"), 3000);
    await stopped;
    clearTimeout(timer);
  }
}

if (failed) console.error(`\n${failed} failed. The server said:\n\n${log}`);
else console.log(`\nAll ${Object.keys(checks).length} checks passed.`);
process.exitCode = failed ? 1 : 0;
