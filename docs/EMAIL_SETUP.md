# Making email work (OTP codes + parent reports)

The message **"SMTP settings should be there"** / **"Email is not set up on this server yet"** means the server
has no mail account to send from. That is a settings problem, not a bug: a website cannot send email without
credentials for some mail service. Pick **one** option, add the variables, and restart the server.

Where to add them:
- **Running locally:** put them in `.env.local` (copy `.env.example`), then `npm run dev`.
- **Google AI Studio / Cloud Run:** add each one in the **Secrets** panel (name = variable name), then redeploy.

## Option A: Gmail (about 3 minutes, free)

1. Use any Gmail account (a new one just for the app is best).
2. Turn on **2-Step Verification**: https://myaccount.google.com/security
3. Create an **App Password**: https://myaccount.google.com/apppasswords  -> name it "Infinity Study Hub".
   Google shows 16 letters like `abcd efgh ijkl mnop`.
4. Set:
   ```
   GMAIL_USER=yourname@gmail.com
   GMAIL_APP_PASSWORD=abcd efgh ijkl mnop
   ```
5. Restart. Press **Verify with OTP** on the sign-up form: the email arrives in seconds.

Do **not** use your normal Gmail password. Google rejects it, and the app will tell you so.
Gmail allows roughly 500 emails a day, which is plenty for a demo or a school.

## Option B: Resend
Create a key at resend.com. To email *anyone* you must verify a domain; otherwise Resend only delivers to your own address.
```
RESEND_API_KEY=re_xxxxxxxx
MAIL_FROM=Infinity Study Hub <hello@yourdomain.com>
```

## Option C: Any SMTP provider (Brevo, Zoho, Outlook...)
```
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
MAIL_FROM=Infinity Study Hub <you@example.com>
```

## Demo / judging with no mail account
Set `DEMO_MODE=true`. OTP codes then appear on screen, labelled "Demo mode", instead of being emailed.
Weekly parent reports still need a real mail option, since they have to leave the server.
Turn `DEMO_MODE` off for real use. As soon as a mail option above is configured, real email is used automatically.

## Check it works
`GET /api/public-config` returns `"mailConfigured": true` when the server sees a mail option.
If sending fails, the on-screen message now says why (wrong password, cannot reach server, package missing).
