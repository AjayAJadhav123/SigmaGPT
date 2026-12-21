import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const TOKEN_LIFETIME_SECONDS = 60 * 60 * 24;

function safeEqual(first, second) {
    const firstHash = createHash("sha256").update(String(first)).digest();
    const secondHash = createHash("sha256").update(String(second)).digest();
    return timingSafeEqual(firstHash, secondHash);
}

function sign(payload, secret) {
    return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function assertAuthConfig() {
    const { AUTH_USERNAME, AUTH_PASSWORD, AUTH_TOKEN_SECRET } = process.env;
    if (!AUTH_USERNAME || !AUTH_PASSWORD || !AUTH_TOKEN_SECRET) {
        throw new Error("AUTH_USERNAME, AUTH_PASSWORD, and AUTH_TOKEN_SECRET must be configured.");
    }
    if (AUTH_PASSWORD.length < 12) {
        throw new Error("AUTH_PASSWORD must be at least 12 characters.");
    }
    if (AUTH_TOKEN_SECRET.length < 32) {
        throw new Error("AUTH_TOKEN_SECRET must be at least 32 characters.");
    }
}

export function credentialsMatch(username, password) {
    if (typeof username !== "string" || typeof password !== "string") {
        return false;
    }
    return safeEqual(username, process.env.AUTH_USERNAME) &&
        safeEqual(password, process.env.AUTH_PASSWORD);
}

export function createAccessToken(username, secret, now = Date.now()) {
    const payload = Buffer.from(JSON.stringify({
        sub: username,
        exp: Math.floor(now / 1000) + TOKEN_LIFETIME_SECONDS
    })).toString("base64url");
    return `${payload}.${sign(payload, secret)}`;
}

export function verifyAccessToken(token, secret, expectedUsername, now = Date.now()) {
    try {
        if (typeof token !== "string") {
            return null;
        }
        const [payload, signature, ...extra] = token.split(".");
        if (!payload || !signature || extra.length > 0 || !safeEqual(signature, sign(payload, secret))) {
            return null;
        }

        const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
        if (
            claims.sub !== expectedUsername ||
            !Number.isInteger(claims.exp) ||
            claims.exp <= Math.floor(now / 1000)
        ) {
            return null;
        }
        return claims.sub;
    } catch {
        return null;
    }
}

export function requireAuth(req, res, next) {
    const authorization = req.get("authorization") || "";
    const match = authorization.match(/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i);
    const username = match
        ? verifyAccessToken(match[1], process.env.AUTH_TOKEN_SECRET, process.env.AUTH_USERNAME)
        : null;

    if (!username) {
        return res.status(401).json({ error: "Authentication required" });
    }

    req.user = { username };
    return next();
}
