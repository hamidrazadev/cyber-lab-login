| No. | Test | Expected | v1 actual | v2 actual | v2 Pass / Fail |
|---|---|---|---|---|---|
| T-01 | Valid login (admin) | Login accepted | Logged in as "admin" | Logged in as "admin" | Pass |
| T-02 | Wrong password | Login rejected | Rejected (HTTP 200) | Rejected (HTTP 401) | Pass |
| T-03 | SQLi comment bypass: admin'-- | Login rejected | Logged in as "admin" | Rejected (HTTP 400) | Pass |
| T-04 | SQLi tautology in username: ' OR '1'='1' -- | Login rejected | Logged in as "admin" | Rejected (HTTP 400) | Pass |
| T-05 | SQLi tautology in password: ' OR '1'='1 | Login rejected | Logged in as "admin" | Rejected (HTTP 401) | Pass |
| T-06 | SQLi UNION data leak (reads a password) | Login rejected | Logged in as "Admin@123" | Rejected (HTTP 400) | Pass |
| T-07 | Broken input: single quote | Generic error, no database details | Raw DB error shown | Generic error (HTTP 400) | Pass |
| T-08 | Oversized password (5000 chars) | Rejected by validation | Rejected (HTTP 200) | Rejected (HTTP 400) | Pass |
| T-09 | Oversized comment (500 chars) | Rejected by validation | Accepted | Rejected (HTTP 400) | Pass |
| T-10 | Brute force: 6 wrong passwords for alice | Account locked after 5 failures | No lockout (HTTP 200) | HTTP 429 Too many attempts. Try again in 30s | Pass |
| T-11 | Password storage (database dump) | Stored as salted hash | Plain text: Admin@123 | Hash: 82effbed4f5c617b... | Pass |
| T-12 | Stored XSS: <img src=x onerror=alert(1)> | Shown as text, no script runs | MANUAL: open /vulnerable, post payload, alert runs | MANUAL: open /secure, payload shown as text | Pass |
