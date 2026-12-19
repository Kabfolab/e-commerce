import resend
from django.conf import settings

resend.api_key = settings.RESEND_API_KEY

def send_email(to_email, subject, html):
    if not to_email:
        return
    try:
        resend.Emails.send({
            "from": settings.DEFAULT_FROM_EMAIL,
            "to": [to_email],
            "subject": subject,
            "html": html,
        })
    except Exception as e:
        print("Email error:", e)
