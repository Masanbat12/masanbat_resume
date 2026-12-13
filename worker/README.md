# Visit alerts (Cloudflare Worker → Telegram)

This Worker receives the anonymous beacons that `app.js` sends and posts a short Telegram message, such as:

```
New visit: linkedin | IL / Tel Aviv (approx.) | mobile | he
Visit ended: linkedin | IL / Tel Aviv (approx.) | mobile | he
Viewed: hero, stack, projects
CV downloaded
```

The page stays fully static. Tracking is off until you finish these steps and set `TRACK_ENDPOINT` in `app.js`.

## Setup (about 10 minutes, done by you)

1. **Create a Telegram bot.** In Telegram, open `@BotFather`, send `/newbot` and keep the token it gives you. Do not paste it anywhere public.
2. **Get your chat id.** Send any message to your new bot, then open `https://api.telegram.org/bot<TOKEN>/getUpdates` in your browser and copy `chat.id`.
3. **Deploy the Worker** (needs a free Cloudflare account):
   ```
   cd worker
   npx wrangler login
   npx wrangler secret put TELEGRAM_BOT_TOKEN
   npx wrangler secret put TELEGRAM_CHAT_ID
   npx wrangler deploy
   ```
   Wrangler prints a URL like `https://portfolio-visits.<your-subdomain>.workers.dev`.
4. **Turn tracking on.** Put that URL in `TRACK_ENDPOINT` at the top of `app.js`, commit and push.
5. **Test it.** Open `https://masanbat12.github.io/masanbat_resume/?ref=test` on your phone, scroll, then switch tabs. You should get two alerts.

## What is and isn't collected

- Collected: event type, `?ref=` and UTM values, the referring site's hostname, device type, page language, sections viewed, and whether the CV was downloaded. Country and city come from Cloudflare and are approximate.
- Not collected: IP addresses (used only in memory for rate limiting), cookies, or fingerprints. Visitors with Do Not Track on are skipped.
- Ad blockers sometimes block `workers.dev`, so expect some undercounting. A custom domain for the Worker helps.

## Why there is no admin page

Anything in a static site's JavaScript is public, so a `#/admin` page there cannot be protected. Telegram alerts are the dashboard.
