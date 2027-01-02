# Books and loans backend

Files: `backend/src/Database/`, `backend/src/Controllers/book.js`, `backend/src/Models/Book.js`, `backend/src/routes/`

## High

- [x] **Nothing could be borrowed.** The sample data now has copies of every book except *Pride and Prejudice* (`bookCopyData.js`).

- [ ] **Deleting a book by title can remove the wrong one.** `Book.removeBook` uses `WHERE title = ?`, so if two books share a title, both are deleted. `updateBookDetails` changes both in the same way. Fix: find the book by ID, with `checkBookExists` on both routes, and use `WHERE id = ?`.

## Medium

- [ ] **There is no sample admin.** Every user in `userData.js` has the `user` role, so nobody can add, update or delete books, or list users. Fix: add an admin to the sample data, and `role` to the `INSERT` in `init.js`.

- [x] **No route listed a user's loans.** `GET /borrow/loan/all-loans` now does.

- [ ] **Inactive users can't see their loans.** They're allowed to return books, but `/borrow/loan/all-loans` has `checkActiveUser`, so the Return page can't show them what to return. Fix: remove that check from the route.

- [ ] **`addBook` compares the exact title only.** "dune" can be added next to "Dune", and two different books can't share a title. Fix: compare the title and year together, ignoring capitals (`COLLATE NOCASE`).
