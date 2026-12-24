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

const post = (url, body) => fetch(`${baseUrl}${url}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
});

const login = ({ email, password }) => post("/user/login", { email, password });

const register = (user) => post("/user/register", user);

// The part of the Set-Cookie header that the browser would send back.
const getCookie = (res) => res.headers.get("set-cookie")?.split(";")[0];

const getMe = async (cookie) => {
    const res = await fetch(`${baseUrl}/user/me`, { headers: { cookie } });
    return res.json();
};

beforeAll(async () => {
    // app.js starts the real server when imported, so the tests build a small
    // app around the same routes instead.
    const app = express();

    app.use(express.json());
    app.use(session({
        secret: "vitest-secret",
        saveUninitialized: false,
        resave: false
    }));
    app.use("/user", userRoutes);

    // Port 0 picks any free port.
    await new Promise((resolve) => {
        server = app.listen(0, "127.0.0.1", resolve);
    });

    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

// schema.sql drops and recreates every table, so each test starts empty.
beforeEach(() => {
    db.exec(schema);
});

afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
    db.close();
});

describe("two login requests at the same time", () => {
    beforeEach(async () => {
        await register(alice);
        await register(bob);
    });

    it("logs in two different users without mixing up their sessions", async () => {
        const [aliceRes, bobRes] = await Promise.all([login(alice), login(bob)]);

        expect(aliceRes.status).toBe(200);
        expect(bobRes.status).toBe(200);

        const aliceBody = await aliceRes.json();
        const bobBody = await bobRes.json();

        expect(aliceBody.user.session.email).toBe(alice.email);
        expect(bobBody.user.session.email).toBe(bob.email);
        expect(aliceBody.user.session.userId)
            .not.toBe(bobBody.user.session.userId);

        // Each cookie must lead back to its own user on a later request.
        const [aliceMe, bobMe] = await Promise.all([
            getMe(getCookie(aliceRes)),
            getMe(getCookie(bobRes))
        ]);

        expect(aliceMe.email).toBe(alice.email);
        expect(bobMe.email).toBe(bob.email);
    });

    it("gives the same user a separate session for each login", async () => {
        const [first, second] = await Promise.all([login(alice), login(alice)]);

        expect(first.status).toBe(200);
        expect(second.status).toBe(200);
        expect(getCookie(first)).toBeDefined();
        expect(getCookie(second)).toBeDefined();
        expect(getCookie(first)).not.toBe(getCookie(second));
    });

    it("only logs in the request with the correct password", async () => {
        const [good, bad] = await Promise.all([
            login(alice),
            login({ ...bob, password: "wrong-password" })
        ]);

        expect(good.status).toBe(200);
        expect(bad.status).toBe(401);
        expect(getCookie(bad)).toBeUndefined();
    });
});

describe("two register requests at the same time", () => {
    it("only creates one account when both use the same email", async () => {
        const responses = await Promise.all([
            register(alice),
            register({ ...alice, username: "alice2" })
        ]);

        // Either request may arrive first, so sort before comparing.
        const statuses = responses.map((res) => res.status).sort();
        expect(statuses).toEqual([201, 409]);

        const { count } = db.prepare(
            "SELECT COUNT(*) AS count FROM User WHERE email = ?"
        ).get(alice.email);
        expect(count).toBe(1);
    });
});
