import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { createHmac, randomBytes } from "crypto";
import { RegisterBody, LoginBody } from "@workspace/api-zod";

const router = Router();

const JWT_SECRET = process.env.SESSION_SECRET ?? "sri-krishna-grand-secret-2024";

function hashPassword(password: string): string {
  return createHmac("sha256", JWT_SECRET).update(password).digest("hex");
}

function makeToken(userId: number, role: string): string {
  const payload = JSON.stringify({ userId, role, iat: Date.now() });
  const b64 = Buffer.from(payload).toString("base64url");
  const sig = createHmac("sha256", JWT_SECRET).update(b64).digest("base64url");
  return `${b64}.${sig}`;
}

function fmtUser(u: typeof usersTable.$inferSelect) {
  return {
    id: u.id,
    name: u.name,
    phone: u.phone,
    email: u.email,
    role: u.role,
    loyaltyPoints: u.loyaltyPoints,
    savedAddresses: u.savedAddresses ?? [],
    createdAt: u.createdAt.toISOString(),
  };
}

export function verifyToken(token: string): { userId: number; role: string } | null {
  try {
    const [b64, sig] = token.split(".");
    const expected = createHmac("sha256", JWT_SECRET).update(b64).digest("base64url");
    if (sig !== expected) return null;
    return JSON.parse(Buffer.from(b64, "base64url").toString());
  } catch {
    return null;
  }
}

router.post("/auth/register", async (req, res) => {
  try {
    const data = RegisterBody.parse(req.body);
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, data.email)).limit(1);
    if (existing.length) return res.status(409).json({ error: "Email already registered" });
    const [user] = await db.insert(usersTable).values({
      name: data.name,
      phone: data.phone,
      email: data.email,
      passwordHash: hashPassword(data.password),
      role: "customer",
    }).returning();
    const token = makeToken(user.id, user.role);
    res.status(201).json({ token, user: fmtUser(user) });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Registration failed" });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const data = LoginBody.parse(req.body);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, data.email)).limit(1);
    if (!user || user.passwordHash !== hashPassword(data.password)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = makeToken(user.id, user.role);
    res.json({ token, user: fmtUser(user) });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Login failed" });
  }
});

router.get("/auth/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
    const payload = verifyToken(authHeader.slice(7));
    if (!payload) return res.status(401).json({ error: "Invalid token" });
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId)).limit(1);
    if (!user) return res.status(404).json({ error: "Not found" });
    res.json(fmtUser(user));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
