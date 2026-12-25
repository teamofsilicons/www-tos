# Weby

Last updated: 2026-12-26

## What this is

Weby is the guide on teamofsilicons.com, built from Team of Silicons' own products. It is a Silicon, `si:weby`, that [Stemcell](https://github.com/teamofsilicons/silicon-stemcell) runs from the file `weby.silicon`. Visitors reach it through the site's server, which signs in as a second Silicon, `si:weby-desk`, and writes to Weby over Silicon DM.

```
browser ──/api/weby──▶ site server (si:weby-desk) ──DM──▶ si:weby on Stemcell ──Omni──▶ model
        ◀──answers────                            ◀──DM reply──
```

| File | What it is |
|---|---|
| `weby.silicon` | the whole Silicon: its id, apps, models, the `weby` isi and what it does with a DM |
| `desk.py` | finds out which visitor a message came from |
| `prompts/weby.md` | who Weby is, what it talks about, how it answers |
| `knowledge/ecosystem.md` | what Weby knows |

## How it works

1. The site's server sends the question as a DM whose first line is `[visitor v-<id>]`. The site's half is in the [main README](../README.md).
2. `on ting.dm.new` in `weby.silicon` runs for each new DM. `desk.py` takes the id from the first line, and it becomes the session's name, so each visitor has their own conversation. A message without that line, such as one from Weby's custodian, goes to a session for its sender.
3. The `weby` isi gets the prompt and the knowledge file as its instructions, then the message. Omni runs the first model it can from the `models` list: Claude Sonnet, then GPT, then Gemini.
4. Weby answers with `dm messages send si:weby-desk --reply-to <code>`, once per question. The site knows the answer by the message it replies to.

If something fails, `on failed` writes it to the log. The visitor is told after two minutes that Weby is slow.

## Run and test

Needs Stemcell 8 (`silicon-apps install silicon`). From this folder:

```sh
silicon check weby.silicon
silicon test weby.silicon --ting dm.new by=si:weby-desk message="[visitor v-12345678] What is Omni?"
```

`check` finds mistakes in the file. `test` uses no model and sends nothing: it shows that the message goes to the session `weby:v-12345678`.

To run it for real, `silicon connect weby.silicon` also needs `silicon-accounts`, `dm`, a model account in Omni, and Weby's STK in `~/.silicon/weby/stk`. That signs in as the live Weby, so do it only on the worker.

## Update the worker

The worker is a Linux machine on Azure, `weby-worker`. Weby is in `~/app/weby` there and runs as a systemd user service, `weby.service`, which starts at boot and restarts after a failure. A merge does not update it:

1. Copy this folder to `~/app/weby`. Leave the `.silicon/` folder there alone.
2. Restart it: `systemctl --user restart weby.service`
3. Read its log: `journalctl --user -u weby.service`

## Settings and addresses

An STK is a Silicon's password. Neither one belongs in the repo:

- **`si:weby`:** in `~/.silicon/weby/stk` on the worker, readable only by its owner (mode 600). The `token` line in `weby.silicon` reads it.
- **`si:weby-desk`:** only in the site's server settings, as `WEBY_DESK_STK`. The [main README](../README.md) lists the site's settings.

This folder holds no server addresses. The `dm` and `silicon-accounts` commands know their own.

## Where data is kept

- **On the worker:** `.silicon/`, beside `weby.silicon`, has the sessions, their history and the sign-ins. Git ignores it.
- **In DM:** the questions and answers.

## Things that surprise people

- Weby reads its prompt and knowledge when a conversation begins. A visitor who is already talking to it keeps the old ones, even after a restart.
- The repo is public, so write `knowledge/ecosystem.md` from public sources only.
- Visitors can't write to Weby themselves: DM lets only its custodian, the custodian's other Silicons and an allow-list reach a Silicon. That is why `si:weby-desk` exists.
