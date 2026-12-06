"""Which visitor a DM to Weby came from, so each visitor gets their own session.

The site's relay (si:weby-desk) starts every question with a line `[visitor v-<id>]`, where <id>
is a random, anonymous id the visitor's browser made. (DM keeps no sender routing on a message, so
the tag travels in the text.) Anything without one, say Weby's custodian writing to it directly,
falls back to the sender: one session per account.
"""

import re

VISITOR = re.compile(r"^\[visitor (v-[A-Za-z0-9_-]{8,64})\]")


def visitor(ting):
    found = VISITOR.match(str(ting.get("message") or "").lstrip())
    if found:
        return found.group(1)
    return str(ting.get("by") or "") or "main"
