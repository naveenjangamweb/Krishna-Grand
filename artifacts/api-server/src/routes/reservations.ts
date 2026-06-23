import { Router } from "express";
import { db } from "@workspace/db";
import { reservationsTable } from "@workspace/db";
import { eq, and, SQL } from "drizzle-orm";
import { CreateReservationBody, UpdateReservationBody, ListReservationsQueryParams } from "@workspace/api-zod";

const router = Router();

function fmt(r: typeof reservationsTable.$inferSelect) {
  return {
    ...r,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/reservations", async (req, res) => {
  try {
    const query = ListReservationsQueryParams.partial().parse(req.query);
    const conditions: SQL[] = [];
    if (query.date) conditions.push(eq(reservationsTable.date, query.date));
    if (query.status) conditions.push(eq(reservationsTable.status, query.status));
    const rows = conditions.length
      ? await db.select().from(reservationsTable).where(and(...conditions)).orderBy(reservationsTable.createdAt)
      : await db.select().from(reservationsTable).orderBy(reservationsTable.createdAt);
    res.json(rows.map(fmt));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.post("/reservations", async (req, res) => {
  try {
    const data = CreateReservationBody.parse(req.body);
    const [row] = await db.insert(reservationsTable).values({
      name: data.name,
      phone: data.phone,
      email: data.email ?? null,
      date: data.date,
      time: data.time,
      guests: data.guests,
      notes: data.notes ?? null,
      status: "pending",
    }).returning();
    res.status(201).json(fmt(row));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

router.patch("/reservations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = UpdateReservationBody.parse(req.body);
    const update: Record<string, unknown> = {};
    if (data.status) update.status = data.status;
    if (data.notes) update.notes = data.notes;
    const [row] = await db.update(reservationsTable).set(update).where(eq(reservationsTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(fmt(row));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

export default router;
