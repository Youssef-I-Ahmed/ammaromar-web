import { Resend } from 'resend';

/**
 * Contact form endpoint. The form on /contact posts here.
 * Set these in Vercel (Project → Settings → Environment Variables):
 *   RESEND_API_KEY      API key from resend.com
 *   CONTACT_TO_EMAIL    optional: where enquiries go (default Connect@ammaromar.com; comma-separate several)
 *   CONTACT_FROM_EMAIL  a sender on a domain verified in Resend, e.g. "Website <hello@ammaromar.com>"
 */
const DEFAULT_TO = 'Connect@ammaromar.com';
const FIELDS = ['name', 'email', 'phone', 'company', 'interest', 'message'] as const;
const LIMITS: Record<(typeof FIELDS)[number], number> = {
  name: 120,
  email: 200,
  phone: 40,
  company: 160,
  interest: 300,
  message: 5000,
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ error: 'Invalid form data' }, { status: 400 });
  }

  // Honeypot: bots fill the hidden "website" field. Pretend it worked.
  if (String(form.get('website') || '').trim()) return Response.json({ ok: true });

  const data = Object.fromEntries(
    FIELDS.map((k) => [
      k,
      String(form.get(k) || '')
        .trim()
        .slice(0, LIMITS[k]),
    ]),
  ) as Record<(typeof FIELDS)[number], string>;

  if (!data.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return Response.json({ error: 'Name and a valid email are required' }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || DEFAULT_TO;
  const from = process.env.CONTACT_FROM_EMAIL || 'Website <onboarding@resend.dev>';
  if (!key) {
    console.error('[contact] RESEND_API_KEY is not set');
    return Response.json({ error: 'Email is not configured' }, { status: 500 });
  }

  const rows = FIELDS.filter((k) => data[k])
    .map(
      (k) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top">${k}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(data[k])}</td></tr>`,
    )
    .join('');

  const { error } = await new Resend(key).emails.send({
    from,
    to: to.split(',').map((s) => s.trim()),
    replyTo: data.email,
    subject: `Website enquiry from ${data.name}`,
    html: `<h2 style="font-family:sans-serif">New message from ammaromar.com</h2><table style="font-family:sans-serif;font-size:14px">${rows}</table>`,
    text: FIELDS.filter((k) => data[k])
      .map((k) => `${k}: ${data[k]}`)
      .join('\n'),
  });

  if (error) {
    console.error('[contact] Resend error', error);
    return Response.json({ error: 'Could not send' }, { status: 502 });
  }
  return Response.json({ ok: true });
}
