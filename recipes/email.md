<!-- Made from the platform's skill shipholm-email (skills/shipholm-email/SKILL.md in the shipholm repository)
     by scripts/sync-recipes.mjs – change it there, then run the script. -->
# Let the app send e-mail

For a confirmation, a notification to the owner, a contact form. The app's server sends through
Resend (resend.com); the key never reaches the browser.

**Secrets:** `RESEND_API_KEY` and `MAIL_FROM` – the sender,
e.g. `Shop <hello@their-domain.com>`. The domain must be verified at Resend; until it is, Resend's
test sender `onboarding@resend.dev` only delivers to the account's own address.

**The app must work without the key**: do everything else, skip the sending, and say so.

In `server.js`:

```js
db.exec('create table if not exists messages (id integer primary key, email text not null, text text not null, created text not null default current_timestamp)');

async function sendMail(to, subject, text) {
  const key = process.env.RESEND_API_KEY;

  if (!key) {
    console.log(`(no RESEND_API_KEY: would have mailed ${to}: ${subject})`);
    return { sent: false, example: true };
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.MAIL_FROM || 'onboarding@resend.dev', to, subject, text }),
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) throw fail(502, `the mail service answered ${res.status}`);
  return { sent: true, example: false };
}

route('POST', '/api/contact', async ({ body }) => {
  const message = String(body.message || '').trim().slice(0, 4000);
  const from = String(body.email || '').trim().slice(0, 200);
  if (!message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(from)) throw fail(400, 'a message and an e-mail address are required');
  db.prepare('insert into messages (email, text) values (?, ?)').run(from, message); // keep it, whatever happens to the mail
  return sendMail(process.env.MAIL_TO || process.env.MAIL_FROM || from, `Message from ${from}`, message);
});
```

Never send to an address a visitor types without a limit: a form that mails anyone is a spam
tool. Mail the owner (a fixed `MAIL_TO`), or only the address that has just been confirmed.

The examples use the helpers of the Studio template's `server.js` (`route`, `fail`, and `db` –
SQLite on the app's `/data` disk, see `shipholm-sqlite-app`); in a server of your own the same
calls go into your own handlers. It needs an app with a server: a static site has no place for a key.

## Secrets – where the key goes
The key is the user's, never in the code, never in the browser, never in the chat.
- **In Shipholm Studio:** the user adds it under the key icon (a name and a value); the app's
  server reads `process.env.NAME`.
- **With an agent on the API:** ask the user to set it with `set_env(name="NAME", value=..., app="<app>",
  secret=true)` – stored encrypted – or let them do it in the portal (the app's Variables tab).
