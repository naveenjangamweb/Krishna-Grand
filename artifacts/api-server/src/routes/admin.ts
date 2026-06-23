import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, usersTable, reservationsTable, menuItemsTable, categoriesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/admin/dashboard", async (req, res) => {
  try {
    const [orderTotals] = await db.select({
      total: sql<number>`count(*)::int`,
      revenue: sql<number>`coalesce(sum(total::numeric), 0)::float`,
    }).from(ordersTable);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [todayStats] = await db.select({
      count: sql<number>`count(*)::int`,
      revenue: sql<number>`coalesce(sum(total::numeric), 0)::float`,
    }).from(ordersTable).where(sql`created_at >= ${today.toISOString()}`);

    const [pending] = await db.select({ count: sql<number>`count(*)::int` })
      .from(ordersTable).where(eq(ordersTable.status, "received"));

    const [customers] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable);
    const [reservations] = await db.select({ count: sql<number>`count(*)::int` }).from(reservationsTable);
    const [pendingRes] = await db.select({ count: sql<number>`count(*)::int` })
      .from(reservationsTable).where(eq(reservationsTable.status, "pending"));

    const popular = await db.select().from(menuItemsTable)
      .where(eq(menuItemsTable.isBestseller, true)).limit(5);
    const cats = await db.select().from(categoriesTable);
    const catMap: Record<number, string> = {};
    for (const c of cats) catMap[c.id] = c.name;

    res.json({
      totalOrders: orderTotals.total,
      todayOrders: todayStats.count,
      totalRevenue: orderTotals.revenue,
      todayRevenue: todayStats.revenue,
      pendingOrders: pending.count,
      totalCustomers: customers.count,
      totalReservations: reservations.count,
      pendingReservations: pendingRes.count,
      popularItems: popular.map((i) => ({
        id: i.id,
        name: i.name,
        description: i.description,
        price: Number(i.price),
        categoryId: i.categoryId,
        categoryName: catMap[i.categoryId] ?? "",
        isVeg: i.isVeg,
        isBestseller: i.isBestseller,
        isTodaySpecial: i.isTodaySpecial,
        isFeatured: i.isFeatured,
        isAvailable: i.isAvailable,
        imageUrl: i.imageUrl,
        rating: i.rating !== null ? Number(i.rating) : null,
        preparationTime: i.preparationTime,
        spiceLevel: i.spiceLevel,
      })),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.get("/admin/revenue", async (req, res) => {
  try {
    const rows = await db.select({
      date: sql<string>`date_trunc('day', created_at)::date::text`,
      revenue: sql<number>`sum(total::numeric)::float`,
      orders: sql<number>`count(*)::int`,
    }).from(ordersTable)
      .where(sql`created_at >= now() - interval '30 days'`)
      .groupBy(sql`date_trunc('day', created_at)`)
      .orderBy(sql`date_trunc('day', created_at)`);
    res.json(rows);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
