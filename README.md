Vulnerable vs Secure Login (Topic 4) - Intro to Cyber Security (Lab)
1. Install Node.js 20 or newer and pnpm (or use npm in place of pnpm).
2. In this folder run: pnpm install   (if asked, approve the better-sqlite3 build)
3. Start the app: pnpm dev   then open http://127.0.0.1:3000
4. /vulnerable is v1 (SQL injection, stored XSS, plain-text passwords).
5. /secure is v2 (parameterized queries, validation, output encoding, salted scrypt hashes, rate limit).
6. Dummy logins: admin / Admin@123 and alice / Alice#2026. Use the attack buttons on each page.
7. With the app running, open a second terminal and run: pnpm test  (writes tests/results.md).
8. To reset the database: stop the app, run pnpm reset-db, start again.
WARNING: v1 is insecure on purpose. Run it only on your own machine (it binds to 127.0.0.1).
