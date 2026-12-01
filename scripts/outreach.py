#!/usr/bin/env python3
"""Send and track one-to-one outreach emails (newsletter pitches, editor tips).

Drafts live in outreach/drafts/<id>.md (git-ignored):

    To: editor@example.com
    Subject: A short, specific subject
    Venue: Node Weekly
    Status: ready            # or: hold (the tool refuses to send held drafts)
    ---
    Plain-text body...

Commands (run from the repo root):
    uv run python3 scripts/outreach.py check            # test login and that replies can reach you
    uv run python3 scripts/outreach.py list             # drafts, status and what was sent
    uv run python3 scripts/outreach.py preview <id>
    uv run python3 scripts/outreach.py send <id>        # previews, then asks you to type "send"
    uv run python3 scripts/outreach.py followups [days] # sent pitches with no reply yet (default 7)

Settings come from .env (MAIL_PROFILE=domain or gmail). Nothing is sent without
typing "send", the same recipient is never emailed twice unless --again is given,
and sending is refused while replies to the From address would bounce.
"""
import email.utils
import imaplib
import json
import re
import smtplib
import socket
import ssl
import subprocess
import sys
import time
from email.message import EmailMessage
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DRAFTS = ROOT / "outreach" / "drafts"
LOG = ROOT / "outreach" / "log.jsonl"


def load_env():
    env = {}
    path = ROOT / ".env"
    if not path.exists():
        sys.exit("No .env found in the repo root.")
    for line in path.read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        env[key.strip()] = value.strip().strip('"').strip("'")
    return env


def settings():
    env = load_env()
    profile = env.get("MAIL_PROFILE", "domain")
    if profile == "gmail":
        user = env.get("EMAIL", "")
        cfg = dict(smtp_host="smtp.gmail.com", smtp_port=465, imap_host="imap.gmail.com",
                   imap_port=993, user=user, password=env.get("app_password", ""), sender=user)
    else:
        cfg = dict(smtp_host=env.get("SMTP_HOST", ""), smtp_port=int(env.get("SMTP_PORT", "465")),
                   imap_host=env.get("IMAP_HOST", ""), imap_port=int(env.get("IMAP_PORT", "993")),
                   user=env.get("SMTP_USER", ""), password=env.get("SMTP_PASS", ""),
                   sender=env.get("MAIL_FROM", ""))
    cfg["profile"] = profile
    cfg["name"] = env.get("MAIL_FROM_NAME", "")
    missing = [k for k in ("smtp_host", "user", "password", "sender") if not cfg[k]]
    if missing:
        sys.exit(f"Profile '{profile}' is missing: {', '.join(missing)}. Fill these in .env.")
    return cfg


def read_draft(draft_id):
    path = DRAFTS / f"{draft_id}.md"
    if not path.exists():
        sys.exit(f"No draft {path.relative_to(ROOT)}")
    head, _, body = path.read_text().partition("\n---\n")
    meta = {}
    for line in head.splitlines():
        if ":" in line:
            key, value = line.split(":", 1)
            meta[key.strip().lower()] = value.split("#")[0].strip()
    for key in ("to", "subject"):
        if not meta.get(key):
            sys.exit(f"Draft {draft_id} has no '{key.capitalize()}:' line.")
    meta["body"] = body.strip() + "\n"
    meta["id"] = draft_id
    return meta


def sent_log():
    if not LOG.exists():
        return []
    return [json.loads(line) for line in LOG.read_text().splitlines() if line.strip()]


def replies_can_arrive(address):
    """True when the domain's mail server accepts connections, so replies won't bounce."""
    domain = address.rsplit("@", 1)[-1]
    try:
        out = subprocess.run(["dig", "+short", "MX", domain], capture_output=True, text=True, timeout=15).stdout
    except (OSError, subprocess.TimeoutExpired):
        return None, "could not look up MX records (is dig installed?)"
    hosts = [line.split()[-1].rstrip(".") for line in out.splitlines() if line.strip()]
    if not hosts:
        return False, f"{domain} has no MX record"
    for host in hosts:
        try:
            with socket.create_connection((host, 25), timeout=10) as sock:
                banner = sock.recv(120).decode(errors="replace").strip()
                if banner.startswith("220"):
                    return True, f"{host} accepts mail"
        except OSError:
            continue
    return False, f"no mail server for {domain} answers on port 25 ({', '.join(hosts)})"


def cmd_check():
    cfg = settings()
    print(f"Profile: {cfg['profile']}  From: {cfg['sender']}")
    ok_in, why = replies_can_arrive(cfg["sender"])
    print(f"{'PASS' if ok_in else 'FAIL'}  replies can arrive: {why}")
    try:
        with smtplib.SMTP_SSL(cfg["smtp_host"], cfg["smtp_port"], context=ssl.create_default_context(), timeout=20) as s:
            s.login(cfg["user"], cfg["password"])
        print(f"PASS  SMTP login ({cfg['smtp_host']}:{cfg['smtp_port']})")
    except Exception as exc:  # report every failure the same way
        print(f"FAIL  SMTP login ({cfg['smtp_host']}:{cfg['smtp_port']}): {exc}")
    try:
        with imaplib.IMAP4_SSL(cfg["imap_host"], cfg["imap_port"], ssl_context=ssl.create_default_context()) as m:
            m.login(cfg["user"], cfg["password"])
        print(f"PASS  IMAP login ({cfg['imap_host']}:{cfg['imap_port']})")
    except Exception as exc:
        print(f"FAIL  IMAP login ({cfg['imap_host']}:{cfg['imap_port']}): {exc}")


def cmd_list():
    sent = {}
    for entry in sent_log():
        sent.setdefault(entry["id"], entry)
    drafts = sorted(DRAFTS.glob("*.md")) if DRAFTS.exists() else []
    if not drafts:
        print("No drafts in outreach/drafts/.")
    for path in drafts:
        meta = read_draft(path.stem)
        done = sent.get(path.stem)
        state = f"SENT {done['sent_at'][:10]}" if done else meta.get("status", "ready").upper()
        print(f"{path.stem:28} {state:16} {meta.get('venue', ''):32} {meta['to']}")


def build_message(cfg, meta):
    msg = EmailMessage()
    msg["From"] = email.utils.formataddr((cfg["name"], cfg["sender"]))
    msg["To"] = meta["to"]
    msg["Subject"] = meta["subject"]
    msg["Date"] = email.utils.formatdate(localtime=True)
    msg["Message-ID"] = email.utils.make_msgid(domain=cfg["sender"].rsplit("@", 1)[-1])
    msg.set_content(meta["body"])
    return msg


def cmd_preview(draft_id):
    cfg = settings()
    print(build_message(cfg, read_draft(draft_id)).as_string())


# One IMAP LIST line: (\Flags) "delimiter" name   (the name may or may not be quoted)
LIST_LINE = re.compile(r'^\((?P<flags>[^)]*)\) (?:"[^"]*"|NIL) (?P<name>.+)$')


def sent_folder(m):
    _, boxes = m.list()
    for raw in boxes or []:
        match = LIST_LINE.match(raw.decode(errors="replace"))
        if match and "\\Sent" in match["flags"]:
            return match["name"].strip('"')
    return "Sent"


def save_to_sent(cfg, msg, when=None):
    with imaplib.IMAP4_SSL(cfg["imap_host"], cfg["imap_port"], ssl_context=ssl.create_default_context()) as m:
        m.login(cfg["user"], cfg["password"])
        folder = sent_folder(m)
        typ, data = m.append(f'"{folder}"', "\\Seen", imaplib.Time2Internaldate(when or time.time()), msg.as_bytes())
        if typ != "OK":  # imaplib reports a refused APPEND as a return value, not an exception
            raise RuntimeError(f"server refused to save to {folder}: {data}")
        return folder


def cmd_send(draft_id, again=False):
    cfg = settings()
    meta = read_draft(draft_id)
    if meta.get("status", "ready").lower() != "ready":
        sys.exit(f"Draft {draft_id} is on hold (Status: {meta.get('status')}). Change it to 'ready' first.")
    already = [e for e in sent_log() if e["to"].lower() == meta["to"].lower()]
    if already and not again:
        sys.exit(f"{meta['to']} was already emailed on {already[-1]['sent_at'][:10]}. Use --again to send anyway.")
    ok_in, why = replies_can_arrive(cfg["sender"])
    if ok_in is False:
        sys.exit(f"Refusing to send: replies to {cfg['sender']} would bounce ({why}).")
    msg = build_message(cfg, meta)
    print(msg.as_string())
    print("-" * 60)
    if input('Type "send" to send this email: ').strip() != "send":
        sys.exit("Not sent.")
    with smtplib.SMTP_SSL(cfg["smtp_host"], cfg["smtp_port"], context=ssl.create_default_context(), timeout=30) as s:
        s.login(cfg["user"], cfg["password"])
        s.send_message(msg)
    if cfg["profile"] == "gmail":
        print("Sent. Gmail keeps its own copy in Sent Mail.")  # Gmail saves SMTP-sent mail itself
    else:
        try:
            folder = save_to_sent(cfg, msg)
            print(f"Sent. Copy saved to {folder}.")
        except Exception as exc:
            print(f"Sent. (Could not save a copy to Sent: {exc})")
    LOG.parent.mkdir(parents=True, exist_ok=True)
    with LOG.open("a") as fh:
        fh.write(json.dumps({"id": draft_id, "to": meta["to"], "subject": meta["subject"],
                             "venue": meta.get("venue", ""), "profile": cfg["profile"],
                             "message_id": msg["Message-ID"],
                             "sent_at": time.strftime("%Y-%m-%dT%H:%M:%S%z")}) + "\n")


def cmd_followups(days=7):
    cfg = settings()
    entries = sent_log()
    if not entries:
        print("Nothing sent yet.")
        return
    with imaplib.IMAP4_SSL(cfg["imap_host"], cfg["imap_port"], ssl_context=ssl.create_default_context()) as m:
        m.login(cfg["user"], cfg["password"])
        m.select("INBOX", readonly=True)
        for e in entries:
            sent = time.strptime(e["sent_at"][:10], "%Y-%m-%d")
            since = time.strftime("%d-%b-%Y", sent)
            _, hits = m.search(None, f'(FROM "{e["to"]}" SINCE {since})')
            replied = bool(hits and hits[0].split())
            age = int((time.time() - time.mktime(sent)) // 86400)
            if replied:
                state = "REPLIED"
            elif age >= days:
                state = f"FOLLOW UP ({age} days, no reply)"
            else:
                state = f"waiting ({age} days)"
            print(f"{e['id']:28} {e['to']:34} {state}")


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return
    cmd, args = argv[0], argv[1:]
    if cmd == "check":
        cmd_check()
    elif cmd == "list":
        cmd_list()
    elif cmd == "preview" and args:
        cmd_preview(args[0])
    elif cmd == "send" and args:
        cmd_send(args[0], again="--again" in args)
    elif cmd == "followups":
        cmd_followups(int(args[0]) if args else 7)
    else:
        print(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
