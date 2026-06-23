import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable } from "@workspace/db";
import { eq, sql, and, SQL } from "drizzle-orm";
import { CreateOrderBody, UpdateOrderStatusBody, ListOrdersQueryParams } from "@workspace/api-zod";

const router = Router();

function formatOrder(o: typeof ordersTable.$inferSelect) {
  return {
    id: o.id,
    userId: o.userId,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    customerEmail: o.customerEmail,
    deliveryAddress: o.deliveryAddress,
    items: o.items as unknown[],
    subtotal: Number(o.subtotal),
    deliveryFee: Number(o.deliveryFee),
    gst: Number(o.gst),
    discount: Number(o.discount),
    total: Number(o.total),
    status: o.status,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    orderType: o.orderType,
    couponCode: o.couponCode,
    notes: o.notes,
    estimatedTime: o.estimatedTime,
    createdAt: o.createdAt.toISOString(),
  };
}

router.get("/orders", async (req, res) => {
  try {
    const query = ListOrdersQueryParams.partial().parse(req.query);
    const conditions: SQL[] = [];
    if (query.status) conditions.push(eq(ordersTable.status, query.status));
    if (query.userId) conditions.push(eq(ordersTable.userId, query.userId));
    const orders = conditions.length
      ? await db.select().from(ordersTable).where(and(...conditions)).orderBy(ordersTable.createdAt)
      : await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
    res.json(orders.map(formatOrder));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.get("/orders/stats", async (req, res) => {
  try {
    const [totals] = await db.select({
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

    const byStatusRows = await db.select({
      status: ordersTable.status,
      count: sql<number>`count(*)::int`,
    }).from(ordersTable).groupBy(ordersTable.status);

    const byStatus: Record<string, number> = {};
    for (const row of byStatusRows) byStatus[row.status] = row.count;

    res.json({
      total: totals.total,
      today: todayStats.count,
      pending: pending.count,
      revenue: totals.revenue,
      byStatus,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.post("/orders", async (req, res) => {
  try {
    const data = CreateOrderBody.parse(req.body);
    const items = data.items as Array<{ menuItemId: number; name: string; price: number; quantity: number }>;
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryFee = data.orderType === "delivery" ? 40 : 0;
    const gst = Math.round(subtotal * 0.05 * 100) / 100;
    const total = subtotal + deliveryFee + gst;
    const [order] = await db.insert(ordersTable).values({
      userId: data.userId ?? null,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail ?? null,
      deliveryAddress: data.deliveryAddress ?? null,
      items: items as unknown as typeof ordersTable.$inferInsert["items"],
      subtotal: String(subtotal),
      deliveryFee: String(deliveryFee),
      gst: String(gst),
      discount: "0",
      total: String(total),
      paymentMethod: data.paymentMethod,
      orderType: data.orderType,
      couponCode: data.couponCode ?? null,
      notes: data.notes ?? null,
      estimatedTime: 30,
      status: "received",
      paymentStatus: "pending",
    }).returning();
    res.status(201).json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

router.get("/orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.patch("/orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = UpdateOrderStatusBody.parse(req.body);
    const [order] = await db.update(ordersTable).set({
      status: data.status,
      ...(data.estimatedTime !== undefined ? { estimatedTime: data.estimatedTime } : {}),
    }).where(eq(ordersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

export default router;
