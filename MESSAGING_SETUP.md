# HOD → Faculty SMS + WhatsApp

The HOD task assignment flow now targets the selected faculty member. After the task is created, the system resolves that faculty's phone number and creates targeted WhatsApp and SMS links containing the portal task URL.

## Browser composer

Set real faculty numbers in `backend/.env` using `STAFF_PHONE_DIRECTORY_JSON`. The HOD assignment flow then opens the selected faculty's WhatsApp and SMS composers. Browser popup blockers can prevent automatic tabs; the same targeted links remain in Notification History.

Example:

```text
STAFF_PHONE_DIRECTORY_JSON={"anitha":"+91XXXXXXXXXX","aruna":"+91XXXXXXXXXX"}
```

## Automatic sending

A browser cannot silently send SMS or WhatsApp messages. For true server-side delivery, configure a provider such as Twilio:

```text
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_SMS_FROM=+1XXXXXXXXXX
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

Use real faculty phone numbers and an approved WhatsApp sender/template as required by the provider. No real phone numbers or credentials are committed to this project.

## Student marks

Faculty marks saved through `/api/v1/assessments/class-marks` are exposed to the logged-in student through `/api/v1/assessments/my-marks`. The Student Dashboard shows Subject, Assessment, Mark, Maximum, Percentage and Remarks and refreshes the marks every 10 seconds.
