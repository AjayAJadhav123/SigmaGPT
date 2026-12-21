import assert from "node:assert/strict";
import { test } from "node:test";
import {
    createAccessToken,
    credentialsMatch,
    verifyAccessToken
} from "../middleware/auth.js";

const username = "sigma-user";
const password = "a-secure-password";
const secret = "a-long-random-secret-for-testing-only";
const now = Date.UTC(2026, 0, 1);

process.env.AUTH_USERNAME = username;
process.env.AUTH_PASSWORD = password;

test("credentials match only the configured username and password", () => {
    assert.equal(credentialsMatch(username, password), true);
    assert.equal(credentialsMatch(username, "wrong-password"), false);
    assert.equal(credentialsMatch(null, password), false);
});

test("signed access tokens verify until they expire", () => {
    const token = createAccessToken(username, secret, now);

    assert.equal(verifyAccessToken(token, secret, username, now), username);
    assert.equal(verifyAccessToken(token, secret, username, now + 86_401_000), null);
});

test("tampered access tokens are rejected", () => {
    const token = createAccessToken(username, secret, now);
    const tamperedToken = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;

    assert.equal(verifyAccessToken(tamperedToken, secret, username, now), null);
});
