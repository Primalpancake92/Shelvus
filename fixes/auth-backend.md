# Auth backend

Files: `backend/src/Controllers/userAuth.js`, `backend/src/Controllers/user.js`, `backend/src/Models/User.js`, `backend/src/app.js`

## High

- [ ] **Forgot-password changes nothing.** In `User.updatePassword`, `prepStmt.run(email, newPassword)` has its values the wrong way round. It sets the password to the email and looks for a user whose email is the new password, so no rows change. The endpoint still replies with success. Fix: `prepStmt.run(newPassword, email)`, but only together with the next item, or anyone could really change anyone's password.

- [ ] **Anyone can reset anyone's password.** `forgotPassword` only needs an email and a new password. There's no reset link, code or login check, so knowing someone's email is enough to take over their account. Usual fix: email a one-time reset link, or require the user to be logged in.

- [ ] **Passwords are stored as plain text.** Anyone who sees `Library.db` can read every password. Hash them on register and compare hashes on login, for example with `bcrypt` (`bcrypt.hash` / `bcrypt.compare`). The ER diagram says argon2id, which is the `argon2` package; pick one and rename the column to `password_hash` to match. Do this before the password reset flow, because the reset endpoint has to save a hashed password too.

- [ ] **Anyone can edit anyone's account.** `/user/update` has no login check and uses the email from the request, so knowing someone's email is enough to change their name, username or password. Fix: add `checkUserFromSession` to the route, and use the logged-in user's email (`req.user.email`) in `updateUser`.

- [ ] **Passwords are sent to the browser.** In `Controllers/user.js`, `getAllUsers` and `updateUser` include `password` in their replies. Remove it from both; the frontend never needs it.

- [ ] **Register trusts `accountActive` from the client.** Anyone could register as inactive. The server should set it. (`role` is already safe: `registerUser` doesn't read it, so new accounts are always `user`.)

## Medium

- [ ] **The same email with different capitals makes a second account.** `john@example.com` and `JOHN@example.com` are both accepted. Lowercase the email (`email.trim().toLowerCase()`) before saving in `registerUser`, and before looking it up in `loginUser` and `forgotPassword`.

- [ ] **`logout` can send raw error details to the browser.** It includes `err.message` if deleting the session fails. That error arrives in a callback, so pass it on with `return next(err)` and add `next` to the parameters. The book cover controllers also send `err.message`.

- [ ] **The session secret is hard-coded.** `app.js` uses `secret: "test-secret"`. Move it into a `.env` file (already git-ignored) and read it with `process.env`.

- [ ] **Sessions are lost on every server restart.** express-session's default memory store keeps sessions in RAM, so restarting the server logs everyone out (and it leaks memory over time). The ER diagram expects a session table created by a store package, such as `better-sqlite3-session-store`.

## Password reset plan

Replaces the current `forgotPassword`, which is the "anyone can reset anyone's password" item above. Uses the `PasswordResetToken` table from the ER diagram.

**Making the token (no outside service needed, Node's built-in `crypto` does it):**
- [ ] Create a long random token: about 32 random bytes from `crypto.randomBytes`, turned into a hex or base64url string.
- [ ] Store only its SHA-256 hash (`crypto.createHash`) in `token_hash`, never the raw token. If the database leaks, the hashes can't be used as reset links.
- [ ] Set `expires_at` to a short window, around 15–60 minutes.
- [ ] Always reply with the same message whether the email exists or not, so the endpoint can't be used to find out who has an account.

**Using the token:**
- [ ] The user clicks a link like `/reset-password?token=...`.
- [ ] Hash the token from the link and look up that hash. Reject it if it's not found, expired, or `used_at` is already set.
- [ ] Hash and save the new password, then set `used_at` so the link can't be used again.

**Sending the email (needs a provider, nothing is installed yet):**
- [ ] For development: log the reset link to the console instead of sending email, until the flow works.
- [ ] Then pick a provider:
  - **AWS SES** (`@aws-sdk/client-sesv2`): reuses the AWS credentials already set up for S3. New accounts start in "sandbox" mode and can only send to email addresses you've verified, which is fine for development.
  - **Resend or SendGrid:** simple HTTP APIs with free tiers.
  - **Nodemailer + SMTP:** for testing, use Mailtrap or Ethereal so no real emails go out.

**Suggested order:** password hashing → token table and endpoints (link logged to console) → real email through SES.

## Low

- [ ] **`User.isUserUnique` doesn't work.** `updateUser` calls it, but it never finds a duplicate. It uses `AND` (should be `OR`), compares the whole result object to `0` (should be `numbersFound.count > 0`), and returns `true` when the user is *not* unique. `registerUser` handles duplicates by catching the database error; `updateUser` could do the same, and this method could then be deleted.

- [ ] **`backend/src/utils/authRegex.js` is unused.** The patterns are strings rather than regexes, so `\d` and `\.` lose their backslash, and nothing is exported. Either delete it or use it to check email and password format in `registerUser`. Checking on the server matters even with frontend validation, because requests can be sent straight to the API.

## Done

- [x] Logging in with an email that isn't registered gets a 401 instead of crashing.
- [x] Unexpected errors in register, login and forgot-password no longer reach the browser (`handleError`).
- [x] Duplicate email or username returns `409` with a clear message instead of a 500.
- [x] Successful register returns `201 Created`.
