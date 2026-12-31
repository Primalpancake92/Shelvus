# Books and loans backend

Files: `backend/src/Database/`, `backend/src/Controllers/book.js`, `backend/src/Models/Book.js`, `backend/src/routes/`

## High

- [ ] **Nothing can be borrowed.** The sample data has no `BookCopy` rows, so every borrow replies "There are 0 available copies of this book." Fix: in `init.js`, add 2 or 3 copies of each book, each with a unique `barcode` such as `BOOK-1-1`.

- [ ] **Deleting a book by title can remove the wrong one.** `Book.removeBook` uses `WHERE title = ?`, so if two books share a title, both are deleted. `updateBookDetails` changes both in the same way. Fix: find the book by ID, with `checkBookExists` on both routes, and use `WHERE id = ?`.

## Medium

- [ ] **There is no sample admin.** Every user in `userData.js` has the `user` role, so nobody can add, update or delete books, or list users. Fix: add an admin to the sample data, and `role` to the `INSERT` in `init.js`.

- [ ] **No route lists a user's loans.** The Return page needs one, because `/borrow/loan/return` takes a `loanId` and the page has no other way to get it.

- [ ] **`addBook` compares the exact title only.** "dune" can be added next to "Dune", and two different books can't share a title. Fix: compare the title and year together, ignoring capitals (`COLLATE NOCASE`).
