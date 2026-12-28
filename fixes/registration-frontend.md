# Registration frontend

Files, in `frontend/src/features/auth/`: `hooks/useRegister.js`, `components/RegisterForm.jsx`, `validation/registration.js`, `validation/patterns.js`

## Medium

- [ ] **The user isn't told why registration failed.** The pop-up only says "Error registering user", because `useRegister` keeps `error` as `true`/`false`. Store the message, for example `setError(error.message)`, so it can show "The email or username is already taken."

- [ ] **The username pattern rejects capital S to Z.** In `USERNAME_RE`, `[a-zA-R0-9 ]` should be `[a-zA-Z0-9 ]`. As written, "Sam" and "Zoe" fail.

- [ ] **The username length check compares text to a number.** `username < 5` should be `username.length < 5`. Note the regex already allows 3 to 12 characters, so decide which minimum you actually want.

## Done

- [x] The form is checked before it's sent, and names only need 2 letters.
- [x] `useRegister` clean-up: `new Error`, the unneeded `response.status` check, and `loading` starting as `false`.
- [x] The API address is in one place (`VITE_API_URL`).
- [x] `loading` resets after every request (`finally` block).
- [x] The password is no longer logged on failure; the hook throws `data.message` instead.
- [x] Tests for `useRegister` in `useRegister.test.js` (run with `npm test` in `frontend/`).
