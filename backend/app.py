"""Collaboration form API: validates the request and emails it over SMTP. Nothing is stored."""
import os, re, smtplib, ssl
from datetime import date, timedelta
from email.message import EmailMessage
from email.utils import formataddr

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from werkzeug.middleware.proxy_fix import ProxyFix

load_dotenv()

def env(name):
    value = os.getenv(name, "").strip()
    if not value:
        raise RuntimeError(f"Missing environment variable: {name}")
    return value

SMTP_HOST = env("SMTP_HOST")
SMTP_PORT = int(env("SMTP_PORT"))
SMTP_USER = env("SMTP_USER")
SMTP_PASSWORD = env("SMTP_PASSWORD").replace(" ", "")
MAIL_TO = env("MAIL_TO")
ORIGINS = [o.strip().rstrip("/") for o in env("ALLOWED_ORIGINS").split(",") if o.strip()]

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024  # reject large bodies
if os.getenv("TRUST_PROXY") == "1":  # only behind a host's proxy (Vercel, Render)
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1)
CORS(app, resources={r"/api/*": {"origins": ORIGINS}}, methods=["POST"], allow_headers=["Content-Type"])
limiter = Limiter(get_remote_address, app=app, storage_uri=os.getenv("RATELIMIT_STORAGE_URI", "memory://"))

# Prices live here so a visitor cannot change them
WORK = {"Portfolio Site": 1199, "Promotional Static Site": 1999, "Celebration Card Page": 799,
        "Static Site": 3499, "Full-Stack Site": 4999}
PROMO = {"YouTube Only": 1499, "Instagram Only": 1499, "Facebook Only": 1499, "Pinterest Only": 1499,
         "LinkedIn Only": 1499, "Select Any Two": 2799, "All": 7999}
PLATFORMS = {"YouTube", "Instagram", "Facebook", "Pinterest", "LinkedIn"}
CONTACT = {"Email", "Phone Call", "WhatsApp"}

class Invalid(Exception):
    pass

def text(data, key, limit, required=True, minimum=1, multiline=False):
    value = data.get(key, "")
    if not isinstance(value, str):
        raise Invalid(f"Invalid {key}.")
    value = value.replace("\r\n", "\n").strip()
    # strip control characters; single-line fields also lose newlines (header injection)
    pattern = r"[\x00-\x08\x0b-\x1f\x7f]" if multiline else r"[\x00-\x1f\x7f]"
    value = re.sub(pattern, " ", value)
    if not value and not required:
        return ""
    if not minimum <= len(value) <= limit:
        raise Invalid(f"Check the {key} field.")
    return value

def choice(data, key, allowed):
    value = data.get(key)
    if not isinstance(value, str) or value not in allowed:
        raise Invalid(f"Choose a valid {key}.")
    return value

def phone(data, key):
    value = text(data, key, 25)
    if not re.fullmatch(r"\+?[\d\s-]+", value) or not 10 <= len(re.sub(r"\D", "", value)) <= 15:
        raise Invalid(f"Enter a valid {key} number.")
    return value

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
    return f

def send_mail(fields):
    msg = EmailMessage()
    msg["Subject"] = f"[Collab] {fields['Type']}: {fields['Subject']}"
    msg["From"] = formataddr((f"{fields['Name']} ({fields['Email']})", SMTP_USER))
    msg["To"] = MAIL_TO
    msg["Reply-To"] = fields["Email"]
    msg.set_content("\n".join(f"{k}: {v or '-'}" for k, v in fields.items()))  # plain text only
    context = ssl.create_default_context()  # verifies the server certificate
    if SMTP_PORT == 465:
        with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT, context=context, timeout=15) as server:
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)
    else:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
            server.starttls(context=context)
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)

def reply(ok, message, code=200):
    return jsonify(ok=ok, message=message), code

@app.post("/api/contact")
@limiter.limit("3 per minute; 10 per day")
def contact():
    if request.headers.get("Origin") not in ORIGINS:
        return reply(False, "Request not allowed.", 403)
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return reply(False, "Invalid request.", 400)
    if data.get("website"):  # honeypot: humans never fill this
        return reply(True, "Request sent.")
    try:
        fields = validate(data)
    except Invalid as error:
        return reply(False, str(error), 400)
    try:
        send_mail(fields)
    except (smtplib.SMTPException, OSError) as error:
        app.logger.error("Mail failed: %s", type(error).__name__)  # no user data in logs
        return reply(False, "Could not send right now. Please try again later.", 502)
    return reply(True, "Request sent. I will contact you soon.")

@app.errorhandler(413)
def too_large(_):
    return reply(False, "Request is too large.", 413)

@app.errorhandler(429)
def too_many(_):
    return reply(False, "Too many requests. Please try again later.", 429)

@app.after_request
def secure_headers(response):
    response.headers.update({
        "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer", "Cache-Control": "no-store",
        "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
        "Strict-Transport-Security": "max-age=31536000"})
    return response

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)