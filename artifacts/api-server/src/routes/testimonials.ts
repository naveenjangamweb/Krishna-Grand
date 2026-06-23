import { Router } from "express";
import { db } from "@workspace/db";
import { testimonialsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateTestimonialBody } from "@workspace/api-zod";

const router = Router();

function fmt(t: typeof testimonialsTable.$inferSelect) {
  return {
    ...t,
    createdAt: t.createdAt.toISOString(),
  };
}

router.get("/testimonials", async (req, res) => {
  try {
    const rows = await db.select().from(testimonialsTable)
      .where(eq(testimonialsTable.isApproved, true))
      .orderBy(testimonialsTable.createdAt);
    res.json(rows.map(fmt));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.post("/testimonials", async (req, res) => {
  try {
    const data = CreateTestimonialBody.parse(req.body);
    const [row] = await db.insert(testimonialsTable).values({
      name: data.name,
      location: data.location ?? null,
      rating: data.rating,
      review: data.review,
      isApproved: false,
    }).returning();
    res.status(201).json(fmt(row));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

export default router;
