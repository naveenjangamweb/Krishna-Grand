import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { menuItemsTable } from "@workspace/db";

const router = Router();

router.get("/categories", async (req, res) => {
  try {
    const cats = await db.select().from(categoriesTable).orderBy(categoriesTable.displayOrder);
    const counts = await db
      .select({ categoryId: menuItemsTable.categoryId, count: sql<number>`count(*)::int` })
      .from(menuItemsTable)
      .where(eq(menuItemsTable.isAvailable, true))
      .groupBy(menuItemsTable.categoryId);
    const countMap: Record<number, number> = {};
    for (const c of counts) countMap[c.categoryId] = c.count;
    res.json(cats.map((c) => ({ ...c, itemCount: countMap[c.id] ?? 0 })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

export default router;
