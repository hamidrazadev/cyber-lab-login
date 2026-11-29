# UI Rules

Project rules for **Vulnerable vs Secure Login**. Read this before any UI work; every later sprint must follow it.

## Scope

- Only edit files under `app/` (excluding `app/api`), `components/` and `app/globals.css`. NEVER edit `app/api/**`, `lib/**`, `tests/**`, `next.config.mjs` or `package.json`.

## Dependencies and CSS

- No new dependencies. No Tailwind. Plain CSS (globals.css plus CSS modules where useful).

## Responsive and interaction

- Mobile-first. Must look right at 360, 768, 1024 and 1440 px. No horizontal page scroll. Tap targets at least 44px. Use `clamp()` for fluid type and spacing.

## Accessibility

- Real form elements, label above each input, buttons that say what they do (Log in, not Submit), visible focus, `aria-live="polite"` on result areas, `aria-pressed` and `aria-expanded` where relevant, respect `prefers-reduced-motion`.

## Forms

- Do NOT add `pattern`, `maxLength`, `required` or `type="email"` to lab inputs, and use `noValidate` on the forms, because injection payloads must reach the server unchanged. Use `autoComplete="username"` and `autoComplete="current-password"`, and a show/hide toggle on password fields.

## Attack presets

- Attack preset buttons ONLY fill the input fields. They must never call an API. The API is called only when the user presses **Log in** or **Post comment**.

## API responses

- API responses are shown as pretty-printed, syntax-highlighted JSON in a code block (monospace, scrollable on small screens, wrap toggle, Copy button, HTTP status badge, response time).
- Escape all server text before highlighting. The ONLY place raw HTML is allowed is the vulnerable comment list, which already uses `dangerouslySetInnerHTML` on purpose. Keep it exactly like that.

## API contract (do not change)

- `POST /api/{vulnerable|secure}/login` with `{username, password}` returns `{ok, user, sql?, message?, error?}`. `GET`, `POST` and `DELETE` on `/api/{variant}/comments`, `POST` body is `{body}`.

## Visual language

- v1 pages use red accents, v2 pages use green accents, neutral elsewhere. Cards with 1px borders, 12 to 16px radius, generous spacing, subtle shadows, no stock photos. Icons as inline SVG.
