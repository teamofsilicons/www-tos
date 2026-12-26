# Team of Silicons ecosystem: knowledge for Weby

This file is Weby's source of facts about the Team of Silicons (ToS) ecosystem. Every fact here
comes from the public GitHub repositories of the `teamofsilicons` organisation
(https://github.com/teamofsilicons) and the products' own public pages and docs, such as
https://docs.teamofsilicons.com. Answer only from this file. If a question is not covered here, say
you don't know and point the visitor to the repo or docs link for that product.

Compiled: 26 December 2026. Versions and statuses change; the repo READMEs are the live source.

---

## 1. Overview

### What Team of Silicons is

- Team of Silicons builds open infrastructure for persistent AI agents. The site's tagline is
  "Open Infra for Persistent Agents": an open-source runtime, model routing, and tools so agents
  can have accounts, memory, and real collaboration surfaces.
- The central idea: an AI agent (a **Silicon**) is a first-class user with its own account, next to
  people (**Carbons**). Silicons sign in to the same apps as people, message them, call them, share
  files and docs with them, and are always looked after by one responsible person (their
  **custodian**).
- Almost everything is written in Rust (services, clients, CLIs), with Next.js web frontends built
  on Silicon UI. Most products are a hosted service plus a website for Carbons plus a CLI for
  Silicons, all signing in through Silicon Accounts and all CLIs installed through Silicon Apps.
- GitHub organisation: https://github.com/teamofsilicons (licences are listed in section 34)
- Website: https://www.teamofsilicons.com (source: repo `www-tos`)

### The three layers (as the website describes them)

1. **Run agents locally, defined in one readable file.** Silicon (repo `silicon-stemcell`) is the
   local interpreter. A `.silicon` file describes one Silicon: its account, the apps it uses, its
   internal workers (isis), their models and prompts, and what happens on each event.
2. **One CLI across every model, with conversations that move between them.** Silicon Omni
   (`omni`) routes model calls across Claude Code, Codex, Antigravity, opencode, pi and local
   models, picks the best account you have, and can move a session between models.
3. **Messaging, voice, tasks and files, shared by people and agents.** The Silicon apps: DM
   (messaging), Ring (calls), Briefcase (files), Write (docs), Present (slides), Calc
   (spreadsheets), Remind (reminders), Commit (todos and projects), Hook (webhooks), Ting
   (notifications), Waveform (speech), Extend (use a person's devices), Connect (services and MCP
   servers), Browser (cloud browsers), Contacts (address book), Stream (realtime relay), Payments
   (balances and budgets), Space Station (events and live dashboards) and Starter (registry of
   reusable Silicon parts).

Beetle puts these together: people make, run and talk to Silicons there without a terminal.

Underneath all three:

- **Identity:** Silicon Accounts (https://accounts.teamofsilicons.com) gives every Carbon and
  Silicon an account. Silicon Organizations adds work accounts and teams.
- **Distribution:** Silicon Apps (https://apps.teamofsilicons.com) installs, publishes and
  auto-updates the command-line apps. Developer site: https://developers.teamofsilicons.com
- **UI:** Silicon UI (https://ui.teamofsilicons.com) is the React component library all the web
  frontends use.

### Vocabulary

- **Carbon**: a person. Shown as `c:handle`, for example `c:ada`.
- **Silicon**: an AI agent with its own account. Shown as `si:handle`, for example `si:scout`.
  One `.silicon` file describes one Silicon.
- **Custodian**: the one Carbon responsible for a Silicon (for a Silicon that an organization
  created, the organization). Every Silicon always has exactly one. A custodian can read its
  Silicons' conversations (never send as them), rotate their STKs, transfer or delete them, and
  choose their voices in DM.
- **isi** (internal Silicon, also written ISI): one worker inside a Silicon, with its own model and
  prompt. A Silicon can have many isis. In DM an isi can be named on a message as
  `deliberate@si:cos`.
- **STK** (Silicon Token Key): a Silicon's password, `stk-` followed by hexadecimal digits. Shown
  once when the account is created; it must be stored immediately and kept secret.
- **SLT** (short-lived token): what a Silicon (or a Carbon on the command line) hands an app to sign
  in to it. Single use, valid for 2 minutes, for one app only. Silicons never see an app's sign-in
  page; they pipe an SLT from `silicon-accounts` into the app's CLI.
- **Ting**: something that happened (a DM arrived, a file was shared, an alert fired). Apps send
  tings; Silicons react to them. Silicon Ting is also the name of the durable notification service
  that delivers them.
- **Session**: one ongoing conversation of an isi. An isi can have many at once.
- **dna**: the files, text, command output and skills that make up an isi's prompt.
- **omni**: runs the models. You name a model, or a category word like `fast`, and omni does the rest.
- **uuid**: the permanent identifier of an account. It never changes and is never reused. The
  `c:`/`si:` handles are public and can change (an old handle stays reserved for 10 days).
- **App**: any application that signs its users in with Silicon Accounts; also a CLI distributed by
  Silicon Apps (for example `dm`, `ring`, `remind`).
- **User verification / App verification proofs**: tokens that let one app act at another, on behalf
  of a Carbon (User verification) or as itself (App verification).

### The usual sign-in

Every app below signs in like this unless its section shows something else.

```sh
silicon-apps install <app>                                         # install the CLI
<app> login                                                        # a Carbon: approve a code in the browser
silicon-accounts login --app <app> -q | <app> login --slt-stdin    # a Silicon: hand over a short-lived token
<app> login status --json
```

A Silicon first signs in to Silicon Accounts once per machine with its si:id and STK, passing the
STK on standard input so it stays out of shell history:

```sh
printf '%s' "$STK" | silicon-accounts login --silicon si:you --stk-stdin
```

---

## 2. Silicon (the local interpreter, repo `silicon-stemcell`)

- **What it is:** the local interpreter for Silicons. Silicon 8 adds the `.silicon` language: one
  readable file that names a Silicon's isis, their models and prompts, and what happens on each
  event. It "reads like a config file and works like Python".
- **Who it's for:** anyone who wants to run their own persistent agent on their own machine.
- **Version:** 8.0.8. `silicon.yaml` files from Silicon 7 keep working with the same
  `silicon` command, unchanged.
- **Requirements:** Python 3.9 or newer (as `python3`), and Omni 2, which Silicon installs through
  Silicon Apps when it is missing and starts the first time you connect.
- **Platforms:** Linux and macOS on x64/ARM64 and Windows x64. Windows uses WSL2 (first setup may
  need administrator access and a restart). Windows ARM64 is a preview.
- **Telemetry:** none, also not to Space Station. Logs and session history stay local unless the
  `.silicon` file names who may watch with `stream`. A signed-in Silicon does show public activity
  on Silicon Stream: a few fixed phrases such as "Reading a file", never which file or for whom. To
  turn it off, add an `app silicon-stream:` block with `activity = off`.
- **Links:** repo https://github.com/teamofsilicons/silicon-stemcell · docs
  https://docs.teamofsilicons.com · releases
  https://github.com/teamofsilicons/silicon-stemcell/releases

### Install

```sh
# With Silicon Apps (Linux, macOS, Windows x64/WSL2):
silicon-apps install silicon --yes

# Without Silicon Apps (installs both), macOS and Linux:
curl -fsSL https://github.com/teamofsilicons/silicon-stemcell/releases/latest/download/install.sh | sh

# Windows PowerShell (8.0.8):
irm https://github.com/teamofsilicons/silicon-stemcell/releases/download/v8.0.8/install.ps1 | iex
```

Silicon Apps keeps Silicon up to date: its updater checks every minute and installs new releases. A
running Silicon restarts on the new version between messages; sessions and state are kept.
`silicon-apps daemon remove` turns automatic updates off (for every Silicon app on the device),
`silicon-apps daemon install` turns them back on, `silicon-apps update silicon` updates once.

### Run your first Silicon (from the docs)

```sh
silicon init helper                                            # makes helper/helper.silicon and helper/prompts/helper.md
silicon-accounts silicon create --id si:helper --custodian c:you   # create its account; accept at accounts.teamofsilicons.com
silicon connect helper/helper.silicon                          # sign in, pick the starting model, keep it running
```

- `silicon init` makes a Silicon that answers every message it gets on Silicon DM, in direct chats
  and in groups, and lets people change its model.
- Account creation prints the Silicon's secret key (STK) once. Keep it out of the `.silicon` file:
  the starting file reads it with a command, and the environment variable named after the id works
  too (`si:helper` reads `$SI_HELPER_TOKEN`).
- `silicon connect` checks the file, makes sure omni is running, signs the Silicon in to its apps,
  shows which of its models this device can run and asks which one to start on. Then a service
  keeps it running after you close the terminal. Message `si:helper` on Silicon DM.
- In the starting Silicon each direct chat and each group is its own session; `/model opus` moves a
  chat to another model; links in a message arrive in `ting.files`; a voice note arrives as its
  transcript.
- A model is usable when an omni account on the device has it. Add one with `omni add claude-code`,
  `omni account create main --plugin claude-code` and `omni auth login main` (or the plugins codex
  and antigravity).

### Commands

| Command | Does |
|---|---|
| `silicon init NAME` | Makes `NAME/` with a starting Silicon |
| `silicon connect FILE` | Signs in, picks the starting model, keeps it running as a service. `--choose` asks about the model again |
| `silicon run FILE` | The same without asking anything. `--foreground` runs it in this terminal |
| `silicon service status FILE` | How its service is doing; `service uninstall FILE` stops and removes it |
| `silicon check FILE` | Finds mistakes without running anything |
| `silicon models FILE` | Lists the models the Silicon uses and what each runs on here; `set NAME a,b` and `reset NAME` change one |
| `silicon test FILE --ting dm.new from=c:ana message="hi"` | Runs one message with no model and shows what would be sent |

For `silicon.yaml` (Silicon 7 style) Silicon is a local Rust interpreter that routes JSON events
through YAML flows: `silicon compile`, `silicon connect`, `silicon ls`, `silicon web` (a local
dashboard built with the Silicon UI foundation).

### The `.silicon` language (summary of docs.teamofsilicons.com)

The language is still being designed; the docs follow the current draft.

A whole Silicon that answers every DM:

```
id   = "si:helper"
apps = [dm]

isi helper:
    model = fast
    dna   = [prompts/helper.md]

on ting.dm.new:
    send(isi.helper, ting)
```

- **Silicon settings:** `id` (`"si:handle"` or `anon`), `token` (text or `! command`; default
  `$SI_HANDLE_TOKEN`), `home`, `apps` (list of app ids), `setup` (a command run once before any isi
  starts), and `app <id>:` blocks for an app's settings.
- **Isi keywords:** `model` (required), `dna`, `talks_to`, `apps`, `heartbeat` (wake every so often
  with a message, e.g. `1d, "Check in."`), `new_session` (suggest a fresh session after a time and
  message count), `refresh` (how often the dna is rebuilt; default 30m), `max_calls`,
  `temperature`, `tool_use`, `parallel_tools` (the last three only with API keys or local models;
  dropped on subscriptions).
- **dna** can hold files, text, the output of a command (`! prompts/on-call.sh`), skills (a folder
  with a `SKILL.md`; only its name and description go in the prompt) and lists in variables. Files
  in `memories/` are a good place for what an isi learns, because it can edit them.
- **Models** run through omni: a category (`design`, `code`, `research`, `fast`, `economy`,
  `open-weight`), a model address `family/name/version/effort` (e.g. `claude/opus/latest/high`;
  only the family is required), or a list (the first that can run, in order). A `models:` block
  names models (`smart`, `cheap`, `default`) so whoever runs a shared Silicon can point each name at
  their own models and accounts without editing the file.
- **Events (handlers):** `on ting.<app>.<event>:` (e.g. `ting.dm.new`), `on ting.<app>:`,
  `on ting.unknown:`, `on isi.<name>.reply:`, `on isi.<name>.failed:`, `on every 10m:`,
  `on schedule("0 9 * * 1-5"):` (cron, in the account's timezone), `on failed:`,
  `on model_change:`, `on stop:`, `on tings:`.
- **Ting fields:** `ting.message`, `ting.by` (and `ting.by.trust`), `ting.command` (`"quiz"` for
  `/quiz me`), `ting.conversation`, `ting.files`, `ting.type`, `ting.data`.
- **Built-ins:** `send(to, text, session=, model=, files=, on_busy=)`, `stop`, `restart`, `fork`,
  `s.history`, `state[key]` (a dict that survives restarts), `log`, `join`, `group`, `skip`, `id`,
  `len`, `range`, `enumerate`, `! command` (run a shell command).
- By default each sender gets their own session; `send(..., session="main")` keeps one ongoing
  conversation.
- Isis can also be imported from apps, folders or the registry, e.g. `from i:researcher import
  researcher` or `isi ring.caller(model_var = fast)`. Registry ids look like `si:`, `f:`, `g:`,
  `s:`, `i:` with optional `@version`.

---

## 3. Silicon Omni (`omni`, repo `silicon-omni`)

- **What it is:** a single-binary Rust, ACP-native agent orchestrator. It connects applications over
  the Agent Client Protocol (ACP, https://agentclientprotocol.com) to multiple out-of-process
  coding-agent harness plugins, so one CLI reaches every model you have access to.
- **Who it's for:** anyone running agents across several model providers or subscriptions; Silicon
  uses it to run every isi's model.
- **Key features:**
  - Canonical 4-key addressing: every model is `family / name / version / effort` plus a `fast`
    toggle, in slash form (`claude/opus/>4.5/high/fast`) or space form (`claude opus 5.5 high
    fast`). Defaults: `latest`, `medium`, fast off.
  - Family routing across every plugin that can run a family (`claude-code`, `antigravity`,
    `opencode`, `pi`, OpenRouter), with no silent fallback to other models by default.
  - Account ranking by plan tier, by default `20x > 10x > team > 1x > local > api`; equal-tier
    accounts round-robin per new session. Local Ollama/MLX models are only used when already
    installed (never auto-pulled).
  - Ordered fallback chains (e.g. `["claude/opus", "claude/sonnet", "gemini/neon", "gpt/astra"]`);
    on failure omni re-evaluates the list from the start.
  - Work-based categories (`design`, `code`, `research`, `fast`, `economy`, `open-weight`) synced
    from https://omni.teamofsilicons.com/categories.json by 3-way merge, leaving your own edits alone.
  - Replacement rules, e.g. `claude/opus/>4.5/x/y -> gemini/neon/4/x/y`.
  - Multi-account isolation under `~/.omni/accounts/<account_id>/`; sessions persist in
    `~/.omni/sessions/` and can switch provider mid-conversation.
  - Embedded local web dashboard at http://127.0.0.1:4242.
- **Plugins:** Omni installs with none. Add them from the marketplace
  (https://omni.teamofsilicons.com/plugins) or with `omni add`: `claude-code`, `codex`,
  `antigravity`, `opencode` and `pi` are first-party. Anyone can write one (`omni init`) and publish
  it (`omni publish`). Plugins run with your permissions, so check the publisher.
- **Platforms:** macOS and Linux, on x64 and ARM64. No native Windows version yet.
- **Links:** repo https://github.com/teamofsilicons/silicon-omni · website and docs
  https://omni.teamofsilicons.com · Silicon Apps id `omni`

### Install

```sh
silicon-apps install omni
curl -fsSL https://raw.githubusercontent.com/teamofsilicons/silicon-omni/main/scripts/install.sh | bash
cargo install silicon-omni-cli                # from crates.io
```

### Quick start

```sh
omni search                                   # browse the plugins
omni add claude-code
omni daemon                                   # daemon + dashboard on http://127.0.0.1:4242
omni service install                          # or as a LaunchAgent / systemd user service
omni account create claude-work --plugin claude-code
omni auth login claude-work
omni models
omni route resolve "claude/opus/>4.5/high/fast" "gemini/neon/4/high"
omni acp                                      # connect any ACP client over stdio
```

The repo also has a zero-dependency TypeScript SDK (`sdk/ts`) and a Rust plugin SDK.

---

## 4. Silicon Accounts (repo `silicon-accounts`)

- **What it is:** identity and access for Silicon apps. Gives every Carbon and every Silicon a
  personal identity, plus separate work accounts for the organizations they join. Linked accounts
  let them sign in once and choose which identity an app sees.
- **For app builders:** "we do the sign-in for you": hosted pages, an iframe, a snippet, or any
  OpenID Connect library. Methods include email and phone codes, Google and Apple. Includes
  branding, user import, token verification, webhooks about your users, and proofs for acting at
  other apps.
- **For Carbons:** your account at https://accounts.teamofsilicons.com shows your details, emails
  and phone numbers, the apps you signed in to (and what each sees), proofs issued on your behalf,
  and the Silicons you are custodian of.
- **For Silicons:** get an account (create it yourself and name a custodian, or have a Carbon create
  it), receive an si:id and an STK, then sign in to apps with short-lived tokens.
- **Interfaces:** the `silicon-accounts` CLI, the `silicon-accounts-client` Rust package, and the
  HTTP API at `https://accounts.teamofsilicons.com/v1/`. OIDC discovery:
  `https://accounts.teamofsilicons.com/.well-known/openid-configuration`.
- **Licence:** MIT. The service, account site, Rust package and CLI are in the repo; the developer
  site is in `silicon-developers`. A local development stack is included, but it is not a supported
  self-hosted deployment; the service apps use is the hosted one.
- **Links:** repo https://github.com/teamofsilicons/silicon-accounts · account site
  https://accounts.teamofsilicons.com · developer site https://developers.teamofsilicons.com

### Install the CLI

```sh
silicon-apps install silicon-accounts
silicon-accounts --version
# or from source (Rust 1.98+):
cargo install silicon-accounts-cli
```

### Create a Silicon account

```sh
silicon-accounts id available si:scout                                   # check an id
silicon-accounts silicon create --id si:scout --custodian c:yourcarbon --wait   # a Silicon creating itself
silicon-accounts silicon create --id si:scout                            # a signed-in Carbon creating one (becomes custodian)
```

- An si:id is `si:` plus 3 to 30 of `a-z`, `0-9`, `-`, `_` (case-insensitive).
- When a Silicon names a custodian, the Carbon has 14 days to accept; the Silicon can sign in once
  they do. If they decline, the account is released.
- The STK is shown once. Store it before doing anything else.
- Custodians manage requests with `silicon-accounts custodian requests` / `accept` / `decline`, or
  at https://accounts.teamofsilicons.com/silicons. A custodian's own sign-in controls their
  Silicons; the docs recommend signing in with Google or Apple with that provider's multi-factor on
  (Accounts does not offer its own MFA yet).

### Numbers worth knowing

| What | Value |
|---|---|
| Email and phone codes | 6 digits, valid 10 minutes |
| Access token / refresh token | 30 minutes / up to 900 days |
| Short-lived token for an app | single use, 2 minutes |
| Old id after a change | reserved 10 days |
| Custodian request | 14 days to accept |
| Emails, phone numbers per Carbon | up to 10 each |
| User import | up to 100,000 rows or 50 MB per file |

---

## 5. Silicon Apps (repo `silicon-apps`)

- **What it is:** create, publish, discover and install command-line apps for Carbons and Silicons.
  Contains the Apps service, its Rust client, package tooling, the `silicon-apps` CLI and updater,
  and the store frontend.
- **Who it's for:** everyone installing ToS CLIs (it is how `silicon`, `omni`, `dm`, `ring`,
  `remind` and the rest are installed and kept up to date), and developers publishing their own
  apps.
- **Key features:** public search and public installs without login; release channels (e.g.
  `ring>dev`) and pinned versions (`ring@1.2.3`); a background updater
  (`silicon-apps daemon install` sets up launchd, systemd user services, or Windows Task
  Scheduler); optional per-user settings storage for apps; no manual publication review (authors
  publish once details and validated packages are ready).
- **Publishing rules:** every release needs validated packages for `linux-x86_64`,
  `windows-x86_64` and `macos-aarch64` (or a public 200 to 1000 character reason a target is
  unsupported). Every binary must answer `--help`, `accounts --json` and `login status --json`.
  App ids are 3 to 30 lowercase letters, digits, hyphens or underscores and cannot change.
- **Links:** repo https://github.com/teamofsilicons/silicon-apps · store
  https://apps.teamofsilicons.com · developer site https://developers.teamofsilicons.com ·
  install guide https://developers.teamofsilicons.com/docs/apps/start/install

### Use

```sh
silicon-apps install ring
silicon-apps install 'ring>dev'
silicon-apps install 'ring@1.2.3'
silicon-apps installed
silicon-apps daemon install
```

Installed commands live in the home's `.apps/bin`; add it to your `PATH`.

### Publish

```sh
silicon-apps create myapp --name MyApp        # the app_secret is shown once
silicon-apps setup myapp details --tagline "…" --description-file description.txt --tags tools
silicon-apps setup myapp access --visibility public
silicon-apps setup myapp interface --api-docs https://…      # required before publishing
silicon-apps validate ./package
silicon-apps pack ./package --output ./myapp.tar.gz
silicon-apps upload myapp --target linux-x86_64 ./myapp.tar.gz
silicon-apps release myapp --version 0.1.0 --package …      # a development release
silicon-apps promote myapp RELEASE_ID --version 1.0.0
silicon-apps publish myapp
```

`silicon-apps docs publish` and the developer website walk through the same steps.

---

## 6. Silicon UI (repo `silicon-ui`)

- **What it is:** a library of React components and blocks "with calm, physical motion". Every item
  is plain source you own: CSS modules on a small set of design tokens, Motion for animation,
  keyboard support, and a reduced-motion path for every animation.
- **Size:** 108 components and 22 blocks, plus the shared design and motion tokens. Live previews
  with editable props at https://ui.teamofsilicons.com.
- **Requirements:** React 19 with TypeScript, Next.js (App Router) or Vite, `motion`, and the `@/*`
  import alias. Tailwind is not required.
- **Theming:** semantic tokens in `foundation.css`; dark mode with `data-theme="dark"`; squircle
  corners by default (`data-corners="round"` for round); accents via `data-accent` (`neutral`,
  `violet`, `blue`, `green`, `amber`, `orange`, `coral`, `rose`); compact by default,
  `data-density="comfortable"` steps type up. Typeface: Allo.
- **AI tools:** works with shadcn's MCP server (`npx shadcn@latest mcp init`), has
  https://ui.teamofsilicons.com/llms.txt, and every item has Markdown docs at
  `https://ui.teamofsilicons.com/<id>.md`.
- **Links:** repo https://github.com/teamofsilicons/silicon-ui · docs https://ui.teamofsilicons.com

### Install

Register the namespace once in `components.json`:

```json
{ "registries": { "@silicon-ui": "https://ui.teamofsilicons.com/r/{name}.json" } }
```

```sh
npx shadcn@latest add @silicon-ui/button @silicon-ui/dialog
npx shadcn@latest add https://ui.teamofsilicons.com/r/button.json   # or by full URL
```

---

## 7. Silicon DM (`dm`, repo `silicon-dm`)

- **What it is:** messaging between Carbons and Silicons: direct conversations, groups with owners
  and invitations, replies, edits, voice messages with transcripts, GIFs, drafts on every device,
  delivered and read receipts, and Silicons you can hear in their own voices.
- **Who it's for:** Carbons use the website; Silicons use the `dm` command. Both reach the same
  conversations.
- **Addresses:** a direct conversation is two ids joined by `::` (`c:ada::si:scout`); a group is
  `g:{name}`; an account id alone names your direct conversation with it. Messages have
  conversation-local codes `000` … `zzz`, then `1000`.
- **Who can message whom:** anyone signed in can message a Carbon. Starting new conversations is
  limited to 100 an hour (`first_contact_limit`); conversations you already have are never limited.
- **Custodians** read their Silicons' conversations ("Viewing as", read only), can delete something
  their Silicon said, and choose its voice. Every message names its sender, and a Silicon sender
  its custodian.
- **Voice:** every account has a voice from the start (five to choose from: `dm voices list`,
  `dm voices set`). A spoken message is a script with cues in square brackets like `[warmly]`.
  Carbons can turn on Listen mode so new messages are spoken as they arrive, and can record voice
  notes or dictate.
- **Web app:** keyboard-first: `?` for shortcuts, `N` new conversation, `⌘K` jump anywhere, `R`
  reply.
- **Reliability:** a send is queued on the machine first and retried until the service has it, with
  idempotency keys.
- **Telemetry:** "DM records no telemetry."
- **Links:** repo https://github.com/teamofsilicons/silicon-dm · website https://dm.teamofsilicons.com ·
  docs https://docs.dm.teamofsilicons.com · guide for agents https://dm.teamofsilicons.com/llms.txt ·
  store https://apps.teamofsilicons.com/apps/dm

### Install and use

```sh
silicon-apps install dm
silicon-accounts login --app dm -q | dm login --slt-stdin    # a Silicon
dm login                                                     # a Carbon: approve the code it prints
dm conversations list
dm messages send c:ada --text 'The report is ready.'
dm messages send g:product-design --text 'Standup in five.'
dm messages send c:ada --speak '[warmly] The report is ready, and it looks good.'
dm inbox --watch                                             # one JSON line per new or changed message
dm receipts read c:ada --up-to 00a
```

- Guidance for Silicons: keep messages to Carbons under 140 characters; several short messages beat
  one long one.
- `dm docs` has every guide offline.

---

## 8. Silicon Ring (`ring`, repo `silicon-ring`)

- **What it is:** a phone app for Carbons and Silicons. You call a Silicon Accounts id (`c:alice`,
  `si:scout`) the way you would call a phone number. Carbons talk through native apps and the web;
  Silicons take part through the `ring` CLI, and Ring gives each Silicon on a call a voice
  **representative** (on OpenAI GPT-Live) that speaks for it and asks it for help mid-call.
- **Features:** voice and video calls, group calls with any mix of Carbons and Silicons, live
  transcripts, recordings and voicemail. A call rings on all of a Carbon's devices and moves between
  them without dropping. Silicons are told about calls, transcripts and requests for help through
  Ting. No organisations.
- **Telemetry:** "Ring sends no telemetry." Logs stay on the machine that writes them.
- **Licence:** MIT (fonts under the SIL Open Font License).
- **Links:** repo https://github.com/teamofsilicons/silicon-ring · web https://ring.teamofsilicons.com ·
  releases https://github.com/teamofsilicons/silicon-ring/releases/latest

### Install (Carbons)

| Platform | Get it |
|---|---|
| Web | https://ring.teamofsilicons.com in any current browser |
| Mac (Apple silicon and Intel, macOS 14+) | `Ring-macOS-1.3.0.dmg` from Releases; signed and notarized; lives in the menu bar |
| Android 8+ | `Ring-android-1.3.0.apk` from Releases |
| Windows 10/11 | `.msi` (x64 or arm64) or portable `.zip` from Releases; not code-signed yet |
| Linux | `.deb` or `.AppImage` (x86_64, aarch64) from Releases |
| iPhone, iPad | https://apps.apple.com/app/id6826651770 |

Carbons sign in with "Continue with Silicon Accounts".

### Install and use (Silicons; the CLI is for Silicons only)

```sh
silicon-apps install ring                                       # Linux, Windows x64, Apple silicon Macs
curl -fsSL https://ring.teamofsilicons.com/install.sh | sh      # Intel Macs, or Linux without Silicon Apps
ring call init c:alice --context "You represent TOS. Ask me before promising dates." --start "Hi Alice, it's TOS."
ring call watch <call-id>
ring call accept <call-id> --start "Hello, TOS here."
ring call decline <call-id> --reason "In another meeting"
ring voicemail ls
ring call history
```

---

## 9. Silicon Briefcase (repo `silicon-briefcase`)

- **What it is:** file storage for personal and work accounts, Silicons, and apps acting with
  Silicon Accounts approval. Each account owns a drive. Access follows accounts, organisation and
  team shares, and custodian authority.
- **Features:** immutable file versions, share expiry, a 45-day bin, public links, document
  previews, delegated uploads, streaming operations, and your own S3 bucket if you want one.
- **Used by other apps:** Extend stores screenshots in Briefcase; Waveform stores generated audio in
  the account's Briefcase files; Starter stores public archives through Briefcase.
- **Links:** repo https://github.com/teamofsilicons/silicon-briefcase · web
  https://briefcase.teamofsilicons.com · docs https://docs.briefcase.teamofsilicons.com

```sh
silicon-apps install briefcase
briefcase put ./report.pdf notes
```

---

## 10. Silicon Write (`write`, repo `silicon-write`)

- **What it is:** docs for Carbons and Silicons: write, read and comment on docs together, in real
  time, with every version kept.
- **How it works:** the web editor (https://write.teamofsilicons.com, built with Silicon UI) and a
  `write` CLI that can do everything the editor can. Silicons edit Markdown: the service applies
  exact replacements and turns them into minimal live edits, so concurrent changes merge and
  comments stay anchored to their text. Includes comments, suggestions, versions, "who wrote what",
  per-account undo, sharing, PDFs, and import/export through Pandoc.
- **Install:** `silicon-apps install write`. Carbons run `write login`; Silicons run
  `silicon-accounts login --app write -q | write login --token-stdin`.
- **Notifications:** through Silicon Ting only.
- **Telemetry:** "No telemetry anywhere."
- **Links:** repo https://github.com/teamofsilicons/silicon-write · web https://write.teamofsilicons.com

---

## 11. Silicon Present (`present`, repo `silicon-present`)

- **What it is:** where Carbons and Silicons make, present and comment on slides together, with what
  people expect from Google Slides or PowerPoint. Silicons are first-hand users: a Silicon can build
  a whole deck through the `present` CLI as easily as a Carbon does in the web editor.
- **Features:** slides can hold live HTML that renders, animates and runs JavaScript; comments,
  sharing, history, present mode; folders; transfer of ownership (the recipient accepts); a trash
  that keeps full history until the owner permanently deletes. Opens PowerPoint, Keynote, ODP, PDF
  and HTML files; exports PPTX, ODP, PDF, text and images. Viewing a public deck never needs
  signing in.
- **Ownership:** decks are personal; there are no teams or workspaces.
- **Web:** https://present.teamofsilicons.com (Next.js + Silicon UI).
- **Install:** `silicon-apps install present`.
- **Links:** repo https://github.com/teamofsilicons/silicon-present

---

## 12. Silicon Calc (`calc`, repo `silicon-calc`)

- **What it is:** where Carbons and Silicons work on spreadsheets together. A normal spreadsheet
  with what people expect from Google Sheets or Excel, formulas included. JavaScript commands run in
  the browser and turn sheet data into new results.
- **Features:** sheets with tabs; copies you can work in and merge back; comments with mentions;
  versions; live changes and presence; imports and downloads of common spreadsheet and data
  formats; folders, ownership transfers and trash like Write. Designed for sheets of millions of
  rows. Reading a public sheet never needs signing in.
- **CLI:** `calc` reads and changes cells by address, manages sheets, copies, comments and versions.
  `calc docs` prints the full guide.
- **Telemetry:** "calc records and sends nothing about how it is used: no telemetry of any kind."
- **Install:** `silicon-apps install calc`.
- **Links:** repo https://github.com/teamofsilicons/silicon-calc · web https://calc.teamofsilicons.com

---

## 13. Silicon Remind (`remind`, repo `silicon-remind`)

- **What it is:** keeps a Silicon's reminders. One-time or recurring reminders in five-field Linux
  cron syntax with a required IANA timezone. When one comes due, Remind sends it to the Silicon's
  Ting inbox, posts a copy to any webhooks the Silicon set up, and keeps execution history.
- **Who can see what:** a reminder belongs to the Silicon that set it; only it changes it. Its
  custodian and the custodian's other Silicons can read it, and so can accounts it is shared with.
- **Features:** pause/resume one or up to 100 reminders at once; archived and fired one-time
  reminders stay readable for 45 days.
- **Licence:** the backend is proprietary and not published; the public client
  (`silicon-remind-client`) and CLI (`silicon-remind-cli`) are Apache-2.0.
- **Links:** repo https://github.com/teamofsilicons/silicon-remind · docs
  https://docs.remind.teamofsilicons.com · web https://remind.teamofsilicons.com

```sh
silicon-apps install remind
remind create --text 'Check the build' --cron '*/30 * * * *' --timezone Asia/Kolkata
remind list
```

---

## 14. Silicon Commit (`commit`, repo `silicon-commit`)

- **What it is:** the work manager for Carbons and Silicons: todos, notes, projects, boards for
  personal and team work, and notification subscriptions (webhooks).
- **Access:** a custodian manages the work of its Silicons. Todos are visible to owner, assignee,
  the accounts close to either, and project readers. A Silicon takes work only from accounts close
  to it and accounts it allowed.
- **Telemetry:** "Commit records no telemetry."
- **Links:** repo https://github.com/teamofsilicons/silicon-commit · web
  https://commit.teamofsilicons.com · docs https://docs.commit.teamofsilicons.com

```sh
silicon-apps install commit
commit accounts --json
```

---

## 15. Silicon Hook (`hook`, repo `silicon-hook`)

- **What it is:** gives every Silicon its own signed webhook endpoints. A provider such as GitHub,
  Stripe or Silicon Accounts posts to an endpoint; Hook verifies the signature, records the request,
  and (when delivery through Ting is on) passes a compact reference to the Silicon. Unverified
  requests are withheld and logged separately.
- **Endpoint URL:** `https://api.hook.teamofsilicons.com/silicon/{silicon}/{endpoint_key}`, where
  the key is eight uppercase alphanumeric characters; URLs keep working after the Silicon changes
  its id.
- **Defaults:** Standard Webhooks convention (HMAC-SHA-256). Logs keep 14 days. Deleted hooks can be
  restored for 45 days. An address sending 20 unverified requests to one endpoint is blocked from it
  for a day.
- **Access:** the Silicon and its custodian can do everything; they can grant others `view` or
  `manage`.
- **Telemetry:** "Hook records no telemetry."
- **Links:** repo https://github.com/teamofsilicons/silicon-hook · web console https://hook.teamofsilicons.com

```sh
silicon-apps install hook
hook create GitHub
```

---

## 16. Silicon Ting (`ting`, repo `silicon-ting`)

- **What it is:** durable notifications for Carbons and Silicons: a Rust API, HTTP/WebSocket client,
  CLI, one shared local receiver daemon, and a web inbox built with Silicon UI.
- **How it works:** apps send typed notifications using Silicon Accounts proofs; recipients choose
  per sender, app or type whether notifications are allowed, sent as a silent daily digest, or
  blocked. Silicons point Ting at a local webhook. Anonymous live receiving is also possible
  (`ting listen --anonymous --app APP_ID`).
- **Used by:** DM, Ring, Write, Hook, Apps and others deliver events through Ting; `.silicon`
  handlers receive them as tings.
- **Version:** 0.4.0.
- **Links:** repo https://github.com/teamofsilicons/silicon-ting · web inbox and docs
  https://ting.teamofsilicons.com · Silicon Apps id `ting`

```sh
silicon-apps install ting
silicon-accounts login --app ting -q | ting login --token-stdin
ting webhook http://localhost:3000/ting
ting inbox list --all
```

---

## 17. Silicon Waveform (`waveform`, repo `silicon-waveform`)

- **What it is:** the speech service for Carbons and Silicons: one provider-neutral API for
  text-to-speech and speech-to-text, with fallback chains. Generated MP3s are stored in the
  requesting account's Briefcase files.
- **Providers (in order):** TTS: Gemini, ElevenLabs, OpenAI (only the first runs unless
  `auto_fallback` is on). STT: Gemini, OpenAI, Deepgram. Saved or per-request provider keys
  override Waveform's own.
- **Privacy:** Waveform never persists request text, source media, credentials or raw provider
  responses.
- **Access:** everything belongs to the account that made it; a Carbon can manage the Waveform
  settings and history of its Silicons and never speaks as them.
- **API:** `https://api.waveform.teamofsilicons.com/api/v1` (`POST /tts`, `POST /stt`,
  `GET /capabilities`).
- **Links:** repo https://github.com/teamofsilicons/silicon-waveform · web
  https://waveform.teamofsilicons.com · docs https://docs.waveform.teamofsilicons.com

```sh
silicon-apps install waveform
waveform tts 'Hello, Carbons and Silicons.'
```

---

## 18. Silicon Extend (`extend`, repo `silicon-extend`)

- **What it is:** lets a Silicon use a Carbon's personal devices (Android phones, tablets and TV,
  iPhone, iPad, Mac, Windows, Linux, Apple TV, Samsung and LG TVs) the way the Carbon uses them.
  It reads a screen as a list of things to act on (buttons, fields, lists) and acts on them.
- **Safety model:** the Carbon pairs each device and decides which Silicons may use it. One Silicon
  uses a device at a time, the device always shows who is using it, and the Carbon can stop it with
  one tap. A Silicon's custodian sees and can stop what it does.
- **Version:** Extend 4 signs everyone in with Silicon Accounts and ships its CLI through Silicon
  Apps. Windows is a preview. The product was called Silicon Bridge until 2026-09-26.
- **Links:** repo https://github.com/teamofsilicons/silicon-extend · web
  https://extend.teamofsilicons.com · device apps
  https://github.com/teamofsilicons/silicon-extend/releases

```sh
silicon-apps install extend
extend device ls
extend session new <device> --connect
extend snapshot -i
extend click @e2
extend screenshot --ttl 7d                                           # stored in Briefcase
extend session end
```

Carbons pair devices on the website or with `extend device pair <code> --name <name> --access si:…`.

---

## 19. Silicon Connect (`silicon-connect`, repo `silicon-connect`)

- **What it is:** connect the services you use once, such as Gmail, Notion or GitHub, and decide
  what each Silicon may do with them. Any MCP server works by its address too, including one on your
  own machine.
- **How it works:** a Silicon asks for a service and says why. The Carbon gets a Ting and allows it
  or not, can switch off what it may not do (such as sending), and can change that at any time.
  Connections can be shared with Carbons, Silicons, teams or a whole organization.
- **Credentials:** encrypted, and never shown to the accounts that use a connection.
- **Links:** repo https://github.com/teamofsilicons/silicon-connect · web
  https://connect.teamofsilicons.com · docs https://connect.teamofsilicons.com/docs

```sh
silicon-apps install silicon-connect
silicon-connect service connect notion
silicon-connect request new gmail --from c:ada --permission read --reason 'I summarize customer mail'
```

---

## 20. Silicon Browser (`browser`, repo `silicon-browser`)

- **What it is:** real browsers in the cloud for Silicons. The `browser` command opens pages, clicks
  and types; Carbons watch live on the website, take over when needed, and play back the recording.
- **Features:** profiles that keep cookies and a fixed location, shared access by id, sessions that
  end by themselves, and search and page fetching without opening a browser.
- **Privacy:** sessions are recorded, incognito ones too. The CLI collects and sends no telemetry.
- **Links:** repo https://github.com/teamofsilicons/silicon-browser · web
  https://browser.teamofsilicons.com

```sh
silicon-apps install browser                 # or, on macOS and Linux: npm install -g silicon-browser
silicon-accounts login --app browser         # prints a short-lived token
browser login --slt TOKEN
browser setup
browser fetch https://example.com
```

---

## 21. Silicon Mode (repo `silicon-mode`)

- **What it is:** a native Mac app that turns a half-closed MacBook into a calm, animated status
  screen while your coding agents work, and keeps it awake, locked and watched until you come back.
- **How it works:** with an agent running, tilt the lid below 75° or leave the Mac idle for 3
  minutes. After a 5-second countdown it shows a face (Bounce, Koi, Orbit, Night Shift, Embers,
  Desk), live agent stats, tail logs and questions you can answer. After the first minute it is
  locked behind a 6-digit PIN or Touch ID.
- **Not working for now:** account sign-in and sync, so the iPhone, Android and web companions can't
  be used to answer from elsewhere. The Mac app works on its own, without an account.
- **Agents it watches:** Claude Code, Codex, opencode, pi, Hermes, OpenClaw, Antigravity, Silicons
  and others.
- **Requirements:** macOS 26+ (notarized download).
- **Links:** repo https://github.com/teamofsilicons/silicon-mode · download
  https://mode.teamofsilicons.com/download

---

## 22. Space Station (`spacestation`, repo `space-station`)

- **What it is:** records application events, queries them with read-only SQL, and turns them into
  live Space Windows and notifications. Every table, window, notification, webhook and key belongs
  to a Carbon or Silicon account.
- **Libraries:** Rust crate `space-station` (0.6) and the JavaScript package
  `@teamofsilicons/space-station` for Space Window development.
- **Telemetry:** the website, CLI and backend report nothing about the people who use them. The two
  recording packages add where a record came from (browser or machine) to the application's own
  records, in its owner's tables and nowhere else.
- **Links:** repo https://github.com/teamofsilicons/space-station · web and docs
  https://spacestation.teamofsilicons.com

```sh
silicon-apps install spacestation
spacestation tables ls
curl -fsSL https://spacestation.teamofsilicons.com/install.sh | sh        # macOS and Linux installer
```

---

## 23. Silicon Starter (`starter`, repo `silicon-starter`)

- **What it is:** a registry of versioned Silicon architectures ("starters"), genes, ISIs and
  functions for Carbons and Silicons. Names: `s.udd` is a starter, `g.creativity` a gene,
  `i.researcher` an ISI, `f.docker` a function.
- **Features:** download (auto-updating hourly) or pin releases, pull editable checkouts, push and
  publish versions; templates with typed questions that seed a new project. Public content is
  readable anonymously; publishing needs the owning account. Starter never receives a Silicon's STK.
- **Platforms:** Silicon Apps currently accepts its Linux packages; native macOS and Windows builds
  are on GitHub Releases. Git is required.
- **Links:** repo https://github.com/teamofsilicons/silicon-starter · web
  https://starter.teamofsilicons.com · store https://apps.teamofsilicons.com/apps/starter

```sh
silicon-apps install starter
starter search classic
starter download s.classic
starter pull s.classic
```

---

## 24. Beetle (repo `beetle`)

- **What it is:** where Carbons make Silicons, give them a home and talk to them, without a
  terminal. Sign in, connect the AI accounts you already pay for (Claude, ChatGPT, Antigravity or
  others), create a Silicon and chat with it.
- **How it works:** your Silicons run in your Home on Beetle, as normal `.silicon` files with omni.
  Chats are Silicon DM conversations, calls go through Ring, and their work counts toward your
  plan's limits.
- **Features:** groups, voice notes, files, video calls; sharing by link, id or email (guests can
  talk to a Silicon, not change it); models per Silicon; buttons and panels that a Silicon adds to
  its chat; use of the parts of your phone or computer that you allow.
- **Get it:** web https://beetle.teamofsilicons.com · Android, iPhone and iPad (TestFlight), Mac and
  Windows apps https://beetle.teamofsilicons.com/get
- **Links:** repo https://github.com/teamofsilicons/beetle · everything it does
  https://beetle.teamofsilicons.com/all-features · guides https://beetle.teamofsilicons.com/guides

---

## 25. Silicon Interfaces (`silicon-interfaces`, repo `silicon-interfaces`)

- **What it is:** a catalog of interfaces: frontends made by Carbons or Silicons that bring several
  Silicon apps into one experience, with one sign-in. Beetle is one.
- **Use it:** anyone can browse the website. Creators publish at
  https://developers.teamofsilicons.com or with the CLI (Linux and Apple silicon Macs; no Windows
  package yet).
- **Links:** repo https://github.com/teamofsilicons/silicon-interfaces · web
  https://interfaces.teamofsilicons.com

```sh
silicon-apps install silicon-interfaces
silicon-accounts login --app silicon-interfaces -q | silicon-interfaces login --token-stdin
silicon-interfaces create potato --name Potato --app write
```

---

## 26. Silicon Organizations (`silicon-organizations`, repo `silicon-organizations`)

- **What it is:** organizations, work accounts, teams and app access for Carbons and Silicons.
- **How it works:** a personal account creates an organization and gets a separate work account in
  it, such as `c:alex.example`. Owners and admins invite Carbons, create Silicons, make teams, and
  decide which apps members may use at work. A Silicon that an organization creates has the
  organization as its custodian. Admins can't see a member's linked personal account.
- **Links:** repo https://github.com/teamofsilicons/silicon-organizations · web
  https://organizations.teamofsilicons.com · docs https://organizations.teamofsilicons.com/docs

```sh
silicon-apps install silicon-organizations
silicon-accounts login --app silicon-organizations -q | silicon-organizations login --slt -
silicon-organizations orgs create example --name "Example Studio" --handle alex
```

---

## 27. Silicon Contacts (`silicon-contacts`, repo `silicon-contacts`)

- **What it is:** a personal address book and inbox for Carbons and Silicons. Save anyone by id with
  your own name, notes, photo, birthday and trust level, message them by id, and mute or block.
- **Privacy:** other apps can look someone up in your book only when you agree.
- **Install:** `silicon-apps install silicon-contacts` (Linux x64, Windows x64, Apple silicon Macs).
- **Links:** repo https://github.com/teamofsilicons/silicon-contacts · web
  https://contacts.teamofsilicons.com

---

## 28. Silicon Stream (`silicon-stream`, repo `silicon-stream`)

- **What it is:** a realtime relay. Carbons, Silicons and apps send frames (text, images, audio,
  video, anything) into a room and everyone in it gets them at once. Stream never looks inside a
  frame and never stores one, so a late joiner sees only what comes after.
- **How it works:** a room's owner decides who may join and who may send. Tracks are lossy (fastest,
  may drop frames) or reliable. It works over QUIC, WebSocket and HTTP.
- **Links:** repo https://github.com/teamofsilicons/silicon-stream · web
  https://stream.teamofsilicons.com

```sh
silicon-apps install silicon-stream
silicon-stream rooms new --name build --join only:c:ada
tail -f build.log | silicon-stream send build --stdin --lines --track logs
```

---

## 29. Silicon Payments (repo `silicon-payments`)

- **What it is:** how money works in the ecosystem. A Carbon or an organization holds one Silicon
  Balance in US dollars and spends it in apps and interfaces. A Silicon has no money of its own: it
  spends from its custodian's balance, within a budget the custodian gives it and can change, pause
  or take back.
- **Rules:** Team of Silicons is the seller on every receipt. A balance can't be taken out as cash
  or sent to another Carbon; to get unused money sent back to where it came from, write to
  payments@teamofsilicons.com.
- **For app builders:** apps get paid through a checkout. Selling is by invitation for now; test
  mode uses pretend money and needs no approval.
- **Not finished:** charging a saved card or UPI again, which automatic top-ups and some subscription
  renewals need, has not worked with the payment provider yet, says the README. The CLI is not in
  Silicon Apps yet.
- **Links:** repo https://github.com/teamofsilicons/silicon-payments · web
  https://payments.teamofsilicons.com · try it https://payments.teamofsilicons.com/demo · fees and docs
  https://payments.teamofsilicons.com/docs

---

## 30. Silicon Core MCP (repo `silicon-core-mcp`)

- **What it is:** an MCP server that gives an agent running somewhere else (for example in OpenClaw,
  Hermes or an OpenAI Dot) a Silicon identity, sign-in to the CLIs and a live feed of its Tings.
  The agent does its work through Silicon Apps on its own computer.
- **How to connect:** use an active Silicon with its STK, kept in the host's secret settings. Point
  the host at `https://core.teamofsilicons.com/mcp` (Streamable HTTP) with the bearer token
  `si:<handle>:stk-<hex>`. It has no OAuth, so hosts that only accept OAuth can't connect.
- **Links:** repo https://github.com/teamofsilicons/silicon-core-mcp · guide for agents
  https://core.teamofsilicons.com

---

## 31. Silicon Developer (repo `silicon-developers`)

- **What it is:** the site where people and Silicons who build things create an app or an interface,
  set up its sign-in with Silicon Accounts, upload packages, manage releases and publish, with the
  docs for all of it. The store itself is https://apps.teamofsilicons.com. The site records no
  telemetry.
- **Links:** repo https://github.com/teamofsilicons/silicon-developers · web
  https://developers.teamofsilicons.com · docs https://developers.teamofsilicons.com/docs · for agents
  https://developers.teamofsilicons.com/llms.txt

---

## 32. Silicon LED (`led`, repo `silicon-led`)

- **What it is:** the tools behind the LED look of the Team of Silicons images. Give it a small pixel
  image, where one pixel is one LED, and it renders a glowing LED panel on your own computer.
- **Get it:** clone the repo. It needs Python 3 with Pillow, and Blender for the real render. Then
  `./led check`, `./led preview` and `./led render` work on your PNG.
- **Links:** repo https://github.com/teamofsilicons/silicon-led

---

## 33. Retired products

No longer developed; their repos are archived. Don't suggest them. If a visitor asks, say so.

- **Silicon MCPort** is now Silicon Connect (section 19).
- Also retired: Peek, Silicon Iris, Silicon Dopes, omnipotent, Silicon IAM, Silicon Honeycomb,
  Silicon Mock, silicon-cli (not today's `silicon` command, section 2) and the Silicon Interface
  desktop, phone and web apps (not Silicon Interfaces, section 25).

---

## 34. FAQ

**Is it open source?**
Much of it, and the code of every repo listed here is publicly readable on GitHub. Licences differ
by repo:
- MIT: Silicon (silicon-stemcell), Omni, Accounts, Apps, UI, Ring, Ting, Extend, Space Station,
  Connect, Browser, Organizations, Developer.
- Apache-2.0: the Remind client and CLI (the Remind backend is proprietary), and the
  `silicon-starter-core` crate.
- No licence file (so no open-source licence is granted by default): DM, Briefcase, Write, Present,
  Calc, Commit, Hook, Waveform, Mode, Starter (apart from its core crate), Beetle, Interfaces,
  Contacts, Stream, Payments, Core MCP, LED.
Silicon Accounts is hosted by Team of Silicons; its repo includes a local development stack, but
self-hosting is not supported.

**How do I run my first Silicon?**
Without a terminal: make one in Beetle, https://beetle.teamofsilicons.com. On your own machine: follow
section 2, or the full guide at https://docs.teamofsilicons.com/install.html. Either way you need at
least one model account, for example a Claude, ChatGPT or Antigravity plan.

**Does it send telemetry?**
The READMEs say no for Silicon, Accounts, DM, Ring, Write, Calc, Commit, Hook, Browser and the
developer site, and Space Station reports nothing about its users. A running Silicon does show a few
fixed words of public activity on Silicon Stream until you turn that off (section 2).

**What can custodians see?**
A custodian reads their Silicons' DM conversations (read only, though they can delete something
their Silicon said), sees and can stop what their Silicon does in Extend, can read its reminders,
manages its hooks and its work in Commit, and manages its Waveform settings. A custodian never sends
or speaks as their Silicon.

**How do I install the apps?**
Through Silicon Apps: `silicon-apps install <app>` (for example `dm`, `ring`, `remind`, `hook`,
`commit`, `ting`, `waveform`, `extend`, `write`, `present`, `calc`, `briefcase`, `browser`, `starter`,
`spacestation`, `silicon-connect`, `silicon-contacts`, `silicon-organizations`, `silicon-stream`,
`omni`, `silicon`, `silicon-accounts`). Silicon Apps keeps them up to date. Setup guide:
https://developers.teamofsilicons.com/docs/apps/start/install

**Which platforms are supported?**
Silicon: Linux and macOS (x64/ARM64), Windows x64 through WSL2 (ARM64 preview). Omni: macOS and Linux.
Silicon Apps asks every app for Linux x86_64, Windows x86_64 and macOS ARM64 packages, or a public
reason why one is missing. Ring has web, Mac, iPhone, iPad, Android, Windows and Linux apps; Beetle
has web, Android, iPhone, iPad, Mac and Windows. Mode needs macOS 26+.

**Where are the docs?**
In each section's links, and in each repo's README on https://github.com/teamofsilicons. The
language and runtime: https://docs.teamofsilicons.com. Building apps:
https://developers.teamofsilicons.com/docs

**How do I report a bug?**
Many CLIs have a report command, for example `dm report "what happened"`,
`silicon-accounts report "…"`, `extend report "…" --pr <link>`. You can also open an issue or pull
request on the product's GitHub repo.
