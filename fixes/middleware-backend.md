# Backend middleware

Files: `backend/src/Middleware/`, `backend/src/Controllers/`, `backend/src/routes/`, `backend/src/Models/User.js`, `backend/src/app.js`

The shared checks and the error handler are written and in use. How they fit together is in [backend-architecture.md](../docs/backend-architecture.md#middleware). These are the gaps that are left.

## Medium

- [ ] **`/user/update` has no login check.** See [auth-backend.md](auth-backend.md).

- [ ] **`checkBookExists` doesn't check what kind of value `bookId` is.** Text like `"hello"` or a negative number gets a 404, and an object gets a 500. All of them should be a 400. Fix: convert it with `Number()` and check that it's a whole number above 0, like `addBookCover` does. `checkLoan` has the same gap with `loanId`.

- [ ] **`deleteBook` carries on after an error reply.** Two of its `res.status(400)` lines have no `return`, so it keeps running and tries to send a second response.

## Low

- [ ] **Tidier addresses.** Borrowing is at `/borrow/loan/borrow`, because `app.js` and `borrowRoutes.js` both add to the address. Mount the router at `/loan` in `app.js`, and use `/borrow` and `/return` in the route file. Update `loan.return.test.js` to match.

- [ ] **Select `id` in `User.getUserById`.** `req.user` has no `id`, so controllers have to use `req.session.userId`.

- [ ] **Broken JSON gets a 500.** `express.json()` throws an error with status 400, but `handleError` always replies 500. Using `err.status ?? 500` would fix it.

- [ ] **Tests for the borrow route.** Include a book with every copy lent out, not just one with no copies.

## Later

- [ ] **Use `checkBookExists` for book covers and copies** once they have routes, then remove the same checks from `bookCoverPhotos.js`. It has to come after multer, which fills in `req.body`.
- [ ] **`checkCopyExists`**, when the `bookCopy.js` controller is written.

## Done

- [x] Return route, with its tests using the real route.
- [x] `checkUserFromSession`, `checkActiveUser` and `checkAdmin` in `auth.js`, and `role` in `User.getUserById`.
- [x] `checkReq`: requests with no body get a 400 instead of a 500.
- [x] `checkBookExists`, `checkAvailableCopies` and `checkLoan` in `checkRecords.js`, with the repeated checks removed from `loan.js`.
- [x] `handleError` in `app.js`, with the `try/catch` blocks it replaces removed.
