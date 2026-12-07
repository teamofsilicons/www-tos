# Weby

Weby is the guide on teamofsilicons.com, built from the Team of Silicons ecosystem itself:

- **A Silicon**, `si:weby`, with a Silicon Accounts identity (custodian `c:anil`).
- **Stemcell runs it**: `weby.silicon` is the whole agent, one isi with Weby's prompt and the
  ecosystem knowledge as its DNA. Omni picks the model.
- **DM carries the chat.** The site's server signs in as the relay Silicon `si:weby-desk` (a
  sibling, so DM lets it reach Weby) and sends each visitor's question to Weby, tagged with a
  first line `[visitor v-<id>]`. Weby gives every visitor their own session (`desk.py`) and
  answers with a DM reply, which the site shows. See `src/lib/weby-desk.ts` and `src/app/api/weby/route.ts`.

```
browser ──/api/weby──▶ site server (si:weby-desk) ──DM──▶ si:weby on Stemcell ──Omni──▶ model
        ◀──answers────                            ◀──DM reply──
```

## Files

| File | What it is |
| --- | --- |
| `weby.silicon` | The Silicon: id, apps, models, the `weby` isi, and the DM handler. |
| `desk.py` | Finds the visitor in an incoming message, for the session name. |
| `prompts/weby.md` | Who Weby is, what it talks about, how it answers and replies. |
| `knowledge/ecosystem.md` | What Weby knows, written from the public `teamofsilicons` repos. |

To update what Weby knows, edit `knowledge/ecosystem.md` (public sources only: the site is public)
and restart the worker.

## Secrets

Each Silicon's STK is a password. Keep them out of the repo:

- `si:weby`'s STK stays on the machine that runs the worker (`~/.silicon/weby/stk`, mode 600).
- `si:weby-desk`'s STK goes only into the site's server environment as `WEBY_DESK_STK`
  (`.env.local` locally, Vercel's environment variables in production). It also keys the
  answer tickets, so rotating it just invalidates unanswered questions.

## Run the worker

Needs Stemcell 8 (`silicon-apps install silicon`), `silicon-accounts`, and a model account in Omni
(Claude Code, Codex or Antigravity signed in on that machine).

```sh
silicon connect weby.silicon
```

The file reads the STK with `token = ! cat ~/.silicon/weby/stk`, so put it there first
(`umask 077` before writing it).

## Site configuration

| Variable | Value |
| --- | --- |
| `WEBY_DESK_STK` | `si:weby-desk`'s STK (required) |
| `WEBY_DESK_ID`, `WEBY_ID` | defaults `si:weby-desk`, `si:weby` |
| `WEBY_ACCOUNTS_URL`, `WEBY_DM_URL` | defaults to production Silicon Accounts and DM |

## Where it runs

On Azure: VM `weby-worker` (Standard_B2als_v2, Ubuntu 24.04) in resource group `rg-weby`, region
India South Central (the subscription's region policy allows only a few regions). Inbound is SSH only,
from the admin's IP. The machine has:

- Stemcell, Silicon Apps, `silicon-accounts` and `dm` under `~/.apps/bin` (Silicon Apps signed in as
  `si:weby`), Omni 2 with the account `main` (plugin `claude-code`, signed in to a Claude
  subscription), and Claude Code under `~/.local/bin`.
- Weby in `~/app/weby`, its STK in `~/.silicon/weby/stk`.
- A systemd user service, `weby.service` (`silicon connect weby.silicon`, restarted on failure,
  started at boot with lingering on).

Update Weby by copying this folder to `~/app/weby` (leave its `.silicon/` state alone) and running
`systemctl --user restart weby.service`; read its log with `journalctl --user -u weby.service`.
