/**
 * Infinity Study Hub - real email delivery.
 *
 * Providers (first one configured wins):
 *   1. Resend      -> RESEND_API_KEY   (+ MAIL_FROM)
 *   2. Gmail       -> GMAIL_USER + GMAIL_APP_PASSWORD            (easiest: no domain needed, free)
 *   3. SMTP        -> SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS (+ MAIL_FROM)   e.g. Brevo, Zoho, Outlook
 *
 * IMPORTANT: sendMail() NEVER pretends. It returns { ok:false, reason } when nothing was delivered,
 * so callers can show an honest error instead of a fake "sent successfully".
 */

export interface MailAttachment {
  filename: string;
  /** base64 string (no data: prefix) */
  contentBase64: string;
  contentType?: string;
}

export interface MailInput {
  to: string | string[];
  cc?: string | string[];
  subject: string;
  html: string;
  text?: string;
  attachments?: MailAttachment[];
  replyTo?: string;
}

export interface MailResult {
  ok: boolean;
  provider: 'resend' | 'smtp' | 'none';
  id?: string;
  reason?: 'EMAIL_NOT_CONFIGURED' | 'PROVIDER_REJECTED' | 'NETWORK_ERROR' | 'INVALID_RECIPIENT';
  detail?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function list(v?: string | string[]): string[] {
  if (!v) return [];
  return (Array.isArray(v) ? v : [v])
    .flatMap((s) => String(s).split(','))
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Resolve SMTP settings from either the Gmail shortcut or the generic SMTP_* variables. */
function smtpSettings(): { host: string; port: number; user: string; pass: string } | null {
  const env = process.env;
  const clean = (v?: string) => String(v ?? '').trim();
  if (clean(env.GMAIL_USER) && clean(env.GMAIL_APP_PASSWORD)) {
    return {
      host: 'smtp.gmail.com',
      port: 465,
      user: clean(env.GMAIL_USER),
      // Google shows app passwords as "abcd efgh ijkl mnop" - the spaces are not part of the password.
      pass: clean(env.GMAIL_APP_PASSWORD).replace(/\s+/g, ''),
    };
  }
  if (clean(env.SMTP_HOST) && clean(env.SMTP_USER) && clean(env.SMTP_PASS)) {
    return { host: clean(env.SMTP_HOST), port: Number(env.SMTP_PORT || 587), user: clean(env.SMTP_USER), pass: clean(env.SMTP_PASS) };
  }
  return null;
}

/** Turn a raw nodemailer error into something a non-developer can act on. */
function explainSmtpError(err: any): string {
  const code = String(err?.code || '');
  const msg = String(err?.message || err || '');
  if (code === 'EAUTH' || /Invalid login|Username and Password not accepted|535/i.test(msg)) {
    return 'The mail server rejected the username or password. For Gmail, turn on 2-Step Verification and use a 16-character App Password (not your normal password).';
  }
  if (code === 'ECONNECTION' || code === 'ETIMEDOUT' || code === 'ESOCKET' || code === 'ENOTFOUND') {
    return 'Could not reach the mail server. Check SMTP_HOST / SMTP_PORT, and that the host allows outgoing SMTP.';
  }
  if (/Cannot find (module|package)/i.test(msg) || code === 'ERR_MODULE_NOT_FOUND' || code === 'MODULE_NOT_FOUND') {
    return 'The "nodemailer" package is not installed. Run: npm install';
  }
  return msg;
}

export function getMailStatus() {
  const resend = Boolean(process.env.RESEND_API_KEY);
  const smtp = smtpSettings();
  return {
    configured: resend || Boolean(smtp),
    provider: resend ? 'resend' : smtp ? 'smtp' : 'none',
    from:
      process.env.MAIL_FROM ||
      (resend ? 'Infinity Study Hub <onboarding@resend.dev>' : smtp ? `Infinity Study Hub <${smtp.user}>` : ''),
  } as const;
}

export async function sendMail(input: MailInput): Promise<MailResult> {
  const to = list(input.to);
  const cc = list(input.cc);
  if (to.length === 0 || to.some((e) => !EMAIL_RE.test(e)) || cc.some((e) => !EMAIL_RE.test(e))) {
    return { ok: false, provider: 'none', reason: 'INVALID_RECIPIENT', detail: 'Invalid or missing recipient email.' };
  }

  const status = getMailStatus();
  if (!status.configured) {
    console.warn('[Mail] No email provider configured. Set GMAIL_USER + GMAIL_APP_PASSWORD (easiest), or RESEND_API_KEY, or SMTP_HOST/SMTP_USER/SMTP_PASS. Nothing was sent.');
    return { ok: false, provider: 'none', reason: 'EMAIL_NOT_CONFIGURED', detail: 'Email is not configured on the server.' };
  }

  if (status.provider === 'resend') {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: status.from,
          to,
          cc: cc.length ? cc : undefined,
          subject: input.subject,
          html: input.html,
          text: input.text,
          reply_to: input.replyTo,
          attachments: input.attachments?.map((a) => ({ filename: a.filename, content: a.contentBase64 })),
        }),
      });
      const body: any = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        console.error('[Mail] Resend rejected the message:', resp.status, JSON.stringify(body).slice(0, 300));
        return {
          ok: false,
          provider: 'resend',
          reason: 'PROVIDER_REJECTED',
          detail: body?.message || `Resend returned HTTP ${resp.status}`,
        };
      }
      return { ok: true, provider: 'resend', id: body?.id };
    } catch (err: any) {
      console.error('[Mail] Resend network error:', err?.message || err);
      return { ok: false, provider: 'resend', reason: 'NETWORK_ERROR', detail: String(err?.message || err) };
    }
  }

  // SMTP (nodemailer is loaded lazily so the server still boots if it is not installed)
  try {
    const nodemailer: any = await import('nodemailer' as any).then((m: any) => m.default || m);
    const cfg = smtpSettings()!;
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: { user: cfg.user, pass: cfg.pass },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
    });
    const info = await transporter.sendMail({
      from: status.from,
      to,
      cc: cc.length ? cc : undefined,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: input.replyTo,
      attachments: input.attachments?.map((a) => ({
        filename: a.filename,
        content: Buffer.from(a.contentBase64, 'base64'),
        contentType: a.contentType,
      })),
    });
    return { ok: true, provider: 'smtp', id: info?.messageId };
  } catch (err: any) {
    console.error('[Mail] SMTP error:', err?.code || '', err?.message || err);
    return { ok: false, provider: 'smtp', reason: 'PROVIDER_REJECTED', detail: explainSmtpError(err) };
  }
}

export function escapeHtml(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Shared branded wrapper for every email we send. */
export function wrapEmail(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#0b1020;font-family:Segoe UI,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0b1020;padding:24px 0;"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#12182f;border-radius:16px;overflow:hidden;border:1px solid #26305a;">
<tr><td style="padding:22px 28px;background:linear-gradient(135deg,#6d28d9,#0891b2);color:#fff;">
<div style="font-size:12px;letter-spacing:2px;opacity:.85;">INFINITY STUDY HUB ♾️</div>
<div style="font-size:22px;font-weight:700;margin-top:4px;">${escapeHtml(title)}</div></td></tr>
<tr><td style="padding:24px 28px;color:#dbe4ff;font-size:15px;line-height:1.6;">${bodyHtml}</td></tr>
<tr><td style="padding:16px 28px;color:#7f8bb5;font-size:12px;border-top:1px solid #26305a;">
You are receiving this because this email was registered as a parent/guardian contact on Infinity Study Hub.</td></tr>
</table></td></tr></table></body></html>`;
}
