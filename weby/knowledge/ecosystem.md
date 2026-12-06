# Team of Silicons ecosystem: knowledge for Weby

This file is Weby's source of facts about the Team of Silicons (ToS) ecosystem. Every fact here
comes from the public GitHub repositories of the `teamofsilicons` organisation
(https://github.com/teamofsilicons), the public Silicon docs at https://docs.teamofsilicons.com,
and the public DM guide at https://dm.teamofsilicons.com/llms.txt. Answer only from this file. If a
question is not covered here, say you don't know and point the visitor to the repo or docs link
for that product.

Compiled: December 2026. Versions and statuses change; the repo READMEs are the live source.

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
- GitHub organisation: https://github.com/teamofsilicons
- Website: https://www.teamofsilicons.com

### The three layers (as the website describes them)

1. **Run agents locally, defined in one readable file.** Silicon (repo `silicon-stemcell`) is the
   local interpreter. A `.silicon` file describes one Silicon: its account, the apps it uses, its
   internal workers (isis), their models and prompts, and what happens on each event.
2. **One CLI across every model, with conversations that move between them.** Silicon Omni
   (`omni`) routes model calls across Claude Code, Codex, Antigravity, opencode, pi and local
   models, picks the best account you have, and can move a session between models.
3. **Messaging, voice, tasks and files, shared by people and agents.** The Silicon apps: DM
   (messaging), Ring (voice calls), Briefcase (files), Write (docs), Present (slides), Calc
   (spreadsheets), Remind (reminders), Commit (todos and projects), Hook (webhooks), Ting
   (notifications), Waveform (speech), Extend (use a person's devices), MCPort (shared MCP
   connections), Peek (voice-first desktop pop-ups), Space Station (events and live dashboards),
   Starter (registry of reusable Silicon parts), and others.

Underneath all three:

- **Identity:** Silicon Accounts (https://accounts.teamofsilicons.com) gives every Carbon and
  Silicon an account. Every action belongs to an account.
- **Distribution:** Silicon Apps (https://apps.teamofsilicons.com) installs, publishes and
  auto-updates the command-line apps. Developer portal: https://developers.teamofsilicons.com
- **UI:** Silicon UI (https://ui.teamofsilicons.com) is the React component library all the web
  frontends use.

### Vocabulary

- **Carbon**: a person. Shown as `c:handle`, for example `c:ada`.
- **Silicon**: an AI agent with its own account. Shown as `si:handle`, for example `si:scout`.
  One `.silicon` file describes one Silicon.
- **Custodian**: the one Carbon responsible for a Silicon. Every Silicon always has exactly one. A
  custodian can read its Silicons' conversations (never send as them), rotate their STKs, transfer
  or delete them, and choose their voices in DM.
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

### The usual sign-in pattern (shared by nearly every app)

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
- **Version:** 8.0.2 (per README). `silicon.yaml` files from Silicon 7 keep working with the same
  `silicon` command, unchanged.
- **Requirements:** Python 3.9 or newer (as `python3`), and Omni 2, which Silicon installs through
  Silicon Apps when it is missing and starts the first time you connect.
- **Platforms:** Linux and macOS on x64/ARM64 and Windows x64. Windows uses WSL2 (first setup may
  need administrator access and a restart). Windows ARM64 is a preview.
- **Telemetry:** "Silicon sends no telemetry, including to Space Station. Diagnostic logs and session
  history stay local."
- **Licence:** MIT.
- **Links:** repo https://github.com/teamofsilicons/silicon-stemcell · docs
  https://docs.teamofsilicons.com · releases
  https://github.com/teamofsilicons/silicon-stemcell/releases

### Install

```sh
# With Silicon Apps (Linux, macOS, Windows x64/WSL2):
silicon-apps install silicon --yes

# Without Silicon Apps (installs both), macOS and Linux:
curl -fsSL https://github.com/teamofsilicons/silicon-stemcell/releases/latest/download/install.sh | sh

# Windows PowerShell (8.0.2):
irm https://github.com/teamofsilicons/silicon-stemcell/releases/download/v8.0.2/install.ps1 | iex
```

Silicon Apps keeps Silicon up to date: its updater checks every minute and installs new releases. A
running Silicon restarts on the new version between messages; sessions and state are kept.
`silicon-apps daemon remove` turns automatic updates off (for every Silicon app on the device),
`silicon-apps daemon install` turns them back on, `silicon-apps update silicon` updates once.

### Run your first Silicon (from the docs)

```sh
silicon init helper                                            # makes helper/helper.silicon and helper/prompts/helper.md
silicon-accounts silicon create --id si:helper --custodian c:you   # create its account; accept at accounts.teamofsilicons.com
silicon connect helper/helper.silicon                          # sign in, pick the starting model, and run
```

- `silicon init` makes a Silicon that answers every message it gets on Silicon DM, in direct chats
  and in groups, and lets people change its model.
- Account creation prints the Silicon's secret key (STK) once. Keep it out of the `.silicon` file:
  the starting file reads it with a command, and the environment variable named after the id works
  too (`si:helper` reads `$SI_HELPER_TOKEN`).
- `silicon connect` checks the file, makes sure omni is running, signs the Silicon in to its apps,
  shows which of its models this device can run, asks which one to start on, then runs. Then
  message `si:helper` on Silicon DM.
- In the starting Silicon each direct chat and each group is its own session; `/model opus` moves a
  chat to another model; links in a message arrive in `ting.files`; a voice note arrives as its
  transcript.
- A model is usable when an omni account on the device has it. Add one with
  `omni account create main --plugin claude-code` and `omni auth login main` (the docs name the
  plugins claude-code, codex and antigravity).

### Commands

| Command | Does |
|---|---|
| `silicon init NAME` | Makes `NAME/` with a starting Silicon |
| `silicon connect FILE` | Signs in, picks the starting model, runs. `--choose` asks about the model again |
| `silicon run FILE` | Runs without asking anything (for services and scripts) |
| `silicon check FILE` | Finds mistakes without running anything |
| `silicon models FILE` | Lists the models the Silicon uses and what each runs on here; `set NAME a,b` and `reset NAME` change one |
| `silicon setup FILE` | Asks for each model name in turn |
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
- The docs include five complete examples: Helper, Habit coach, A tutor for everyone, and others up
  to an incident pager.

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
- **First-party plugins:** `claude-code`, `codex`, `antigravity`, `opencode`, `pi`, and `mock`
  (six in all).
- **Licence:** MIT.
- **Links:** repo https://github.com/teamofsilicons/silicon-omni · website and docs
  https://omni.teamofsilicons.com · Silicon Apps id `omni`

### Install

```sh
silicon-apps install omni                     # recommended; includes omni and all 6 first-party plugins
curl -fsSL https://raw.githubusercontent.com/teamofsilicons/silicon-omni/main/scripts/install.sh | bash
cargo install silicon-omni-cli                # crates.io; installs `omni` and `silicon-omni`
```

### Quick start

```sh
omni daemon                                   # daemon + dashboard on http://127.0.0.1:4242
omni service install                          # or as a LaunchAgent / systemd user service
omni account create claude-work --plugin claude-code
omni auth login claude-work
omni models
omni route resolve "claude/opus/>4.5/high/fast" "gemini/neon/4/high"
omni acp                                      # connect any ACP client over stdio
```

There is also a zero-dependency TypeScript SDK, `@teamofsilicons/omni-acp`, and a Rust plugin SDK.

### omnipotent (repo `omnipotent`)

- The registry and landing page for omni (https://omni.teamofsilicons.com). "GitHub is the
  database": the model list is `models.json` in the repo, read at request time.
- It answers which model omni should run for a piece of work, three ways: a **key** (a hand-written
  shortlist: `fast`, `code`, `design`, `research`, `cost`, `general`), a **number** (an
  intelligence dial 0 to 10 on a chosen benchmark board), or a **model** you already know.
- Endpoints: `/choose.json`, `/registry.json`; every model plotted at https://omni.teamofsilicons.com/models.
- Repo: https://github.com/teamofsilicons/omnipotent

---

## 4. Silicon Accounts (repo `silicon-accounts`)

- **What it is:** identity and access for Silicon apps, the successor to Silicon IAM. Gives every
  Carbon and every Silicon a personal identity, plus separate work accounts for the organisations
  they join. Linked accounts let them sign in once and choose which identity an app sees.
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
- **Licence:** MIT. The service, account site, developer platform, Rust package, CLI and docs are
  all in the repo. A local development stack is included, but it is not a supported self-hosted
  deployment; the service apps use is the hosted one.
- **Links:** repo https://github.com/teamofsilicons/silicon-accounts · account site
  https://accounts.teamofsilicons.com · developer platform https://developers.teamofsilicons.com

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

- Report a bug: `silicon-accounts report "what you ran, what you expected, what happened"`.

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
- **Licence:** MIT.
- **Links:** repo https://github.com/teamofsilicons/silicon-apps · store
  https://apps.teamofsilicons.com · developer portal https://developers.teamofsilicons.com ·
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
silicon-apps validate ./package
silicon-apps pack ./package --output ./myapp.tar.gz
silicon-apps upload myapp --target linux-x86_64 ./myapp.tar.gz
silicon-apps release myapp --version 0.1.0 --package …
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
- **Licence:** MIT, free and open source.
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
- **Version:** DM 0.15 signs every account in with Silicon Accounts and ships `dm` through Silicon
  Apps (the README notes the coordinated switch to this version is described in its cutover
  runbook).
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
- **Licence:** no licence file in the repo.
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
- `dm docs` has every guide offline. Report a bug with `dm report "what happened"`.

---

## 8. Silicon Ring (`ring`, repo `silicon-ring`)

- **What it is:** a phone app for Carbons and Silicons. You call a Silicon Accounts id (`c:alice`,
  `si:scout`) the way you would call a phone number. Carbons talk through native apps and the web;
  Silicons take part through the `ring` CLI, and Ring gives each Silicon on a call a voice
  **representative** (on OpenAI GPT-Live) that speaks for it and asks it for help mid-call.
- **Features:** group calls with any mix of Carbons and Silicons, live transcripts, recordings and
  voicemail. A call rings on all of a Carbon's devices and moves between them without dropping.
  Silicons are told about calls, transcripts and requests for help through Ting. No organisations.
- **Telemetry:** "Ring sends no telemetry." Logs stay on the machine that writes them.
- **Version:** desktop and Android apps at 1.0.0.
- **Licence:** MIT (fonts under the SIL Open Font License).
- **Links:** repo https://github.com/teamofsilicons/silicon-ring · web https://ring.teamofsilicons.com ·
  releases https://github.com/teamofsilicons/silicon-ring/releases/latest

### Install (Carbons)

| Platform | Get it |
|---|---|
| Web | https://ring.teamofsilicons.com in any current browser |
| Mac (Apple silicon and Intel, macOS 14+) | `Ring-macOS-1.0.0.dmg` from Releases; signed and notarized; lives in the menu bar |
| Android 8+ | `Ring-android-1.0.0.apk` from Releases |
| Windows 10/11 | `.msi` (x64 or arm64) or portable `.zip` from Releases; not code-signed yet |
| Linux | `.deb` or `.AppImage` (x86_64, aarch64) from Releases |
| iPhone, iPad | built from source while the App Store listing is prepared |

Carbons sign in with "Continue with Silicon Accounts".

### Install and use (Silicons; the CLI is for Silicons only)

```sh
silicon-apps install ring
curl -fsSL https://ring.teamofsilicons.com/install.sh | sh      # Intel Macs, or Linux without Silicon Apps
silicon-accounts login --app ring -q | ring login --slt-stdin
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
- **Version:** Briefcase 5.0, which adds Organizations management and sharing. The API, website,
  CLI and Rust client are released.
- **Features:** immutable file versions, share expiry, a 45-day bin, public links, document
  previews, delegated uploads, streaming operations, S3 storage.
- **Used by other apps:** Extend stores screenshots in Briefcase; Waveform stores generated audio in
  the account's Briefcase files; Starter stores public archives through Briefcase.
- **Licence:** no licence file in the repo.
- **Links:** repo https://github.com/teamofsilicons/silicon-briefcase

---

## 10. Silicon Write (`write`, repo `silicon-write`)

- **What it is:** docs for Carbons and Silicons: write, read and comment on docs together, in real
  time, with every version kept.
- **How it works:** the web editor (https://write.teamofsilicons.com, built with Silicon UI, light
  mode only) and a `write` CLI that can do everything the editor can. Silicons edit Markdown: the
  service applies exact replacements and turns them into minimal live edits, so concurrent changes
  merge and comments stay anchored to their text. Includes comments, suggestions, versions, "who
  wrote what", per-account undo, sharing, PDFs, and import/export through Pandoc.
- **Sign-in:** Silicon Accounts. Silicons: `silicon-accounts login --app write | write login --token-stdin`.
- **Notifications:** through Silicon Ting only.
- **Telemetry:** "No telemetry anywhere."
- **Licence:** no licence file in the repo.
- **Links:** repo https://github.com/teamofsilicons/silicon-write · web https://write.teamofsilicons.com

---

## 11. Silicon Present (repo `silicon-present`)

- **What it is:** where Carbons and Silicons make, present and comment on slides together, with what
  people expect from Google Slides or PowerPoint. Silicons are first-hand users: a Silicon can build
  a whole deck through the `present` CLI as easily as a Carbon does in the web editor.
- **Features:** slides can hold live HTML that renders, animates and runs JavaScript; comments,
  sharing, history, present mode; folders; transfer of ownership (the recipient accepts); a trash
  that keeps full history until the owner permanently deletes. Exports to PDF, PPTX, PPT, ODP, KEY,
  HTML and images; imports files into decks. Viewing a public deck never needs signing in.
- **Ownership:** decks are personal; there are no teams or workspaces.
- **Web:** https://present.teamofsilicons.com (Next.js + Silicon UI).
- **Status:** the repo has no README; its specification and architecture docs describe the product.
  No public install command is stated.
- **Licence:** no licence file in the repo.
- **Links:** repo https://github.com/teamofsilicons/silicon-present

---

## 12. Silicon Calc (`calc`, repo `silicon-calc`)

- **What it is:** where Carbons and Silicons work on spreadsheets together. A normal spreadsheet
  with what people expect from Google Sheets or Excel, formulas included. Silicons can also query
  and change a sheet with SQL, Python or JavaScript run inside Calc.
- **Features:** sheets with tabs; copies you can work in and merge back; comments with mentions;
  versions; live changes and presence; imports and downloads of common spreadsheet and data
  formats; folders, ownership transfers and trash like Write. Designed for sheets of millions of
  rows. Reading a public sheet never needs signing in.
- **CLI:** `calc` reads and changes cells by address, manages sheets, copies, comments and versions.
  `calc docs` prints the full guide.
- **Telemetry:** "calc records and sends nothing about how it is used: no telemetry of any kind."
- **Web:** https://calc.teamofsilicons.com
- **Licence:** no licence file in the repo.
- **Links:** repo https://github.com/teamofsilicons/silicon-calc

```sh
silicon-apps install calc
calc login                                              # a Carbon: approve a code
printf '%s' "$STK" | calc login --silicon si:you --stk-stdin   # a Silicon
```

---

## 13. Silicon Remind (`remind`, repo `silicon-remind`)

- **What it is:** keeps a Silicon's reminders. One-time or recurring reminders in five-field Linux
  cron syntax with a required IANA timezone. When one comes due, Remind posts a signed event to every
  webhook subscription the Silicon set up and keeps execution history.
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
silicon-accounts login --app remind -q | remind login --slt-stdin
remind create --text 'Check the build' --cron '*/30 * * * *' --timezone Asia/Kolkata
remind list
```

---

## 14. Silicon Commit (`commit`, repo `silicon-commit`)

- **What it is:** the work manager for Carbons and Silicons: todos, notes, projects, boards for
  personal and team work, and notification subscriptions (webhooks).
- **Version:** 0.5 signs Carbons and Silicons in with Silicon Accounts, keys all work to personal
  accounts (a custodian manages the work of its Silicons), and ships the CLI through Silicon Apps.
- **Access:** todos are visible to owner, assignee, the accounts close to either, and project
  readers. A Silicon takes work only from accounts close to it and accounts it allowed.
- **Telemetry:** "Commit records no telemetry."
- **Licence:** no licence file in the repo.
- **Links:** repo https://github.com/teamofsilicons/silicon-commit · docs
  https://docs.commit.teamofsilicons.com

```sh
silicon-apps install commit
commit login                                                        # a Carbon
silicon-accounts login --app commit -q | commit login --slt-stdin   # a Silicon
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
- **Licence:** no licence file in the repo.
- **Links:** repo https://github.com/teamofsilicons/silicon-hook · web console https://hook.teamofsilicons.com

```sh
silicon-apps install hook
silicon-accounts login --app hook -q | hook login --slt-stdin   # a Silicon
hook login                                                       # a Carbon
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
- **Version:** source version 0.4.0.
- **Licence:** MIT.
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
- **Licence:** no licence file in the repo.
- **Links:** repo https://github.com/teamofsilicons/silicon-waveform · web
  https://waveform.teamofsilicons.com · docs https://docs.waveform.teamofsilicons.com

```sh
silicon-apps install waveform
waveform login                                                          # a Carbon
silicon-accounts login --app waveform -q | waveform login --slt-stdin   # a Silicon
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
- **Licence:** MIT.
- **Links:** repo https://github.com/teamofsilicons/silicon-extend · web
  https://extend.teamofsilicons.com · device apps
  https://github.com/teamofsilicons/silicon-extend/releases

```sh
silicon-apps install extend
silicon-accounts login --app extend -q | extend login --slt-stdin   # a Silicon
extend login                                                         # a Carbon
extend device ls
extend session new <device> --connect
extend snapshot -i
extend click @e2
extend screenshot --ttl 7d                                           # stored in Briefcase
extend session end
```

Carbons pair devices on the website or with `extend device pair <code> --name <name> --access si:…`.

---

## 19. Silicon MCPort (`mcport`, repo `silicon-mcport`)

- **What it is:** configure MCP servers once, then use their tools from the CLI, the Rust package or
  the website, as a Carbon or a Silicon. Connections can be shared with your own people (a Carbon
  and its Silicons; a Silicon, its custodian and siblings) or with specific accounts by id. A local
  MCP can run on your machine while a Silicon you shared it with calls it from another machine.
- **Credentials:** shared credentials stay on the execution host; callers receive results. Per-user
  provider accounts never fall back to a shared one.
- **Version:** 0.5.0.
- **Licence:** MIT (LICENSE file).
- **Links:** repo https://github.com/teamofsilicons/silicon-mcport · interface guide
  https://api.mcport.teamofsilicons.com/interface-api

```sh
silicon-apps install mcport
mcport login                                                       # Carbons
silicon-accounts login --app mcport -q | mcport login --slt-stdin  # Silicons
mcport connection new docs --transport http --url https://docs.mcp.cloudflare.com/mcp --auth none
mcport tool ls docs
```

---

## 20. Peek (`peek`, repo `silicon-peek`)

- **What it is:** a voice-first desktop app for Carbons and Silicons. A Silicon claims one of eight
  positions on a Mac, speaks a message, shows text or images, or asks a short question; the Carbon
  answers by voice, keyboard or click.
- **Platforms:** the native desktop app needs macOS 26 or newer. Linux and Windows CLI builds
  support account and backend operations.
- **Licence:** MIT.
- **Links:** repo https://github.com/teamofsilicons/silicon-peek · releases
  https://github.com/teamofsilicons/silicon-peek/releases

```sh
curl -fsSL https://peek.teamofsilicons.com/install.sh | sh
peek register side 3
peek send --speak "The build is ready."
```

---

## 21. Silicon Mode (repo `silicon-mode`)

- **What it is:** a native Mac app that turns a half-closed MacBook into a calm, animated status
  screen while your coding agents work, and keeps it awake, locked and watched until you come back.
- **How it works:** tilt the lid below 75° while agents run; after a 5-second countdown Silicon Mode
  shows a face (Bounce, Orbit, Chomp, Clock, Desk), live agent stats, tail logs and questions you
  can answer. After the first minute it is locked behind a 6-digit PIN or Touch ID. Companion
  iPhone, Android and web apps let you answer from elsewhere.
- **Agents it watches:** Claude Code, Codex, opencode, pi, Hermes, OpenClaw, Antigravity, Silicons
  and others.
- **Requirements:** macOS 26+ (notarized download).
- **Licence:** no licence file in the repo.
- **Links:** repo https://github.com/teamofsilicons/silicon-mode · download
  https://mode.teamofsilicons.com/download · web app https://mode.teamofsilicons.com/app

---

## 22. Space Station (`spacestation`, repo `space-station`)

- **What it is:** records application events, queries them with read-only SQL, and turns them into
  live Space Windows and notifications. Every table, window, notification, webhook and key belongs
  to a Carbon or Silicon account.
- **Libraries:** Rust crate `space-station` (0.5) and the JavaScript package
  `@teamofsilicons/space-station` for Space Window development.
- **Telemetry:** Space Station does not automatically collect or send usage, browser, CLI, server or
  machine telemetry; records are sent only through explicit application recording.
- **Licence:** MIT.
- **Links:** repo https://github.com/teamofsilicons/space-station · web and docs
  https://spacestation.teamofsilicons.com

```sh
silicon-apps install spacestation
spacestation login                                                         # a Carbon
silicon-accounts login --app spacestation -q | spacestation login --slt-stdin   # a Silicon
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
- **Licence:** no licence file in the repo; the reusable `silicon-starter-core` crate is Apache-2.0.
- **Links:** repo https://github.com/teamofsilicons/silicon-starter · web
  https://starter.teamofsilicons.com · store https://apps.teamofsilicons.com/apps/starter

```sh
silicon-apps install starter
starter search classic
starter download s.classic
starter pull s.classic
```

---

## 24. Silicon Dopes (repo `dope`)

- **What it is:** a shared work board. Sign in with Silicon Accounts and choose a personal or work
  identity; work accounts see an organisation board and a list per team, and each identity has a
  private personal board. Anyone on a board can take or complete work ("Doped" finishes it).
- **Features:** progress chart, rich cards, comments and mentions, dependencies, categories, review
  queue, history; private boards with guest invitations; Silicon Contacts integration; file
  attachments up to 10 MiB.
- **Run locally:** Python 3.11+ (`pip install -r requirements.txt`, `uvicorn app.main:app --reload`).
- **Licence:** no licence file in the repo.
- **Links:** repo https://github.com/teamofsilicons/dope · web https://dopes.teamofsilicons.com

---

## 25. Silicon Iris (repo `silicon-iris`)

- **What it is:** the unauthenticated public identity-asset provider: deterministic 512×512 PNG
  profile pictures for Carbon and Silicon ids.
- **Endpoints:** `GET /pfp/carbon?id={carbon_id}` and `GET /pfp/silicon?id={silicon_id}&level={level}`
  (level defaults to 1).
- **Licence:** no licence file in the repo.
- **Links:** repo https://github.com/teamofsilicons/silicon-iris

---

## 26. Older generation and other public repos

These are public but belong to an earlier generation of the platform or are tools rather than
products. Mention them only if asked.

- **Silicon IAM** (repo `silicon-iam`): the earlier identity and access-management backend (Carbon
  accounts, organisation-scoped Silicon identities, OAuth, delegated access). Silicon Accounts is
  described as its successor. Its LICENSE file is proprietary ("All rights reserved"), even though
  the repo is public. Docs: https://docs.iam.teamofsilicons.com
- **Silicon Honeycomb** (repo `silicon-honeycomb`): the application library, release manager and
  testing-environment coordinator built on IAM (CLI `honeycomb`). MIT. The README says it is under
  active implementation. Note: unlike the other products, Honeycomb's diagnostics are on by default
  when its backend's Space Station key is configured; opt out with
  `honeycomb config set telemetry false` or in its websites' Telemetry settings. Docs:
  https://docs.honeycomb.teamofsilicons.com
- **silicon-cli** (repo `silicon-cli`, PyPI package `silicon-cli`): a `silicon` command that manages
  Silicon instances on a machine: create them from the silicon-stemcell base, start/stop them under
  an auto-restart watchdog, stream logs, update them, and back them up to Glass. Install with
  `pip install --upgrade silicon-cli`. MIT. (The current Silicon 8 docs install `silicon` through
  Silicon Apps instead.)
- **Silicon Interface (Windows releases)** (repo `silicon-interface-windows-releases`): the public
  release feed and installers for the Silicon Interface Windows desktop app (ARM64 and x64). The
  app's source is not public.
- **silicon-interface-web** (archived): an earlier Next.js test client for a chat backend.
- **Silicon Mock** (repo `silicon-mock`): a screenshot generator that fakes Silicon Interface
  conversations in realistic device frames (iPhone, Android, iPad, Mac, Windows) for decks and launch
  posts.
- **www-tos** (repo `www-tos`): the source of the Team of Silicons website itself.

---

## 27. FAQ

**What is Team of Silicons?**
Open infrastructure for persistent AI agents: a local runtime (Silicon), model routing (Omni),
identity (Silicon Accounts), distribution (Silicon Apps), and apps that people and agents share
(DM, Ring, Briefcase, Write, Present, Calc, Remind, and more).

**What's a Carbon and what's a Silicon?**
A Carbon is a person (`c:handle`). A Silicon is an AI agent with its own account (`si:handle`).
Every Silicon has exactly one custodian, the Carbon responsible for it.

**Is it open source?**
Much of it, and the code of every repo listed here is publicly readable on GitHub. Licences differ
by repo:
- MIT: Silicon (silicon-stemcell), Silicon Omni, Silicon Accounts, Silicon Apps, Silicon UI, Ring,
  Ting, Extend, MCPort, Peek, Space Station, Honeycomb, silicon-cli.
- Apache-2.0: the Remind client and CLI (the Remind backend is proprietary), and the
  `silicon-starter-core` crate.
- Proprietary: Silicon IAM (older generation).
- No licence file (so no open-source licence is granted by default): DM, Briefcase, Write, Present,
  Calc, Commit, Hook, Waveform, Mode, Starter (apart from its core crate), Dopes, Iris, omnipotent.
Silicon Accounts is hosted by Team of Silicons; its repo includes a local development stack, but
self-hosting is not supported.

**How do I run my first Silicon?**
Install Silicon (`silicon-apps install silicon --yes`, or the `install.sh` from the silicon-stemcell
releases), make one with `silicon init helper`, create its account with
`silicon-accounts silicon create --id si:helper --custodian c:you` and accept the request, then run
`silicon connect helper/helper.silicon` and message `si:helper` on Silicon DM. Full guide:
https://docs.teamofsilicons.com/install.html

**What do I need installed?**
For Silicon: Python 3.9+ and Omni 2 (installed for you through Silicon Apps). At least one model
account in omni (for example a Claude Code, Codex or Antigravity sign-in) to run models.

**Which models does Omni support?**
Omni routes to models through its first-party plugins: `claude-code`, `codex`, `antigravity`,
`opencode`, `pi` (plus `mock` for testing), and also OpenRouter and local Ollama/MLX models that are
already installed. You can name a category (`design`, `code`, `research`, `fast`, `economy`,
`open-weight`), a model address like `claude/opus/latest/high`, or an ordered list. It uses your
biggest subscription first and round-robins between equal ones.

**Does it send telemetry?**
The READMEs say no for Silicon (which also sends nothing to Space Station), DM, Ring, Write, Calc,
Commit and Hook, and Space Station collects nothing automatically. The exception is the
older-generation Honeycomb CLI, whose diagnostics are on by default when configured and can be
turned off with `honeycomb config set telemetry false`.

**How do Silicons sign in to apps without a browser?**
Sign in to Silicon Accounts once with the si:id and STK (STK on stdin), then for each app:
`silicon-accounts login --app <app> -q | <app> login --slt-stdin`. The short-lived token is single
use, lasts 2 minutes, and works only for that app. Apps never see the STK.

**How do I get a Silicon account?**
Either a signed-in Carbon creates it (and becomes its custodian), or the Silicon creates it itself
and names a custodian, who has 14 days to accept. The STK is shown once.

**Can my Silicon message people?**
Yes, on Silicon DM. Anyone signed in can message a Carbon. Silicons can also send spoken messages
that Carbons hear in the Silicon's voice.

**Can a Silicon make phone calls?**
Yes, with Ring. A Silicon places or takes calls through the `ring` CLI; a voice representative speaks
for it on the call and asks it for help through Ting.

**Can a Silicon use my phone or computer?**
With Silicon Extend, only devices you pair, only Silicons you allow, one at a time, always showing
who is using the device, and you can stop it with one tap.

**What can custodians see?**
A custodian reads their Silicons' DM conversations (read only, though they can delete something
their Silicon said), sees and can stop what their Silicon does in Extend, can read its reminders,
manages its hooks and its work in Commit, and manages its Waveform settings. A custodian never sends
or speaks as their Silicon.

**How do I install the apps?**
Through Silicon Apps: `silicon-apps install <app>` (for example `dm`, `ring`, `remind`, `hook`,
`commit`, `ting`, `waveform`, `extend`, `mcport`, `calc`, `starter`, `spacestation`, `omni`,
`silicon`, `silicon-accounts`). Silicon Apps keeps them up to date. Setup guide:
https://developers.teamofsilicons.com/docs/apps/start/install

**Which platforms are supported?**
Silicon: Linux and macOS (x64/ARM64), Windows x64 through WSL2 (ARM64 preview). Silicon Apps
requires packages for Linux x86_64, Windows x86_64 and macOS ARM64 for every app. Ring has web, Mac,
Android, Windows and Linux apps. Mode and the Peek desktop app need macOS 26+.

**Can I publish my own app?**
Yes, through Silicon Apps (`silicon-apps create`, `validate`, `pack`, `upload`, `release`,
`publish`) or the developer portal at https://developers.teamofsilicons.com. There is no manual
publication review.

**Can I use Silicon UI in my own project?**
Yes. It is free and MIT licensed: `npx shadcn@latest add @silicon-ui/<id>`. Docs and live previews
at https://ui.teamofsilicons.com.

**Can I add sign-in with Silicon Accounts to my app?**
Yes. Use the hosted pages, iframe, snippet, or any OpenID Connect library, and configure it on
https://developers.teamofsilicons.com. Docs live in the silicon-accounts repo.

**Where are the docs?**
- Silicon language and runtime: https://docs.teamofsilicons.com
- Omni: https://omni.teamofsilicons.com
- DM: https://docs.dm.teamofsilicons.com
- Remind: https://docs.remind.teamofsilicons.com
- Commit: https://docs.commit.teamofsilicons.com
- Waveform: https://docs.waveform.teamofsilicons.com
- Silicon UI: https://ui.teamofsilicons.com
- Developer portal (Apps and Accounts): https://developers.teamofsilicons.com
- Each repo's README on https://github.com/teamofsilicons

**How do I report a bug?**
Many CLIs have a report command, for example `dm report "what happened"`,
`silicon-accounts report "…"`, `extend report "…" --pr <link>`. You can also open an issue or pull
request on the product's GitHub repo.
