<div align="center">

# 📚 Shelvus

**A smarter way to manage your library.**

Browse, borrow, and keep track of your reading, all in one place.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?logo=sqlite&logoColor=white)
![Cloudflare R2](https://img.shields.io/badge/Cloudflare-R2-F38020?logo=cloudflare&logoColor=white)
![Status](https://img.shields.io/badge/status-in_development-orange)

</div>

---

## Why Shelvus?

Small libraries, like a school, a community centre, an office bookshelf or a book club, often keep track of their books with a paper sign-out sheet or a spreadsheet. That works until it doesn't: nobody knows who has a book, due dates get forgotten, and a reader has no easy way to see what they've borrowed before.

Shelvus is a web app that replaces the clipboard. Readers can find a book, see whether it's on the shelf, borrow it, and check their own history. The library always knows where every book is.

It's also a full-stack learning project: a React frontend and an Express + SQLite backend, built from scratch to practise designing a relational database, writing a REST API, handling sessions, and building a polished UI.

## Features

| | Feature | What it does | Status |
|---|---|---|---|
| 🔐 | **Accounts** | Register, log in and log out. You stay logged in with a session cookie while you're using the app, and go back to the login page when the session ends. The register form validates input before it's sent, and login tells you whether your details were wrong or the server had a problem. | ✅ Working |
| 🧭 | **App layout** | Logged-in pages share a navbar linking Home, Browse, Borrow and Return. The navbar displays the current user's name, and the account dropdown supports toggling, outside-click closing and animated transitions. | 🛠️ Core layout working |
| 📖 | **Book catalogue** | Add, find, update and remove books. Each book has a title, author, ISBN, genre and publication year, and the library can own several copies of the same book. | 🛠️ API working; books listed on the Borrow page, with a details popup |
| 🖼️ | **Book covers** | Every book can have a cover image (and more images later). Images are stored in a Cloudflare R2 bucket and load straight from its public URL; the database keeps each image's storage key and which book it belongs to. | 🛠️ Backend in progress |
| 🙂 | **Profile pictures** | Readers can upload a profile picture, stored the same way as book covers. | 🧱 Database ready; upload pending |
| 🔎 | **Browse & search** | Pick a genre to see its books, and search by title, author or publication year. | 🛠️ Title search working on the Borrow page; genre tiles, author and year search pending |
| 🔄 | **Borrow & return** | Borrow an available copy of a book and return it when you're done. Due dates are tracked automatically. | 🛠️ Borrowing works. The Return page lists your loans; its Return button isn't connected yet |
| 👤 | **Your library** | See your current loans, due dates and full borrowing history in one place. | 📝 Planned |
| 📊 | **Reading insights** | Books borrowed, returns, and your most-read genres at a glance. | 📝 Planned |

## Current progress

Shelvus currently has a working landing page and authentication flow backed by Express sessions. The backend includes user, book and borrowing endpoints, sample users and books, and the relational borrowing schema with database-level loan rules.

The logged-in frontend structure is now in place. Home, Browse, Borrow, Return and Account routes render inside a shared layout and navbar. The navbar fetches and displays the current user's name, and scales from phones to ultrawide screens. The account dropdown has a filled profile icon, popup styling, animated transitions and outside-click handling. Logout works and My Account opens the account page, but My Settings and History don't have pages yet.

The Home page now includes a welcome section and an initial dashboard with placeholder statistics. Browse is still an early scaffold, and Account contains an initial form. The full loan history and dashboard statistics are not connected to the API yet.

The Borrow page shows the library's books:

- **Search** finds books by title and updates the list as you type or delete. Enter and the search icon search straight away, and the cross clears the box and brings every book back.
- **Book cards** show each book's title, release year and genre, with View and Borrow buttons. The cover is a placeholder for now.
- **Borrow** opens a modal where you choose 1 to 4 weeks from a dropdown. It sends the request to the API, then confirms the loan or shows why it failed. It closes with Cancel, Escape or a click outside it, and fades out.
- **View** opens a modal with the book's details. Author and ISBN appear once a book has them. It fades out when it closes, like the Borrow modal.
- **Pages** of 16 books, with a count of the results, page buttons that keep the same width as you move through them, and a Back to Top button. The page you were on is remembered when you switch tabs or refresh.
- **Layout** adapts to the screen, from one column on phones to four on 1080p, 1440p and ultrawide screens.

The Return page shows the books you still have out, one per row, with the date each was borrowed and when it's due:

- **Due dates** sit in a coloured pill: green at first, orange once half the loan or less is left, and red for the last quarter and when it's overdue.
- **Returned books** are left out, and a message says so when you have nothing to return.
- **View and Return** buttons are in place, but don't do anything yet.

Logged-out users are sent to the login page. The `apiFetch` helper in `lib/api.js` does this whenever the backend says the session has ended. Sessions last 15 minutes from your last request, so you stay logged in while you're active.

On the backend, the database has been redesigned (see [Data model](#data-model)): users have a numeric id and a role, books have copies, loans point at a specific copy, and images are their own tables. Image uploads are partly built, and paused until the Browse, Borrow and Return pages work:

- A Cloudflare R2 bucket holds the image files, and `multer` reads uploaded files from form-data requests.
- The `MediaAsset` model records each uploaded file, and the `BookImage` model links images to books. Saving a cover writes both rows in one transaction, so they're saved together or not at all.
- The `R2Storage` service is the only code that talks to the bucket (upload and delete).
- The book cover upload controller is written: it checks the request, uploads the file, saves it to the database, and deletes the file again if the database step fails. Its route (`POST /media/book-cover`) isn't connected yet.

Borrowing and returning now work from start to finish in the API:

- **Borrowing** checks that the user is logged in and active, that the loan is 1 to 4 weeks long, and that the book exists and has a free copy. The server picks the copy and works out the due date.
- **Returning** checks that the loan exists, belongs to the logged-in user and hasn't already been returned. Inactive users can still return their books.
- **Listing loans** (`GET /borrow/loan/all-loans`) gives the logged-in user's own loans, including returned ones, with each book's title and dates.

The checks that several routes share are now middleware, so controllers only do the action itself:

- **Login, active account and admin checks** protect the borrowing routes, the user list, and adding, updating and deleting books.
- **Record checks** find the book, its free copies or the loan, and pass them on to the controller.
- **One error handler** covers every route. Unexpected errors are logged on the server, and the browser gets a general message.

Searching by title works in the API: `GET /book/search-book?title=dune` returns every book with the keyword in its title, whatever its capitals. Adding a book that's already in the catalogue now replies with a 409 instead of creating a second one.

Vitest covers returning a book through its real route, and login and register requests sent at the same time.

The sample data gives most books 2 or 3 copies. *Sapiens* has one and *Pride and Prejudice* has none, for testing. There is no sample admin yet, so nobody can use the admin routes. Connecting the Return button is next, then genre tiles on the Browse page.

The database is rebuilt from the sample data every time the backend starts. That's deliberate during development; a permanent database comes with the first working version.

The design is written up in [`docs/backend-architecture.md`](docs/backend-architecture.md).

### Known issues

The most important ones. The full list, with how to fix each one, is in [`fixes/`](fixes/README.md).

| Severity | Issue |
|---|---|
| 🔴 High | `/user/update` and the admin user list send passwords back in their replies |
| 🔴 High | Passwords are stored as plain text |
| 🔴 High | Forgot-password doesn't check who is asking, and doesn't change the password yet |
| 🔴 High | Books are updated and deleted by title, so two with the same title are both affected |
| 🟠 Medium | No sample admin, so the admin routes can't be used |
| 🟠 Medium | Inactive users can return books, but can't list their loans to do it |
| 🟠 Medium | `deleteBook` carries on after sending an error |
| 🟠 Medium | The session secret is written in the code |

Don't put Shelvus online until the account and password issues are fixed.

### Built-in rules

The database enforces the library's rules itself, so the app can't get into a bad state:

- **One active loan per copy.** A copy can't be borrowed again until it's been returned. Other copies of the same book can still be borrowed.
- **Full history is kept.** Every loan is its own record, so the same reader can borrow the same book many times and none of it is lost.
- **Dates make sense.** A book can't be returned before it was borrowed.
- **Loan history is protected.** A reader or a copy with loan records can't be deleted.
- **One cover per book.** Each book has at most one image at position 0, its cover, and an image still linked to a book can't be deleted.

## Tech stack

| Layer | Tools |
|---|---|
| **Frontend** | React 19, React Router 7, Tailwind CSS 4, Vite |
| **Backend** | Node.js, Express 5, express-session, CORS, multer (file uploads) |
| **Database** | SQLite via better-sqlite3 (WAL mode, foreign keys on) |
| **File storage** | Cloudflare R2, through the AWS SDK's S3 client |
| **Testing** | Vitest, React Testing Library, jsdom |

## Data model

```
PasswordResetToken *──1 User 1──* Loan *──1 BookCopy *──1 Book
                         │                                 │ 1
                         │ avatar_id                       │
                         ▼                                 *
                    MediaAsset 1─────────────────────1 BookImage
```

| Table | What it holds |
|---|---|
| `User` | A reader or admin: email, name, username, password, `role` (`user` or `admin`), an optional profile picture (`avatar_id`) and whether the account is active. |
| `PasswordResetToken` | One-time password reset tokens (stored hashed), with an expiry time. Not used by the API yet. |
| `Book` | A title in the catalogue: title, author, ISBN, genre and publication year. |
| `BookCopy` | One physical copy of a book, with a unique barcode and an optional condition. |
| `Loan` | One borrowing of one copy by one reader. `return_date` stays empty until the copy comes back. |
| `MediaAsset` | One uploaded image file: its key in the R2 bucket, type, size and who uploaded it. |
| `BookImage` | Links a book to its images. `position` orders them, and position 0 is the cover. |

Whether a book is available is worked out from its copies and their active loans, not stored on the book. The full diagram is in [`docs/ERD.drawio`](docs/ERD.drawio).

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- npm

### 1. Clone the repo

```bash
git clone <repo-url>
cd Shelvus
```

### 2. Start the backend

```bash
cd backend
cp .env.example .env
npm install
node src/app.js
```

The API runs on **http://localhost:3000**. On start-up it creates `Library.db` and fills it with sample users and about 100 books.

The backend's `.env` has these settings:

| Variable | Default | What it's for |
|---|---|---|
| `PORT` | `3000` | Port the API listens on |
| `CLIENT_URL` | `http://localhost:5173` | Frontend address allowed through CORS |
| `ACCOUNT_ID` | none | Your Cloudflare account ID, used to reach R2 |
| `ACCESS_KEY_ID` | none | R2 API token access key |
| `SECRET_ACCESS_KEY` | none | R2 API token secret |
| `BUCKET_NAME` | none | The R2 bucket that stores images |
| `PUBLIC_BASE_URL` | none | The bucket's public URL, without a trailing slash; image URLs are this plus `/` plus the file's key |

The R2 settings are only needed for image uploads; the rest of the app runs without them. Never commit `.env`, because the R2 keys are secrets.

> [!NOTE]
> The database is reset every time the server starts, so accounts you register won't survive a restart yet.

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

After dependencies have been installed, you can also start each side from the project root in separate terminals:

```bash
bash start_backend.sh
bash start_frontend.sh
```

These helper scripts copy each `.env.example` to `.env` before starting its development server.

The frontend's `.env` holds `VITE_API_URL`, the address of the backend (`http://127.0.0.1:3000` by default). If you change the backend's `PORT`, change this to match. Anything in this file ends up in the browser, so never put secrets in it.

### 4. Log in

You can register a new account, or use one of the sample accounts:

| Email | Password |
|---|---|
| `john.smith@example.com` | `Shelves@2024` |
| `emma.johnson@example.com` | `Bookworm!88` |

The full list is in [`backend/src/Database/userData.js`](backend/src/Database/userData.js).

### Backend tests

Run `npm test` in `backend`. The tests use a temporary in-memory database, so they never touch `Library.db`.

### Frontend scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Check the code with ESLint |
| `npm test` | Run the tests with Vitest |

## API overview

| Method | Route | Description |
|---|---|---|
| `POST` | `/user/register` | Create an account |
| `POST` | `/user/login` | Log in and start a session |
| `POST` | `/user/logout` | End the session |
| `GET` | `/user/me` | Get the logged-in user from the session |
| `PUT` | `/user/forgotPassword` | Reset a password |
| `GET` | `/user/users` | List all users (admins only) |
| `GET` | `/user/find` | Find a user by email |
| `PUT` | `/user/update` | Update your own details (logged-in, active users) |
| `POST` | `/book/add-book` | Add a book (admins only) |
| `GET` | `/book/find-all-books` | List every book (logged-in, active users) |
| `GET` | `/book/search-book?title=` | Search books by part of their title (logged-in, active users) |
| `GET` | `/book/find-book` | Find a book by title |
| `PUT` | `/book/update-book` | Update a book (admins only) |
| `DELETE` | `/book/delete-book` | Remove a book (admins only) |
| `GET` | `/borrow/loan/all-loans` | The logged-in user's loans, including returned ones (logged-in, active users) |
| `POST` | `/borrow/loan/borrow` | Borrow a book: `bookId` and `loanDuration` in weeks, 1 to 4 (logged-in, active users) |
| `POST` | `/borrow/loan/return` | Return a book: `loanId` (logged-in users) |
| `POST` | `/s3Test-routes/book-cover-upload` | Test only (admins): upload an image to R2 (form-data field `uploadedImage`) without saving it to the database |

Planned image routes, both taking form-data:

| Method | Route | Who | Description |
|---|---|---|---|
| `POST` | `/media/book-cover` | Admins | Upload a book's cover (image file + `book_id`) |
| `POST` | `/media/avatar` | Logged-in readers | Upload your profile picture |

## Pages

| Route | Page | Shared navbar |
|---|---|---|
| `/` | Landing page | |
| `/login` | Log in | |
| `/register` | Create an account | |
| `/home` | Dashboard shell with the shared background | ✅ |
| `/browse` | Page shell; genre tiles and search pending | ✅ |
| `/borrow` | Live title search, book cards with pages, and modals to view or borrow a book | ✅ |
| `/return` | Books you have out, with due dates; View and Return buttons pending | ✅ |
| `/account` | Basic account form scaffold | ✅ |

Pages marked ✅ sit inside `UserLayout`, which adds the shared navbar.

## Project structure

```
Shelvus/
├── backend/
│   ├── .env.example          # PORT and CLIENT_URL
│   └── src/
│       ├── app.js            # Express server, sessions and CORS
│       ├── config/           # Database connection, .env loading, R2 (S3) client, multer upload settings
│       ├── Controllers/      # Request handlers, one file per feature (book, bookCopy, loan, user, userAuth, bookCoverPhotos), plus tests/
│       ├── Database/         # Schema, sample users and books, start-up script
│       ├── Middleware/       # Shared checks (auth, ensureReq, checkRecords) and the error handler
│       ├── Models/           # One class per table: User, Book, BookCopy, BookImage, MediaAsset, Loan
│       ├── routes/           # API routes
│       ├── services/R2/      # R2Storage: upload and delete files in the bucket
│       └── utils/            # Shared helpers
├── docs/                     # Backend architecture notes and the ER diagram
├── frontend/
│   ├── .env.example          # VITE_API_URL
│   └── src/
│       ├── App.jsx, AppRouter.jsx # Starts the app; lists every URL and its page
│       ├── pages/            # One file per URL (Landing, Login, Register, Home, Browse, Borrow, Return, Account)
│       ├── components/
│       │   ├── auth/         # Login and register forms
│       │   ├── books/        # Borrow panel, book list, book card, loan row, borrow and view modals
│       │   ├── home/         # Welcome section and dashboard statistics
│       │   ├── landing/      # Pieces of the landing page
│       │   ├── layout/       # UserLayout, navbar, account menu, backgrounds, list of loans
│       │   └── ui/           # Small reusable pieces (Field, Label, Modal, Select, Search, Pagination, Icon)
│       ├── hooks/            # Every custom hook
│       └── lib/              # API helper (apiFetch), icons, form validation
├── start_backend.sh              # Start the backend from the project root
├── start_frontend.sh             # Start the frontend from the project root
└── fixes/                        # Known issues still to sort out
```

## Roadmap

- [x] User registration and login
- [x] Book catalogue API
- [x] Loan table with borrowing rules
- [x] Landing page and design theme
- [x] Shared navbar layout for logged-in pages
- [x] Account icon and dropdown popup styling
- [x] Account dropdown transition and outside-click handling
- [x] Database redesign: user ids and roles, book copies, loans per copy, image tables
- [x] Image storage groundwork: R2 client, `MediaAsset` and `BookImage` models, and the `R2Storage` service
- [x] `BookCopy` model: create, view, update and delete copies; list a book's copies and count them
- [x] Available copies: list the copies of a book that have no unreturned loan. This lives in the `BookCopy` model, because it returns copies; `Loan` only records which user has which copy
- [x] `Loan` model: create, view, update and delete loans; a user's borrowing history with book details; one loan's details by loan id
- [x] `Loan` model: `returnBook` (sets `return_date`)
- [x] Loan controller: borrow (lend a free copy to the logged-in user) and return
- [x] Backend tests for returning a book, and for login and register requests sent at the same time
- [x] Return route
- [x] Middleware for the shared checks: login, active account, admin, request body, books, copies and loans
- [x] One error handler for every route
- [x] Admin-only routes for listing users and for adding, updating and deleting books
- [x] Books list route (`GET /book/find-all-books`)
- [x] Book cards and page buttons on the Borrow page
- [x] Navbar and Borrow page scale to 1080p, 1440p, ultrawide and small screens
- [x] Protected pages: send logged-out users to the login page
- [x] Borrow button connected to the borrow route, with a modal to choose the loan length
- [x] Results count and Back to Top button on the Borrow page
- [x] View button opens a modal with the book's details
- [x] Closing animation for the view modal
- [x] Search route (`GET /book/search-book`)
- [x] Adding a book that already exists is refused
- [x] Sample book copies in the seed data
- [ ] Sample admin user in the seed data
- [ ] Tidier addresses for the borrow and return routes (`/loan/borrow` and `/loan/return`)
- [ ] `BookCopy` controller and routes, so admins can add and manage copies
- [ ] Tests for the borrow route
- [x] Loans route (`GET /borrow/loan/all-loans`), with `return_date` in the history
- [ ] Borrowing history: newest-first ordering, and a route for one loan's details
- [ ] Show availability on each book (e.g. "3 of 5 available")
- [ ] Genre tiles on the Browse page that open the matching books
- [ ] Fill in authors, ISBNs and covers from a public book API
- [ ] Popular books, based on recent loans
- [ ] Book cover upload: `POST /media/book-cover` (controller written; route not connected yet)
- [ ] Show book covers in the UI
- [ ] Profile picture upload: `POST /media/avatar`
- [x] Logout from the account dropdown
- [ ] Settings and History pages for the account dropdown links
- [ ] Home page dashboard with welcome section and placeholder statistics (in progress)
- [x] Return page: list of books still out, with coloured due dates
- [ ] Connect the Return button to the return route, and update the list afterwards
- [ ] Connect the View button on the Return page
- [x] Search box on the Borrow page, updating as you type
- [ ] Account page with loan history
- [ ] Reading insights
- [ ] Admin pages for managing books and users
- [ ] Security before deploying: hash passwords, stop sending them in replies, and move the session secret into `.env` (see [`fixes/auth-backend.md`](fixes/auth-backend.md))
- [ ] Permanent database that keeps its data between restarts, once the first version works
- [ ] Deployment

Known bugs and clean-up tasks are tracked in [`fixes/`](fixes/README.md).

## Troubleshooting

**CORS errors or "connection refused" in the browser?** Something else may be using port 3000. Check with `ss -ltnp | grep 3000`, or move the backend to another port by setting `PORT=3001` in `backend/.env` and `VITE_API_URL=http://127.0.0.1:3001` in `frontend/.env`. See [`fixes/dev-setup.md`](fixes/dev-setup.md) for more.

---

<div align="center">
Made with ☕ and a lot of borrowed books.
</div>
