# Backend Architecture

How the Shelvus backend is laid out, which model owns what, and how image
uploads (book covers and profile pictures) move through it. Parts marked
*(planned)* do not exist yet.

The database tables are described in [ERD.drawio](ERD.drawio).

## Overview

```
                         ┌──────────────────────┐
                         │      Frontend        │
                         │ (browse, borrow,     │
                         │  account, admin...)  │
                         └──────────┬───────────┘
                                    ▼
┌──────────────────────────────────────────────────────────────┐
│ app.js:  cors → express.json → session → routes → handleError│
└──────┬──────────────┬──────────────┬──────────────┬──────────┘
       ▼              ▼              ▼              ▼
 ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────────────┐
 │ /user    │   │ /book    │   │ /borrow  │   │ /media (planned) │
 │          │   │          │   │          │   │  + upload.single │
 └────┬─────┘   └────┬─────┘   └────┬─────┘   └────────┬─────────┘
      ▼              ▼              ▼                  ▼
 ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────────────┐
 │ user     │   │ book     │   │ loan     │   │ bookCoverPhotos  │
 │ userAuth │   │ bookCopy │   │          │   │ userProfilePhotos│
 └────┬─────┘   └────┬─────┘   └────┬─────┘   └──┬───────────┬───┘
      │              │              │            │           │
      ▼              ▼              ▼            ▼           ▼
 ┌────────────────────────────────────────────────────┐ ┌───────────┐
 │ Models: User  Book  BookCopy  BookImage            │ │ R2Storage │
 │         MediaAsset  Loan                           │ │ (service) │
 └─────────────────────────┬──────────────────────────┘ └─────┬─────┘
                           ▼                                  ▼
                     ┌────────────┐                    ┌──────────────┐
                     │ Library.db │                    │  R2 bucket   │
                     └────────────┘                    └──────▲───────┘
                                                              │ public URL
                                                     ┌────────┴───────┐
                                                     │ Browser loads  │
                                                     │ images directly│
                                                     └────────────────┘
```

## Layers

Each layer only talks to the layers below it. Middleware looks records up
through the models, the same way controllers do.

| Layer | Folder | Job |
|---|---|---|
| Routes | `src/routes` | Match the URL and run per-route middleware (e.g. `upload.single`, admin check). |
| Middleware | `src/Middleware` | Checks shared by many routes, and the error handler. See [Middleware](#middleware). |
| Controllers | `src/Controllers` | Read `req`, check the input that only they use, call models and services, send the response. |
| Models | `src/Models` | Run SQL against `Library.db`. Never see `req`, files or R2. |
| Services | `src/services` | `R2Storage`: upload and delete files in the R2 bucket. |
| Config | `src/config` | `env.js` (loads `.env`), `database_conn.js`, `s3Client.js`, `multerConfig.js`. |

Controllers are one file per feature, with no subfolders: `user.js`,
`userAuth.js`, `book.js`, `bookCopy.js`, `loan.js`, `bookCoverPhotos.js` and
`userProfilePhotos.js`. Their tests are in `src/Controllers/tests`.

## Middleware

**Checks go on the routes that need them. The error handler goes in `app.js`,
once, below every route.**

| File | Function | Stops the request with | Saves |
|---|---|---|---|
| `auth.js` | `checkUserFromSession` | 401 if not logged in, or the user no longer exists | `req.user` |
| `auth.js` | `checkActiveUser` | 403 if the account is inactive | |
| `auth.js` | `checkAdmin` | 403 if the user isn't an admin | |
| `ensureReqBody.js` | `checkReq` | 400 if no body was sent | |
| `checkRecords.js` | `checkBookExists` | 400 without a `bookId`, 404 if there's no such book | `req.book` |
| `checkRecords.js` | `checkAvailableCopies` | 409 if no copy is free | `req.bookCopies` |
| `checkRecords.js` | `checkLoan` | 400 without a `loanId`, 404 if there's no such loan, 403 if it's someone else's, 409 if already returned | `req.loan` |
| `errorHandler.js` | `handleError` | 500 for any error that was thrown | |

Each check either sends its own response or calls `next()`. Records it looked up
are saved on `req`, so later functions don't have to query them again.

**Order matters**, because some checks use what an earlier one saved:

- `checkActiveUser` and `checkAdmin` need `req.user`, so they come after
  `checkUserFromSession`.
- `checkBookExists` and `checkLoan` read `req.body`, so they come after
  `checkReq`.
- `checkAvailableCopies` needs `req.book`, so it comes after `checkBookExists`.

| Route | Runs in this order |
|---|---|
| Borrow | `checkUserFromSession` → `checkActiveUser` → `checkReq` → `checkBookExists` → `checkAvailableCopies` → `loanBook` |
| Return | `checkUserFromSession` → `checkReq` → `checkLoan` → `returnBook` |
| Add, update or delete a book | `checkUserFromSession` → `checkActiveUser` → `checkAdmin` → `checkReq` → controller |

**Middleware checks, controllers act.** A function that changes the database
belongs in a controller.

### Errors

Express passes anything thrown in a route to `handleError`, which logs the real
error and sends a general 500. Controllers therefore don't need a `try/catch`
unless they do something extra with the error:

- `registerUser` replies 409 when the email or username is taken, and throws
  everything else on.
- The book cover controllers delete the uploaded file if a later step fails.

## Models

One model class per table, all methods `static`. Each file is named after its
table and exports a class of the same name, e.g. `Models/BookCopy.js` exports
`BookCopy`.

**Naming:** method parameters are camelCase (`bookId`, `publicationYear`). The
SQL, and the rows a model returns, keep the database's snake_case names
(`book_id`, `publication_year`). Controllers translate rows to camelCase before
sending them, so the API is camelCase throughout.

| Model | Table | Job |
|---|---|---|
| `User` | `User` | Accounts: create, find by email, update, delete. Setting `avatar_id` *(planned)*. |
| `Book` | `Book` | The catalogue: list books, find by id or title, create, update, delete. |
| `BookCopy` | `BookCopy` | Physical copies: create, view, update and delete a copy; list a book's copies and count them; list a book's available copies. |
| `BookImage` | `BookImage` | Links images to books at a position (0 is the cover). `addBookCover` saves the `MediaAsset` and `BookImage` rows in one transaction. |
| `MediaAsset` | `MediaAsset` | Details of uploaded files: insert, get, delete. |
| `Loan` | `Loan` | Who has which copy: create, view, update and delete loans; a user's borrowing history; one loan's details; return a book. |

### Which model does a query belong in?

**Put a query in the model for what it returns**, not in every model whose
table it reads.

- *Which copies of this book are free?* returns copies, so it goes in
  **`BookCopy`**, even though it reads `Loan` to rule out copies that are lent
  out.
- *What has this user borrowed?* returns loans, so it goes in **`Loan`**.

`Loan` is the only link between a user and a copy. `BookCopy` never takes a
user id.

### Availability

Availability is never stored. It is worked out when asked: a copy is available
when it has no `Loan` row with `return_date IS NULL`. So the number of
available copies is the total copies minus the unreturned loans.

- **Borrowing** creates a `Loan` row for a free copy. The server picks the copy;
  the frontend sends only the book's id, and the user id comes from the session.
- **Returning** sets that loan's `return_date`.
- **`BookCopy` rows only change** when the library adds, edits or removes a
  physical copy, never on borrow or return.
- A unique index allows only one unreturned loan per copy, so the same copy
  can't be lent out twice at once.

`BookCopy.viewAvailableBookCopies` lists the available copies of a book, and the
borrow controller takes the first one, through the `checkAvailableCopies`
middleware. A count for the Browse page ("3 of 5
available") is *(planned)*.

### Loan model

| Method | Takes | Returns |
|---|---|---|
| `getAllLoans` | nothing | Every loan row. |
| `getLoanById` | `loanId` | One loan row, or `undefined`. |
| `createLoan` | `{ userId, bookCopyId }, loanDuration` | The insert result. `loanDuration` is in weeks; SQLite sets `borrow_date` to now and works out `due_date`. |
| `updateLoan` | `{ id, userId, bookCopyId, borrowDate, dueDate }` | The update result. |
| `deleteLoan` | `loanId` | The delete result. |
| `getBorrowedBooksViaId` | `userId` | The user's borrowing history: one row per loan with the loan id, dates and the book's title and ISBN. `[]` if they have none. |
| `getBorrowedBookDetails` | `loanId` | One loan with the book's title, author, ISBN, genre and year, or `undefined`. |
| `returnBook` | `{ userId, loanId }` | The update result. Sets `return_date` to now. Throws if the loan doesn't exist, isn't the user's, or was already returned. |

**History details use the loan id, not the copy id.** Each row in the history
is a loan, and the history query already returns its `id`. A copy is borrowed
many times over its life, so looking up by copy id can return an older loan,
possibly someone else's.

**Rules are checked before the model is called**, so each problem gets its own
status code. `createLoan` and `returnBook` repeat some checks as a backup, but
they throw plain errors, which can only be reported as a 500. The middleware
checks everything below, except the loan length (1 to 4 weeks), which
`loanBook` checks itself:

| Check | Borrow (`loanBook`) | Return (`returnBook`) |
|---|---|---|
| Request body or a field is missing or invalid | 400 | 400 |
| Not logged in, or the user no longer exists | 401 | 401 |
| Account inactive | 403 | allowed, so books can still come back |
| Loan belongs to someone else | | 403 |
| Book or loan doesn't exist | 404 | 404 |
| No free copy | 409 | |
| Already returned | | 409 |

The unique index on active loans also stops a copy being lent twice.

Viewing one loan *(planned)* needs the same ownership check, so
`getBorrowedBookDetails` should also return `user_id`.

If these rules grow (loan limits, overdue fines), they move into a service in
`src/services`, not a subclass of `Loan`.

## Images and R2

- **Files live in Cloudflare R2. The database stores only the file's key**
  (`MediaAsset.storage_key`), e.g. `book-covers/<uuid>.jpg`.
- `MediaAsset` describes the file only. Who it belongs to is stored separately:
  - Book cover: a `BookImage` row with `position = 0`.
  - Profile picture: `User.avatar_id`.
- **Only the `R2Storage` service uses `s3Client`**, for uploading and deleting
  files. Controllers call `R2Storage`; models never touch R2. (The test route
  `testS3Route.js` also uses the client directly; it is for testing only.)
- The key is always generated on the backend (prefix + `crypto.randomUUID()` +
  file extension). The frontend never sends or chooses a key.

### Media routes *(planned)*

| Route | Who | Form-data | Controller |
|---|---|---|---|
| `POST /media/book-cover` | Admin only | the image file + `bookId` | `addBookCover` in `bookCoverPhotos.js` (written) |
| `POST /media/avatar` | The logged-in user | the image file | `userProfilePhotos.js` (not written yet) |

Each upload is one request. A generic "upload, then attach in a second request"
route was considered and rejected: it leaves unused files when the second
request never happens, and needs extra checks that a user isn't attaching
someone else's media.

### Upload flow (book cover)

1. Route: multer (memory storage, 5 MB limit, images only) puts the file on
   `req.file`.
2. Controller: respond 400 if there is no file or `bookId` isn't a positive
   whole number.
3. Controller: respond 404 if the book doesn't exist, or 409 if it already has a
   cover. Nothing has been uploaded yet at this point.
4. Controller: build the key and upload the file with
   `R2Storage.uploadToBucket`.
5. `BookImage.addBookCover`: in one transaction, insert the `MediaAsset` row
   (`storage_key`, `content_type`, `size_bytes`) and the `BookImage` row
   (`position = 0`). `uploaded_by` is not filled in yet; it can use
   `req.session.userId`.
6. Respond 201 with the key and the public URL.

If a database step fails after the upload, the controller deletes the uploaded
file again and responds 500, so no unused file is left in the bucket.

A profile picture *(planned)* follows the same steps, except step 5 sets
`User.avatar_id` through the `User` model.

### Reading images

The backend never sends image bytes. A query joins to `MediaAsset` to get the
`storage_key`, and the controller builds the URL as `PUBLIC_BASE_URL/<key>`. The
frontend puts that URL in an `<img src>`, and the browser downloads the image
from R2 directly.

- Book list with covers: `Book` LEFT JOIN `BookImage` (with `position = 0` in
  the ON clause) LEFT JOIN `MediaAsset`.
- Profile picture: `User` LEFT JOIN `MediaAsset` on `avatar_id`.

LEFT JOIN keeps books and users that have no image yet. Their key comes back as
NULL, and the frontend shows a placeholder.

### Replacing and deleting

`updateBookCover` in `bookCoverPhotos.js` is in progress, and `removeBookCover`
is not written yet. The intended design:

- **Replace:** upload a new file, insert a new `MediaAsset` row, point the link
  (`BookImage.media_id` or `User.avatar_id`) at it, then delete the old asset.
- **Delete:** remove the link first, then the `MediaAsset` row (`BookImage`
  uses `ON DELETE RESTRICT`), then the R2 object with
  `R2Storage.deleteBucketContent`. Deleting the R2 object last means a failure
  leaves an unused file rather than a row pointing at a missing file.
