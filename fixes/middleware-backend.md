# Backend middleware

Files: `backend/src/middleware/`, `backend/src/Controllers/loan.js`, `backend/src/routes/borrowRoutes.js`, `backend/src/Models/User.js`, `backend/src/app.js`

Borrowing and returning work, but `loanBook` and `returnBook` each repeat the same login and user checks. Move the shared checks into middleware, and keep the checks that belong to one route in its controller.

Do these in order, and run `npm test` in `backend` after each one.

## Medium

- [ ] **Add the return route.** `returnBook` is written and tested, but nothing in `borrowRoutes.js` points to it. While there, mount the router at `/loan` in `app.js` and use `/borrow` and `/return` in the route file. Borrowing is currently at `/borrow/loan/borrow`, because both files add to the address.

- [ ] **Select `id` and `role` in `User.getUserById`.** The middleware saves this row as `req.user`, so without `id` the controllers can't tell who is logged in. `role` is for `requireAdmin` later.

- [ ] **Write `middleware/auth.js`** (the file exists but is empty).
  - `requireLogin`: replies 401 if there is no `req.session.userId` or that user no longer exists. Otherwise saves the user as `req.user` and calls `next()`.
  - `requireActive`: replies 403 if `req.user.account_active` is 0. Must come after `requireLogin`.

- [ ] **Use it on the borrow route:** `requireLogin`, `requireActive`, `loanBook`. Then remove the login, user and active checks from `loanBook` and use `req.user.id`.

- [ ] **Use it on the return route:** `requireLogin`, `returnBook`. Leave out `requireActive`, so inactive users can still give books back. Then remove the login and user checks from `returnBook`.

- [ ] **Point `loan.return.test.js` at the real route.** It gives `returnBook` its own `/return` address, so it will fail once the controller needs `req.user`. Mount `borrowRoutes` in the test instead, which also tests the middleware.

- [ ] **Requests with no body get a 500.** In Express 5, `req.body` is `undefined` when a request has no body, so reading a field from it throws. This affects `loginUser`, `registerUser` and `forgotPassword`, and the same pattern is in `book.js`, `user.js` and `bookCoverPhotos.js`. Fix: write `middleware/ensureReqBody.js` (also empty for now) and use it in `app.js` after `express.json()`, which sets `req.body` to `{}` when it's missing. The existing checks then reply with their own messages.

## Later

- [ ] **`requireAdmin`** in `middleware/auth.js`: replies 403 unless `req.user.role` is `admin`. Needed for the admin-only routes on the roadmap.
