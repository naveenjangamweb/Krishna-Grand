import { Router } from "express";
import { db } from "@workspace/db";
import { newsletterTable, contactsTable } from "@workspace/db";
import { SubscribeNewsletterBody, SubmitContactBody } from "@workspace/api-zod";

const router = Router();

router.post("/newsletter/subscribe", async (req, res) => {
  try {
    const data = SubscribeNewsletterBody.parse(req.body);
    await db.insert(newsletterTable).values({
      email: data.email,
      name: data.name ?? null,
    }).onConflictDoNothing();
    res.json({ message: "Subscribed successfully! Welcome to Sri Krishna Grand." });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Failed to subscribe" });
  }
});

router.post("/contact", async (req, res) => {
  try {
    const data = SubmitContactBody.parse(req.body);
    await db.insert(contactsTable).values({
      name: data.name,
      email: data.email,
      phone: data.phone ?? null,
      subject: data.subject ?? null,
      message: data.message,
    });
    res.json({ message: "Message sent! We'll get back to you within 24 hours." });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Failed to send message" });
  }
});

export default router;
