<!-- Made from the platform's skill shipholm-ai (skills/shipholm-ai/SKILL.md in the shipholm repository)
     by scripts/sync-recipes.mjs – change it there, then run the script. -->
# Give the app AI

For answers, summaries, feedback, grading, chat – anything a language model writes. The app's
server calls the model; the key never reaches the browser. **Shipholm provides it**: be bold, build
apps that use AI.

## Turn it on – no key needed
When the app you build uses AI, turn on **AI from Shipholm** for it yourself:

```
enable_ai(app="<app>")
```

The app restarts with three variables, and the code below reads them:
- `OPENAI_API_KEY` – a key of the app's own at Shipholm's AI provider (secret)
- `OPENAI_BASE_URL` – `https://api.garageai.eu/v1`
- `OPENAI_MODEL` – `garageai/auto` (Shipholm decides what is in it)

Then tell the user: **"The app has AI from Shipholm – it is on."** Never ask the user for an API
key, never write "add OPENAI_API_KEY" in the app or the chat. `app_ai(app)` says whether it is
on and what the app used today.

**What it costs:** the app's AI use is counted in the account's daily **Ship credits** – the same
credits building in Studio uses. When they are used up for the day, the app's calls get **HTTP 402**
until midnight UTC; the worst that happens is that the day's credits are gone.

**Another model:** `enable_ai(app=…, model="garage/<garage>/<model>")` pins a named model – for a
school or children's app a Swedish garage model, and promise users only what that model keeps.

**The owner's own endpoint:** the owner can turn Shipholm's off in the portal (the app's Settings)
or with `disable_ai(app=…)`, and then set their own `OPENAI_API_KEY`, `OPENAI_BASE_URL` and
`OPENAI_MODEL` (any OpenAI-compatible service). The code does not change. While Shipholm's is on,
those three variables are Shipholm's and cannot be set by hand.

## Handle what the model answers
- **402** (`budget_exceeded`): the day's credits are used – say the AI is back tomorrow and keep the
  rest of the app working. Never retry.
- **503**: the model's machine is busy or away – wait what `Retry-After` says (at most a few
  seconds) and try **once** more, then say "try again in a minute".
- **401**: the key was turned off or replaced – log it; the app goes on with example answers.
- A model that thinks before it answers needs room: send `max_tokens` of 1500 or more.
- **No key at all** (AI turned off): answer with clearly marked example text, so the app still
  works – never tell the app's visitors to add a key.

In `server.js`:

```js
async function askModel(system, user) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { example: true, text: 'This is an example answer – the AI is turned off.' };

  const res = await fetch(`${process.env.OPENAI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL,
      max_tokens: 1500,
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    }),
    signal: AbortSignal.timeout(60_000),
  });

  if (res.status === 402) return { example: true, text: 'The AI has done enough for today – it is back tomorrow.' };
  if (!res.ok) throw fail(502, `the AI service answered ${res.status}`);
  return { example: false, text: (await res.json()).choices[0].message.content };
}

route('POST', '/api/ask', async ({ body }) => {
  const question = String(body.question || '').trim().slice(0, 4000);
  if (!question) throw fail(400, 'question is required');
  return askModel('You are a helpful assistant. Answer briefly.', question);
});
```

In the frontend: show `text`, and when `example` is true show a small "Example answer" mark next
to it. Limit how much one visitor can ask (a count per day in the database) – every call uses the
owner's credits.

The examples use the helpers of the Studio template's `server.js` (`route`, `fail`, and `db` –
SQLite on the app's `/data` disk, see `shipholm-sqlite-app`); in a server of your own the same
calls go into your own handlers. It needs an app with a server: a static site has no place for a
key – see "Apps without a server" below.

## Apps without a server (a static site, a children's game)
A static app has no place to keep a key – so the platform keeps it. Shipholm turns it on for the app
(`enable_web_ai`, set up by Shipholm for now – ask): the owner's **instruction to the model** (e.g.
"You are Kotten and tell short, kind stories for 5–7-year-olds, in Swedish, at most four
sentences"), a named model, the longest answer and a number of calls per visitor and day. Then
the page calls the platform directly – no key anywhere in the app:

```js
async function askAI(input) {
  try {
    const res = await fetch(`https://api.shipholm.com/ai/${APP_NAME}`, {   // APP_NAME: the app's name on Shipholm
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input }),   // or { messages: [{ role: 'user' | 'assistant', content }] } for a short dialogue
      signal: AbortSignal.timeout(60_000),
    });
    const body = await res.json();
    if (res.ok) return { text: body.text };
    if (res.status === 429) return { fallback: true, text: body.error };   // the day's AI is used up: say so kindly
    return { fallback: true };
  } catch {
    return { fallback: true };   // offline or the AI is away
  }
}
```

- **The instruction is the owner's**: the page sends only what the visitor did (a choice, a short
  text). A message with role `system` is refused – the app cannot be turned into a free chatbot.
- **Only from the app's own addresses** (`<app>.shipholm.dev`, its aliases and domains); a
  preview on another address gets 403.
- **Limits**: at most 12 messages and 4000 characters a call; per visitor and day as set; the
  account's Ship credits (one pot with Studio) and the key's own daily limit. 429 says which
  (`reason`: `visitor`, `credits` or `limit`) – never retry, show the app's own content instead.
- **Always keep the app's own content as the fallback** – a children's game must work offline and
  when the day's AI is used up (ready-made stories in the app, the AI's a bonus).
- Children's apps: the child only chooses (buttons), never types – nothing about the child leaves
  the tablet but the choice. `garageai/auto` is fine: Shipholm keeps it on Swedish machines.

## The app's model is not the builder's model
This is AI **built into the app**: the app's users type into it at runtime. It is not the model of
the agent building the app (Studio's own, or the parent's own agent). Both may be `garageai/auto`;
they are counted in the same Ship credits.

## Other secrets
Keys for other services (payments, mail, maps) are the user's: never in the code, never in the
browser, never in the chat.
- **In Shipholm Studio:** the user adds them under the key icon (a name and a value); the app's
  server reads `process.env.NAME`.
- **With an agent on the API:** ask the user to set it with `set_env(name="NAME", value=..., app="<app>",
  secret=true)` – stored encrypted – or let them do it in the portal (the app's Variables tab).
