"""Collaboration form API: validates the request and emails it over SMTP. Nothing is stored."""
import asyncio, base64, re
from html import escape
from urllib.parse import urlsplit
from datetime import date, timedelta
from email.message import EmailMessage
from email.policy import SMTP as SMTP_POLICY
from email.utils import formataddr

from flask import Flask, jsonify, request
from js import Object, Uint8Array  # type: ignore
from pyodide.ffi import run_sync, to_js  # type: ignore
from werkzeug.exceptions import HTTPException
from workers import import_from_javascript, wsgi  # type: ignore

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024  # reject large bodies

def worker_env():
    return request.environ["workers.env"]

def env(name):
    value = str(getattr(worker_env(), name, None) or "").strip()
    if not value:
        raise RuntimeError(f"Missing environment variable: {name}")
    return value

def js_obj(data):
    return to_js(data, dict_converter=Object.fromEntries)

def allowed(binding, key):
    return run_sync(getattr(worker_env(), binding).limit(js_obj({"key": key}))).success

# Prices live here so a visitor cannot change them
WORK = {"Portfolio Site": 1199, "Promotional Static Site": 1999, "Celebration Card Page": 799,
        "Static Site": 3499, "Full-Stack Site": 4999}
PROMO = {"YouTube Only": 1499, "Instagram Only": 1499, "Facebook Only": 1499, "Pinterest Only": 1499,
         "LinkedIn Only": 1499, "Select Any Two": 2799, "All": 7999}
PLATFORMS = {"YouTube", "Instagram", "Facebook", "Pinterest", "LinkedIn"}
CONTACT = {"Email", "Phone Call", "WhatsApp"}

# form field: (label, allowed domains)
SOCIALS = {
    "linkedin": ("LinkedIn", ("linkedin.com",)),
    "github": ("GitHub", ("github.com",)),
    "youtube": ("YouTube", ("youtube.com", "youtu.be")),
    "facebook": ("Facebook", ("facebook.com", "fb.com")),
    "instagram": ("Instagram", ("instagram.com",)),
    "pinterest": ("Pinterest", ("pinterest.com", "pin.it")),
}

class Invalid(Exception):
    pass

def text(data, key, limit, required=True, minimum=1, multiline=False):
    value = data.get(key, "")
    if not isinstance(value, str):
        raise Invalid(f"Invalid {key}.")
    value = value.replace("\r\n", "\n").strip()
    # strip control characters; single-line fields also lose newlines (header injection)
    pattern = r"[\x00-\x08\x0b-\x1f\x7f-\x9f\u2028\u2029\u202a-\u202e\u2066-\u2069\ud800-\udfff]" if multiline else r"[\x00-\x1f\x7f-\x9f\u2028\u2029\u202a-\u202e\u2066-\u2069\ud800-\udfff]"
    value = re.sub(pattern, " ", value)
    if not value and not required:
        return ""
    if not minimum <= len(value) <= limit:
        raise Invalid(f"Check the {key} field.")
    return value

def choice(data, key, allowed):
    value = data.get(key)
    if not isinstance(value, str) or value not in allowed:  # type first, lists are unhashable
        raise Invalid(f"Choose a valid {key}.")
    return value

def phone(data, key):
    value = text(data, key, 25)
    if not re.fullmatch(r"\+?[\d\s-]+", value) or not 10 <= len(re.sub(r"\D", "", value)) <= 15:
        raise Invalid(f"Enter a valid {key} number.")
    return value

def social(data, key):
    label, domains = SOCIALS[key]
    link = text(data, key, 200, required=False)
    if not link:
        return ""
    try:
        parts = urlsplit(link)
        host = (parts.hostname or "").lower()
    except ValueError:
        raise Invalid(f"Enter a valid {label} link.")
    if (parts.scheme not in ("http", "https") or "@" in parts.netloc or "\\" in link or " " in link
            or not any(host == d or host.endswith("." + d) for d in domains)):
        raise Invalid(f"Enter a valid {label} link.")
    return link

def validate(data):
    f = {"Name": text(data, "name", 80, minimum=2),
         "Company": text(data, "company", 100, required=False)}
    email = text(data, "email", 120)
    if not re.fullmatch(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", email):
        raise Invalid("Enter a valid email address.")
    f.update({"Email": email, "Phone": phone(data, "phone"), "WhatsApp": phone(data, "whatsapp"),
              "Subject": text(data, "subject", 120),
              "Type": choice(data, "type", {"Work", "Promotion"})})
    if f["Type"] == "Work":
        f["Work"] = choice(data, "work", WORK)
        f["Price"] = f"Rs. {WORK[f['Work']]}"
    else:
        f["Promotion"] = choice(data, "promotion", PROMO)
        f["Price"] = f"Rs. {PROMO[f['Promotion']]}"
        if f["Promotion"] == "Select Any Two":
            a, b = choice(data, "platform1", PLATFORMS), choice(data, "platform2", PLATFORMS)
            if a == b:
                raise Invalid("Choose two different platforms.")
            f["Platforms"] = f"{a}, {b}"
    deadline = text(data, "deadline", 10, required=False)
    if deadline:
        try:
            if date.fromisoformat(deadline) < date.today() - timedelta(days=1):  # timezone margin
                raise Invalid("Choose today or a later date.")
        except ValueError:
            raise Invalid("Invalid deadline.")
    link = text(data, "reference", 300, required=False)
    if link and not re.fullmatch(r"https?://\S+", link):
        raise Invalid("Enter a valid reference link.")
    if data.get("consent") != "on":
        raise Invalid("Consent is required.")
    f.update({"Deadline": deadline, "Reference": link,
              "Contact by": choice(data, "contactBy", CONTACT),
              "Description": text(data, "description", 1000, minimum=20, multiline=True),
              "Note": text(data, "note", 1000, required=False, multiline=True)})
    f.update({label: social(data, key) for key, (label, _) in SOCIALS.items()})
    return f

SECTIONS = {
    "Your Details": ["Name", "Company"],
    "Your Request": ["Subject", "Type", "Work", "Promotion", "Platforms", "Price", "Deadline", "Reference"],
    "Tell Me More": ["Description", "Note"],
    "Social Presence": [label for label, _ in SOCIALS.values()],
    "Contact Details": ["Phone", "WhatsApp", "Email", "Contact by"],
}

def build_html(fields):
    blocks = []
    for title, keys in SECTIONS.items():
        rows = "".join(
            '<tr><td style="padding:6px 12px 6px 0;color:#b8aecb;width:38%;vertical-align:top">' + key + '</td>'
            '<td style="padding:6px 0;color:#ffffff;word-break:break-word">'
            + escape(fields[key]).replace("\n", "<br>") + '</td></tr>'  # escape user input
            for key in keys if fields.get(key))
        if rows:
            blocks.append('<h3 style="color:#a879f0;border-bottom:1px solid #444;padding-bottom:8px;margin:22px 0 8px">'
                      + title + '</h3><table style="width:100%;border-collapse:collapse">' + rows + '</table>')
    return ('<div style="background:#1a1319;color:#fff;font-family:Arial,sans-serif;padding:20px;border-radius:12px;max-width:600px">'
            '<h2 style="margin:0">New Collaboration Request</h2>'
            '<p style="color:#b8aecb">Submitted through your portfolio form.</p>' + "".join(blocks) + '</div>')

def send_mail(fields):
    msg = EmailMessage()
    msg["Subject"] = f"[Collab] {fields['Type']}: {fields['Subject']}"
    msg["From"] = formataddr((f"{fields['Name']} ({fields['Email']})", env("SMTP_USER")))
    msg["To"] = env("MAIL_TO")
    msg["Reply-To"] = fields["Email"]
    msg.set_content("\n".join(f"{k}: {v or '-'}" for k, v in fields.items()))  # plain-text fallback
    msg.add_alternative(build_html(fields), subtype="html")
    run_sync(asyncio.wait_for(smtp_send(msg), 15))

async def smtp_send(msg):
    """SMTP over implicit TLS (port 465) using a Cloudflare TCP socket."""
    host, user, recipient = env("SMTP_HOST"), env("SMTP_USER"), env("MAIL_TO")
    password = env("SMTP_PASSWORD").replace(" ", "")
    sockets = import_from_javascript("cloudflare:sockets")
    sock = sockets.connect(js_obj({"hostname": host, "port": int(env("SMTP_PORT"))}),
                           js_obj({"secureTransport": "on"}))
    reader, writer = sock.readable.getReader(), sock.writable.getWriter()
    buffer = b""

    async def expect(code):
        nonlocal buffer
        while True:
            while b"\r\n" not in buffer:
                chunk = await reader.read()
                if chunk.done:
                    raise OSError("SMTP server closed the connection")
                buffer += bytes(chunk.value.to_py())
            line, buffer = buffer.split(b"\r\n", 1)
            if line[3:4] != b"-":  # last line of the server's reply
                if not line.startswith(code):
                    raise OSError("SMTP error " + line[:3].decode(errors="replace"))
                return

    async def write(data):
        await writer.write(Uint8Array.new(to_js(data)))

    async def send(line, code):
        await write(line.encode() + b"\r\n")
        await expect(code)

    try:
        await expect(b"220")
        await send("EHLO portfolio.local", b"250")
        token = base64.b64encode(f"\0{user}\0{password}".encode()).decode()
        await send("AUTH PLAIN " + token, b"235")
        await send(f"MAIL FROM:<{user}>", b"250")
        await send(f"RCPT TO:<{recipient}>", b"250")
        await send("DATA", b"354")
        body = re.sub(rb"(?m)^\.", b"..", msg.as_bytes(policy=SMTP_POLICY))
        if not body.endswith(b"\r\n"):
            body += b"\r\n"
        await write(body + b".\r\n")
        await expect(b"250")
        await write(b"QUIT\r\n")
    finally:
        await sock.close()

def reply(ok, message, code=200):
    return jsonify(ok=ok, message=message), code

@app.post("/api/contact")
def contact():
    origins = [o.strip().rstrip("/") for o in env("ALLOWED_ORIGINS").split(",") if o.strip()]
    if request.headers.get("Origin") not in origins + [request.host_url.rstrip("/")]:
        return reply(False, "Request not allowed.", 403)
    if not allowed("FORM_LIMIT", request.headers.get("CF-Connecting-IP", "local")):
        return reply(False, "Too many requests. Please try again later.", 429)
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return reply(False, "Invalid request.", 400)
    if data.get("website"):  # honeypot: humans never fill this
        return reply(True, "Request sent.")
    try:
        fields = validate(data)
    except Invalid as error:
        return reply(False, str(error), 400)
    if not allowed("MAIL_LIMIT", "all"):  # protects the mailbox
        return reply(False, "Too many requests. Please try again later.", 429)
    try:
        send_mail(fields)
    except Exception as error:
        app.logger.error("Mail failed: %s: %s", type(error).__name__, str(error)[:40])  # no user data in logs
        return reply(False, "Could not send right now. Please try again later.", 502)
    return reply(True, "Request sent. I will contact you soon.")

@app.errorhandler(413)
def too_large(_):
    return reply(False, "Request is too large.", 413)

@app.errorhandler(429)
def too_many(_):
    return reply(False, "Too many requests. Please try again later.", 429)

@app.errorhandler(Exception)
def unexpected(error):
    if isinstance(error, HTTPException):
        return reply(False, error.name, error.code)
    app.logger.error("Unhandled: %s", type(error).__name__)  # no details or user data leak
    return reply(False, "Something went wrong. Please try again later.", 500)

@app.after_request
def secure_headers(response):
    response.headers.update({
        "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        "Cross-Origin-Opener-Policy": "same-origin",
        "Strict-Transport-Security": "max-age=31536000"})
    if request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"  # pages stay cacheable
        response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
    return response

Default = wsgi.entrypoint(app)