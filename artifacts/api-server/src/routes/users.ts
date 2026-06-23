import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, ordersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateUserBody } from "@workspace/api-zod";

const router = Router();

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

function fmtOrder(o: typeof ordersTable.$inferSelect) {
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

router.get("/users", async (req, res) => {
  try {
    const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
    res.json(users.map(fmtUser));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.patch("/users/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = UpdateUserBody.parse(req.body);
    const update: Record<string, unknown> = {};
    if (data.name) update.name = data.name;
    if (data.phone) update.phone = data.phone;
    if (data.email) update.email = data.email;
    if (data.savedAddresses) update.savedAddresses = data.savedAddresses;
    const [user] = await db.update(usersTable).set(update).where(eq(usersTable.id, id)).returning();
    if (!user) return res.status(404).json({ error: "Not found" });
    res.json(fmtUser(user));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

router.get("/users/:id/orders", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const orders = await db.select().from(ordersTable).where(eq(ordersTable.userId, id)).orderBy(ordersTable.createdAt);
    res.json(orders.map(fmtOrder));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
