import os
import smtplib
from pathlib import Path
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.header import Header
from datetime import datetime
from dotenv import load_dotenv

# Explicitly load environment variables from backend/.env and root .env
env_path = Path(__file__).resolve().parent.parent.parent / ".env"
load_dotenv(dotenv_path=env_path)
load_dotenv()

# Mahendra CSE Faculty Staff Contact Directory (All 27 Staff Members + All Staff Broadcast)
STAFF_CONTACT_DIRECTORY = {
  "stanly": {"name": "Dr. J. Stanly Jayaprakash (HOD / Professor)", "email": "stanly@mahendra.tech"},
  "anitha": {"name": "Ms. V. Anitha (AP/CSE)", "email": "anitha.v@mahendra.tech"},
  "aruna": {"name": "Mrs. A. Aruna (AP/CSE)", "email": "aruna.a@mahendra.tech"},
  "ashokkumar": {"name": "Mr. R. Ashok Kumar (AP/CSE)", "email": "ashokkumar.r@mahendra.tech"},
  "ashok": {"name": "Mr. R. Ashok Kumar (AP/CSE)", "email": "ashokkumar.r@mahendra.tech"},
  "banupriya": {"name": "Mrs. P. Banupriya (AP/CSE)", "email": "banupriya.p@mahendra.tech"},
  "brindha": {"name": "Mrs. M. Brindha (AP/CSE)", "email": "brindha.m@mahendra.tech"},
  "deepa": {"name": "Mrs. G. Deepa (AP/CSE)", "email": "deepa.g@mahendra.tech"},
  "divyabharathi": {"name": "Ms. G. Divyabharathi (AP/CSE)", "email": "divyabharathi.g@mahendra.tech"},
  "divya": {"name": "Ms. G. Divyabharathi (AP/CSE)", "email": "divyabharathi.g@mahendra.tech"},
  "durairam": {"name": "Mr. R. Durairam (AP/CSE)", "email": "durairam.r@mahendra.tech"},
  "gokila": {"name": "Mrs. M. Gokila (AP/CSE)", "email": "gokila.m@mahendra.tech"},
  "jayasutha": {"name": "Mrs. P. Jayasutha (AP/CSE)", "email": "jayasutha.p@mahendra.tech"},
  "jeevadharshini": {"name": "Ms. R. Jeevadharshini (AP/CSE)", "email": "jeevadharshini.r@mahendra.tech"},
  "jeeva": {"name": "Ms. R. Jeevadharshini (AP/CSE)", "email": "jeevadharshini.r@mahendra.tech"},
  "jenifer": {"name": "Mrs. I. Jenifer (AP/CSE)", "email": "jenifer.i@mahendra.tech"},
  "krishnan": {"name": "Mr. C. Krishnan (AP/CSE)", "email": "krishnan.c@mahendra.tech"},
  "mayuri": {"name": "Mrs. C.B. Mayuri (AP/CSE)", "email": "mayuri.cb@mahendra.tech"},
  "meiyalagan": {"name": "Mr. K. Meiyalagan (AP/CSE)", "email": "meiyalagan.k@mahendra.tech"},
  "mohanasundaram": {"name": "Mr. A. Mohanasundaram (AP/CSE)", "email": "mohanasundaram.a@mahendra.tech"},
  "mohana": {"name": "Mr. A. Mohanasundaram (AP/CSE)", "email": "mohanasundaram.a@mahendra.tech"},
  "mythily": {"name": "Mrs. B. Mythily (AP/CSE)", "email": "mythily.b@mahendra.tech"},
  "parvathi": {"name": "Mrs. M. Parvathi (AP/CSE)", "email": "parvathi.m@mahendra.tech"},
  "poongodi": {"name": "Mrs. E. Poongodi (AP/CSE)", "email": "poongodi.e@mahendra.tech"},
  "ramya": {"name": "Ms. P. Ramya (AP/CSE)", "email": "ramya.p@mahendra.tech"},
  "sankar": {"name": "Mr. N. Sankar (AP/CSE)", "email": "sankar.n@mahendra.tech"},
  "sivadharshini": {"name": "Ms. M. Sivadharshini (AP/CSE)", "email": "sivadharshini.m@mahendra.tech"},
  "siva": {"name": "Ms. M. Sivadharshini (AP/CSE)", "email": "sivadharshini.m@mahendra.tech"},
  "sowmiya": {"name": "Mrs. R. Sowmiya (AP/CSE)", "email": "sowmiya.r@mahendra.tech"},
  "tamizharasan": {"name": "Mr. Tamizharasan (AP/CSE)", "email": "tamizharasan@mahendra.tech"},
  "tamizh": {"name": "Mr. Tamizharasan (AP/CSE)", "email": "tamizharasan@mahendra.tech"},
  "thangam": {"name": "Mrs. P. Thangam (AP/CSE)", "email": "thangam.p@mahendra.tech"},
  "vignesh": {"name": "Mr. M. Vignesh (AP/CSE)", "email": "vignesh.m@mahendra.tech"},
  "yaazhini": {"name": "Mrs. M.A. Yaazhini (AP/CSE)", "email": "yaazhini.ma@mahendra.tech"},
  "all_staff": {"name": "All 27 CSE Faculty Staff Members", "email": "csefaculty@mahendra.tech"},
  "all": {"name": "All 27 CSE Faculty Staff Members", "email": "csefaculty@mahendra.tech"},
  "admin": {"name": "System Admin", "email": "admin@mahendra.tech"}
}

# SMTP & Portal Configuration (Gmail Live Dispatch)
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "tk255399@gmail.com")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SENDER_NAME = os.getenv("SENDER_NAME", "Dr. J. Stanly Jayaprakash (HOD / CSE) - MIT Portal")
PORTAL_BASE_URL = os.getenv("PORTAL_BASE_URL", "http://localhost:3000")

# Primary verified test inbox (All assigned tasks and completion alerts route here for live testing)
PRIMARY_TEST_EMAIL = os.getenv("PRIMARY_TEST_EMAIL", os.getenv("SMTP_USERNAME", "tk255399@gmail.com"))


def get_staff_contact(staff_identifier: str) -> dict:
    """Find staff contact details by name or keyword from STAFF_CONTACT_DIRECTORY."""
    clean = staff_identifier.strip().lower()
    for key, info in STAFF_CONTACT_DIRECTORY.items():
        if key in clean or clean in key or info["name"].lower() in clean:
            return {
                "name": info["name"],
                "email": PRIMARY_TEST_EMAIL  # Routes to verified test email for live demonstration
            }
    # Clean display name if not in dictionary
    display = staff_identifier.strip()
    return {
        "name": display,
        "email": PRIMARY_TEST_EMAIL
    }


import threading
import json
from urllib.parse import quote

def send_real_email_notification(to_email: str, recipient_name: str, subject: str, body_html: str, body_text: str):
    """Sends a real email using SMTP / Gmail in a detached background thread to prevent any blocking."""
    username = (os.getenv("SMTP_USERNAME") or SMTP_USERNAME or "").strip()
    password = (os.getenv("SMTP_PASSWORD") or SMTP_PASSWORD or "").strip().replace(" ", "")
    server_host = (os.getenv("SMTP_SERVER") or SMTP_SERVER or "smtp.gmail.com").strip()
    server_port = int(os.getenv("SMTP_PORT") or SMTP_PORT or 587)
    target_email = (to_email or PRIMARY_TEST_EMAIL).strip()

    def _worker():
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = Header(subject, "utf-8")
            msg["From"] = f"{SENDER_NAME} <{username}>"
            msg["To"] = target_email

            msg.attach(MIMEText(body_text, "plain", "utf-8"))
            msg.attach(MIMEText(body_html, "html", "utf-8"))

            if username and password and password != "app_password_here":
                try:
                    with smtplib.SMTP(server_host, server_port, timeout=4) as server:
                        server.ehlo()
                        server.starttls()
                        server.ehlo()
                        server.login(username, password)
                        server.sendmail(username, [target_email], msg.as_string())
                        print(f"[Email Success 587] Sent email to {recipient_name} ({target_email})", flush=True)
                        return
                except Exception as e587:
                    try:
                        with smtplib.SMTP_SSL(server_host, 465, timeout=4) as server:
                            server.login(username, password)
                            server.sendmail(username, [target_email], msg.as_string())
                            print(f"[Email Success 465] Sent email to {recipient_name} ({target_email})", flush=True)
                            return
                    except Exception as e465:
                        print(f"[Email Error] Both 587 and 465 failed for {target_email}: {e465}", flush=True)
            else:
                print(f"[Email Demo Logged] Email ready for {recipient_name} ({target_email}): {subject}", flush=True)
        except Exception as err:
            print(f"[Email Error] Failed to send email to {target_email}: {err}", flush=True)

    threading.Thread(target=_worker, daemon=True).start()
    return True




def _phone_for_staff(staff_identifier: str) -> str:
    """Resolve the assigned faculty phone from STAFF_PHONE_DIRECTORY_JSON.

    Phone numbers are intentionally not hard-coded. Configure real faculty numbers
    in backend/.env using usernames or faculty names as keys.
    """
    try:
        directory = json.loads(os.getenv("STAFF_PHONE_DIRECTORY_JSON", "{}"))
    except Exception:
        directory = {}
    clean = (staff_identifier or "").strip().lower()
    clean_compact = "".join(ch for ch in clean if ch.isalnum())
    for key, value in directory.items():
        key_clean = str(key).strip().lower()
        key_compact = "".join(ch for ch in key_clean if ch.isalnum())
        if key_clean in clean or clean in key_clean or key_compact in clean_compact or clean_compact in key_compact:
            return "".join(ch for ch in str(value) if ch.isdigit() or ch == "+")
    return ""

def _twilio_enabled() -> bool:
    return all((
        os.getenv("TWILIO_ACCOUNT_SID", "").strip(),
        os.getenv("TWILIO_AUTH_TOKEN", "").strip(),
        os.getenv("TWILIO_SMS_FROM", "").strip()
    ))

def _twilio_post(path: str, data: dict) -> bool:
    """Send a Twilio REST request without adding another Python dependency."""
    import base64
    import urllib.request
    import urllib.parse
    sid = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
    token = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
    if not sid or not token:
        return False
    payload = urllib.parse.urlencode(data).encode("utf-8")
    request = urllib.request.Request(
        f"https://api.twilio.com/2010-04-01/Accounts/{sid}/{path}",
        data=payload,
        method="POST"
    )
    auth = base64.b64encode(f"{sid}:{token}".encode()).decode()
    request.add_header("Authorization", f"Basic {auth}")
    request.add_header("Content-Type", "application/x-www-form-urlencoded")
    try:
        with urllib.request.urlopen(request, timeout=8) as response:
            return 200 <= response.status < 300
    except Exception as exc:
        print(f"[Messaging Error] {exc}", flush=True)
        return False

def dispatch_direct_staff_messages(staff_target: str, message: str) -> dict:
    """Send real SMS/WhatsApp when Twilio is configured; otherwise return targeted compose links."""
    phone = _phone_for_staff(staff_target)
    if not phone:
        return {"phone_configured": False, "sms_sent": False, "whatsapp_sent": False}

    result = {"phone_configured": True, "sms_sent": False, "whatsapp_sent": False}
    if not _twilio_enabled():
        return result

    sid = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
    sms_from = os.getenv("TWILIO_SMS_FROM", "").strip()
    result["sms_sent"] = _twilio_post(
        f"Messages.json",
        {"To": phone, "From": sms_from, "Body": message}
    )

    whatsapp_from = os.getenv("TWILIO_WHATSAPP_FROM", "").strip()
    if whatsapp_from:
        if not whatsapp_from.startswith("whatsapp:"):
            whatsapp_from = f"whatsapp:{whatsapp_from}"
        to = phone if phone.startswith("whatsapp:") else f"whatsapp:{phone}"
        result["whatsapp_sent"] = _twilio_post(
            "Messages.json",
            {"To": to, "From": whatsapp_from, "Body": message}
        )
    return result

def build_task_message_links(staff_target: str, task_title: str, due_date: str = "Today", priority: str = "Medium") -> dict:
    portal_link = f"{PORTAL_BASE_URL.rstrip('/')}/tasks"
    message = (
        f"📌 HOD Task Assignment\n\nTask: {task_title}\n"
        f"Priority: {priority}\nDue: {due_date}\n\n"
        f"Open the MIT CSE ERP Portal: {portal_link}"
    )
    phone = _phone_for_staff(staff_target)
    wa_target = phone.lstrip('+') if phone else ""
    whatsapp_url = f"https://wa.me/{wa_target}?text={quote(message)}" if wa_target else f"https://wa.me/?text={quote(message)}"
    sms_url = f"sms:{phone}?body={quote(message)}" if phone else f"sms:?body={quote(message)}"
    return {"portal_link": portal_link, "whatsapp_url": whatsapp_url, "sms_url": sms_url, "phone_configured": bool(phone)}

def dispatch_task_assigned_alerts(staff_target: str, task_title: str, due_date: str = "Today", priority: str = "Medium"):
    """Dispatches Real Gmail notifications when HOD assigns a task."""
    contact = get_staff_contact(staff_target)
    links = build_task_message_links(staff_target, task_title, due_date, priority)
    portal_link = links["portal_link"]
    
    # Exact assignment timestamp
    assigned_time_str = datetime.now().strftime("%B %d, %Y at %I:%M %p")
    
    badge_color = "#198754" if priority == "Easy" else "#dc3545" if priority == "Hard" else "#fd7e14"
    priority_icon = "⚡" if priority == "Easy" else "🔥" if priority == "Hard" else "📚"
    
    recipient_display_name = contact.get('name') or staff_target
    
    subject = f"📌 HOD Assigned Task: \"{task_title}\" [{priority.upper()}] - Please Complete on Time"
    
    body_text = f"""Dear {recipient_display_name},

Dr. J. Stanly Jayaprakash (HOD / Professor) has assigned a new task to you on the MIT CSE ERP Portal:

Task: "{task_title}"
Priority: {priority} ({priority_icon})
Assigned Time: {assigned_time_str}

🔔 REMINDER FROM HOD:
"HOD has assigned a task to you. Please complete it on time."

Please click the link below to open the portal and complete it:
{portal_link}

Regards,
Dr. J. Stanly Jayaprakash (HOD / CSE)
Department of Computer Science & Engineering
Mahendra Institute of Technology"""

    body_html = f"""
    <html>
      <body style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; background-color: #f4f7fa; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; padding: 24px; background-color: #ffffff; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
          <div style="background-color: #0b132b; color: #ffffff; padding: 16px 20px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
            <h2 style="margin: 0; font-size: 20px;">📌 HOD Task Assignment Alert</h2>
            <p style="margin: 4px 0 0; font-size: 13px; color: #91a7ff;">Mahendra Institute of Technology • Dept. of Computer Science & Engineering</p>
          </div>
          
          <p>Dear <strong>{recipient_display_name}</strong>,</p>
          
          <div style="background-color: #e8f4fd; border-left: 5px solid #0d6efd; padding: 14px 18px; border-radius: 6px; margin: 16px 0;">
            <p style="margin: 0; font-size: 15px; color: #084298; font-weight: bold;">
              🔔 HOD has assigned a task to you. Please complete it on time.
            </p>
          </div>
          
          <p><strong>Dr. J. Stanly Jayaprakash (HOD / Professor)</strong> has assigned the following task to you on the MIT CSE Portal:</p>
          
          <div style="background-color: #f8f9fa; border-left: 5px solid {badge_color}; padding: 16px 20px; margin: 18px 0; border-radius: 6px;">
            <h3 style="margin: 0 0 8px; color: #0b132b; font-size: 17px;">"{task_title}"</h3>
            <p style="margin: 0; font-size: 13px; color: #555;">
              <strong>Priority:</strong> <span style="background-color: {badge_color}; color: #fff; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: bold;">{priority_icon} {priority.upper()}</span>
              &nbsp;|&nbsp; 🕒 <strong>Assigned Time:</strong> {assigned_time_str}
            </p>
          </div>
          
          <p>Please click the button below to review and manage this task directly in your personal todo list:</p>
          
          <div style="text-align: center; margin: 26px 0;">
            <a href="{portal_link}" style="background-color: #0b132b; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 50px; font-weight: bold; display: inline-block; box-shadow: 0 4px 12px rgba(11, 19, 43, 0.3);">
              👉 Open Task in CSE Portal
            </a>
          </div>
          
          <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
          <p style="font-size: 12px; color: #888; text-align: center; margin: 0;">
            Mahendra Institute of Technology • Salem - Thiruchengode Highway, Namakkal DT, Tamil Nadu<br />
            HOD Contact: <a href="mailto:hod.cse@mahendra.tech" style="color: #0d6efd; text-decoration: none;">hod.cse@mahendra.tech</a>
          </p>
        </div>
      </body>
    </html>
    """

    # Send directly to the assigned faculty when real phone/provider settings exist.
    dispatch_direct_staff_messages(
        staff_target,
        f"📌 HOD Task Assignment\n\nTask: {task_title}\nPriority: {priority}\nDue: {due_date}\n\nOpen the MIT CSE ERP Portal: {portal_link}"
    )

    send_real_email_notification(contact['email'], recipient_display_name, subject, body_html, body_text)


def dispatch_task_completed_alerts(staff_name: str, task_title: str):
    """Dispatches Real Gmail alert to HOD when staff completes a task."""
    hod_contact = get_staff_contact("hod")
    
    subject = f"✅ Task Completed by {staff_name}: \"{task_title}\""
    
    body_text = f"""Dear Dr. J. Stanly Jayaprakash (HOD),

Staff member {staff_name} has completed the assigned task:

Task Title: "{task_title}"
Status: Completed

Log in to review: http://localhost:3000/tasks

Regards,
MIT CSE Task Management System"""

    body_html = f"""
    <html>
      <body style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
        <div style="max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; padding: 24px; background-color: #ffffff;">
          <div style="background-color: #198754; color: #ffffff; padding: 16px 20px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
            <h2 style="margin: 0; font-size: 20px;">✅ Task Completed Alert</h2>
            <p style="margin: 4px 0 0; font-size: 13px; color: #d1e7dd;">Department of Computer Science & Engineering</p>
          </div>
          
          <p>Dear <strong>Dr. J. Stanly Jayaprakash (HOD)</strong>,</p>
          <p>Faculty member <strong>{staff_name}</strong> has marked the following task as <strong>Completed</strong>:</p>
          
          <div style="background-color: #f8f9fa; border-left: 4px solid #198754; padding: 14px 18px; margin: 18px 0; border-radius: 6px;">
            <h3 style="margin: 0 0 6px; color: #0b132b; font-size: 16px;">"{task_title}"</h3>
            <p style="margin: 0; font-size: 13px; color: #198754;">✔ <strong>Status:</strong> Completed & Verified</p>
          </div>
          
          <div style="text-align: center; margin: 24px 0;">
            <a href="http://localhost:3000/tasks" style="background-color: #0b132b; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 50px; font-weight: bold; display: inline-block;">
              📋 View Jira Board
            </a>
          </div>
        </div>
      </body>
    </html>
    """

    send_real_email_notification(hod_contact['email'], hod_contact['name'], subject, body_html, body_text)
