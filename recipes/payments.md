<!-- Made from the platform's skill shipholm-payments (skills/shipholm-payments/SKILL.md in the shipholm repository)
     by scripts/sync-recipes.mjs – change it there, then run the script. -->
# Let the app take a payment

With Stripe (stripe.com). Two ways – pick the first one that fits.

## A fixed price: a payment link (no code)

The user creates a **Payment Link** in their Stripe dashboard and gives you its address. Put it on
a button. Nothing secret, nothing on the server:

```jsx
<a className="buy" href="https://buy.stripe.com/…">Buy – 5 €</a>
```

## An amount the app decides: Checkout

**Secrets:** `STRIPE_SECRET_KEY` (starts with `sk_test_`
while trying it out, `sk_live_` for real money).

**The app must work without the key**: show the page a buyer would land on, clearly marked as an
example, and say which secret is missing.

In `server.js` – the server asks Stripe for a checkout page and sends the browser there; back on
the app, the server asks Stripe whether it was paid (never trust the browser about that):

```js
async function stripe(method, path, form) {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form ? new URLSearchParams(form) : undefined,
    signal: AbortSignal.timeout(20_000),
  });
  const data = await res.json();
  if (!res.ok) throw fail(502, data.error?.message || `Stripe answered ${res.status}`);
  return data;
}

route('POST', '/api/checkout', async ({ body, req }) => {
  const origin = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
  if (!process.env.STRIPE_SECRET_KEY) return { example: true, url: `${origin}/?paid=example` };
  const session = await stripe('POST', '/checkout/sessions', {
    mode: 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': '500', // in cents – decide it here, never take it from the browser
    'line_items[0][price_data][product_data][name]': String(body.what || 'Order').slice(0, 100),
    success_url: `${origin}/?session={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/`,
  });
  return { example: false, url: session.url };
});

route('GET', '/api/paid', async ({ query }) => {
  if (!process.env.STRIPE_SECRET_KEY) return { example: true, paid: false };
  const session = await stripe('GET', `/checkout/sessions/${encodeURIComponent(String(query.session || ''))}`);
  return { example: false, paid: session.payment_status === 'paid' };
});
```

In the frontend: the button posts to `api/checkout` and goes to the `url` it gets; on load, if
the address has `?session=…`, ask `api/paid?session=…` and show the thanks only when `paid` is
true. Record the order in the database when `paid` is first seen, keyed by the session id, so a
reload does not count it twice.

This is enough for a simple sale. Subscriptions, refunds and being told about a payment when the
buyer never comes back to the page need Stripe's webhooks – say so if the user asks for those.

The examples use the helpers of the Studio template's `server.js` (`route`, `fail`, and `db` –
SQLite on the app's `/data` disk, see `shipholm-sqlite-app`); in a server of your own the same
calls go into your own handlers. It needs an app with a server: a static site has no place for a key.

## Secrets – where the key goes
The key is the user's, never in the code, never in the browser, never in the chat.
- **In Shipholm Studio:** the user adds it under the key icon (a name and a value); the app's
  server reads `process.env.NAME`.
- **With an agent on the API:** ask the user to set it with `set_env(name="NAME", value=..., app="<app>",
  secret=true)` – stored encrypted – or let them do it in the portal (the app's Variables tab).
