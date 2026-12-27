import fs from "node:fs";
import path from "node:path";
import express from "express";
import session from "express-session";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Swap the real Library.db for an empty in-memory database, so running the
// tests never touches your data.
vi.mock("../../config/database_conn.js", async () => {
    const { default: Database } = await import("better-sqlite3");
    return { default: new Database(":memory:") };
});

import db from "../../config/database_conn.js";
import userRoutes from "../../routes/userRoutes.js";
import LoanController from "../loan.js";
import BookCopy from "../../Models/BookCopy.js";
import Loan from "../../Models/Loan.js";
import User from "../../Models/User.js";

const schema = fs.readFileSync(
    path.join(import.meta.dirname, "../../Database/schema.sql"),
    "utf8"
);

const alice = {
    email: "alice@example.com",
    firstName: "Alice",
    lastName: "Jones",
    username: "alice",
    password: "Password1!"
};

const bob = {
    email: "bob@example.com",
    firstName: "Bob",
    lastName: "Brown",
    username: "bob",
    password: "Password2!"
};

let server;
let baseUrl;
let aliceId;
let bookId;
let loanId;
let otherLoanId;

const post = (url, body, cookie = "") => fetch(`${baseUrl}${url}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify(body)
});

// Logs in and returns the session cookie, like the browser would keep.
const login = async ({ email, password }) => {
    const res = await post("/user/login", { email, password });
    return res.headers.get("set-cookie").split(";")[0];
};

const returnBook = (body, cookie) => post("/return", body, cookie);

const getReturnDate = (id) => Loan.getLoanById(id).return_date;

beforeAll(async () => {
    const app = express();

    app.use(express.json());
    app.use(session({
        secret: "vitest-secret",
        saveUninitialized: false,
        resave: false
    }));
    app.use("/user", userRoutes);

    // returnBook has no route of its own yet, so the test gives it one.
    app.post("/return", LoanController.returnBook);

    // Port 0 picks any free port.
    await new Promise((resolve) => {
        server = app.listen(0, "127.0.0.1", resolve);
    });

    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

// Each test starts with Alice borrowing both copies of one book.
beforeEach(() => {
    db.exec(schema);

    aliceId = User.createNewUser(alice).lastInsertRowid;
    User.createNewUser(bob);

    bookId = db.prepare(`
        INSERT INTO Book (title, genre, publication_year)
        VALUES ('Dune', 'Sci-fi', 1965)
    `).run().lastInsertRowid;

    const borrowNewCopy = (barcode) => {
        const copy = BookCopy.createBookCopy({ bookId, barcode });

        return Loan.createLoan(
            { userId: aliceId, bookCopyId: copy.lastInsertRowid }, 2
        ).lastInsertRowid;
    };

    loanId = borrowNewCopy("DUNE-1");
    otherLoanId = borrowNewCopy("DUNE-2");
});

afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
});

describe("returning a book", () => {
    it("returns the loan and makes the copy available again", async () => {
        const res = await returnBook({ loanId }, await login(alice));

        expect(res.status).toBe(200);
        expect(getReturnDate(loanId)).not.toBeNull();
        expect(BookCopy.viewAvailableBookCopies(bookId)).toHaveLength(1);
    });

    it("leaves the user's other loans alone", async () => {
        await returnBook({ loanId }, await login(alice));

        expect(getReturnDate(otherLoanId)).toBeNull();
    });

    it("still lets an inactive user return their book", async () => {
        const cookie = await login(alice);
        db.prepare("UPDATE User SET account_active = 0 WHERE id = ?")
            .run(aliceId);

        const res = await returnBook({ loanId }, cookie);

        expect(res.status).toBe(200);
        expect(getReturnDate(loanId)).not.toBeNull();
    });
});

describe("refusing a return", () => {
    it("sends 401 when nobody is logged in", async () => {
        const res = await returnBook({ loanId });

        expect(res.status).toBe(401);
        expect(getReturnDate(loanId)).toBeNull();
    });

    it("sends 400 when there is no request body", async () => {
        // No Content-Type either: Express only leaves req.body undefined
        // when the request isn't marked as JSON.
        const res = await fetch(`${baseUrl}/return`, {
            method: "POST",
            headers: { cookie: await login(alice) }
        });

        expect(res.status).toBe(400);
        expect((await res.json()).message).toMatch(/request body is empty/i);
    });

    it("sends 400 when loanId is missing", async () => {
        const res = await returnBook({}, await login(alice));

        expect(res.status).toBe(400);
    });

    it("sends 404 when the loan does not exist", async () => {
        const res = await returnBook({ loanId: 9999 }, await login(alice));

        expect(res.status).toBe(404);
    });

    it("sends 403 when the loan belongs to someone else", async () => {
        const res = await returnBook({ loanId }, await login(bob));

        expect(res.status).toBe(403);
        expect(getReturnDate(loanId)).toBeNull();
    });

    it("sends 409 when the book was already returned", async () => {
        const cookie = await login(alice);
        await returnBook({ loanId }, cookie);

        const res = await returnBook({ loanId }, cookie);

        expect(res.status).toBe(409);
    });
});
