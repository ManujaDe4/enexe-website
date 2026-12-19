// Shared handler for the contact and support forms (Cloudflare Worker).
//
// Settings (Cloudflare dashboard > Workers & Pages > enexe-website > Settings > Variables and secrets):
//   TURNSTILE_SECRET   secret   Turnstile secret key
//   RESEND_API_KEY     secret   API key for the email provider (resend.com)
//   FORM_TO            text     inbox that receives contact messages, e.g. info@enexepl.com
//   SUPPORT_TO         text     inbox that receives support requests (falls back to FORM_TO)
//   FORM_FROM          text     sender on a verified domain, e.g. "Enexe website <web@enexepl.com>"
// Nothing is stored: each submission is checked, then sent as one email.

const MAX = { name: 120, organisation: 160, email: 200, phone: 40, topic: 80, equipment: 60, priority: 60, message: 5000 };
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE = /^[+\d][\d\s-]{6,}$/;

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function verifyTurnstile(env, token, ip) {
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const out = await res.json();
    return out.success === true;
  } catch (e) {
    console.error(`turnstile check failed: ${e.message}`);
    return false; // fail closed
  }
}

async function sendEmail(env, { to, subject, text, html, replyTo }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.FORM_FROM, to: [to], subject, text, html, reply_to: replyTo }),
  });
  if (!res.ok) throw new Error(`email provider answered ${res.status}`);
}

function ticketNo() {
  const d = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const r = crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(6, '0').slice(-6);
  return `ENX-${d}-${r}`;
}

// kind: 'contact' or 'support'
export async function handleForm({ request, env }, kind) {
  const type = request.headers.get('Content-Type') || '';
  if (!type.includes('multipart/form-data') && !type.includes('application/x-www-form-urlencoded')) return json(415, { error: 'Unsupported form encoding.' });
  if (Number(request.headers.get('Content-Length') || 0) > 32000) return json(413, { error: 'The message is too long.' });
  if (!env.TURNSTILE_SECRET || !env.RESEND_API_KEY || !env.FORM_FROM || !env.FORM_TO) return json(503, { error: 'Form sending is not set up yet.' });

  let form;
  try { form = await request.formData(); } catch { return json(400, { error: 'The form could not be read.' }); }
  // bots that fill the hidden field get a normal-looking answer and nothing is sent
  if (clean(form.get('website'), 200)) return json(200, { ok: true });

  const f = {};
  for (const k of Object.keys(MAX)) f[k] = clean(form.get(k), MAX[k]);
  const errors = {};
  if (kind === 'contact' && !f.name) errors.name = 'Name is required.';
  if (kind === 'support' && !f.organisation) errors.organisation = 'Organisation is required.';
  if (!EMAIL.test(f.email)) errors.email = 'Enter a valid email address.';
  if (f.phone && !PHONE.test(f.phone)) errors.phone = 'Enter a valid phone number.';
  if (f.message.length < 10) errors.message = 'Please write 10 characters or more.';
  if (Object.keys(errors).length) return json(422, { error: 'Please check the form.', errors });

  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (!(await verifyTurnstile(env, clean(form.get('cf-turnstile-response'), 2048), ip))) return json(403, { error: 'The spam check failed. Please try again.' });

  const ticket = kind === 'support' ? ticketNo() : undefined;
  const rows = kind === 'contact'
    ? [['Name', f.name], ['Email', f.email], ['Phone', f.phone || '-'], ['Topic', f.topic || '-']]
    : [['Ticket', ticket], ['Organisation', f.organisation], ['Email', f.email], ['Equipment', f.equipment || '-'], ['Priority', f.priority || '-']];
  const subject = kind === 'contact'
    ? `Website enquiry: ${f.topic || 'General'} from ${f.name}`
    : `Support request ${ticket}: ${f.priority || 'Normal'} priority, ${f.organisation}`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\n${f.message}\n`;
  const html = `<table cellpadding="4">${rows.map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v)}</td></tr>`).join('')}</table><p style="white-space:pre-wrap">${esc(f.message)}</p>`;

  try {
    await sendEmail(env, { to: kind === 'support' ? (env.SUPPORT_TO || env.FORM_TO) : env.FORM_TO, subject: subject.replace(/[\r\n]+/g, ' '), text, html, replyTo: f.email });
  } catch (e) {
    console.error(`${kind} form: ${e.message}`);
    return json(502, { error: 'The message could not be sent.' });
  }
  return json(200, ticket ? { ok: true, ticket } : { ok: true });
}
