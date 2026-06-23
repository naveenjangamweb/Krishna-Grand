import { Router } from "express";
import { db } from "@workspace/db";
import { offersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateOfferBody, UpdateOfferBody, ValidateCouponBody } from "@workspace/api-zod";

const router = Router();

function fmt(o: typeof offersTable.$inferSelect) {
  return {
    id: o.id,
    title: o.title,
    description: o.description,
    couponCode: o.couponCode,
    discountType: o.discountType as "percentage" | "flat" | "bogo",
    discountValue: Number(o.discountValue),
    minOrderAmount: o.minOrderAmount !== null ? Number(o.minOrderAmount) : null,
    maxDiscount: o.maxDiscount !== null ? Number(o.maxDiscount) : null,
    isActive: o.isActive,
    validFrom: o.validFrom,
    validUntil: o.validUntil,
    imageUrl: o.imageUrl,
    category: o.category,
  };
}

router.get("/offers", async (req, res) => {
  try {
    const offers = await db.select().from(offersTable).where(eq(offersTable.isActive, true)).orderBy(offersTable.createdAt);
    res.json(offers.map(fmt));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.post("/offers", async (req, res) => {
  try {
    const data = CreateOfferBody.parse(req.body);
    const [offer] = await db.insert(offersTable).values({
      title: data.title,
      description: data.description,
      couponCode: data.couponCode ?? null,
      discountType: data.discountType,
      discountValue: String(data.discountValue),
      minOrderAmount: data.minOrderAmount !== undefined ? String(data.minOrderAmount) : null,
      maxDiscount: data.maxDiscount !== undefined ? String(data.maxDiscount) : null,
      validFrom: data.validFrom,
      validUntil: data.validUntil,
      imageUrl: data.imageUrl ?? null,
      category: data.category ?? null,
    }).returning();
    res.status(201).json(fmt(offer));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

router.patch("/offers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = UpdateOfferBody.parse(req.body);
    const update: Record<string, unknown> = {};
    if (data.title) update.title = data.title;
    if (data.description) update.description = data.description;
    if (data.isActive !== undefined) update.isActive = data.isActive;
    if (data.discountValue !== undefined) update.discountValue = String(data.discountValue);
    if (data.validUntil) update.validUntil = data.validUntil;
    const [offer] = await db.update(offersTable).set(update).where(eq(offersTable.id, id)).returning();
    if (!offer) return res.status(404).json({ error: "Not found" });
    res.json(fmt(offer));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

router.delete("/offers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(offersTable).where(eq(offersTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.post("/offers/validate-coupon", async (req, res) => {
  try {
    const data = ValidateCouponBody.parse(req.body);
    const today = new Date().toISOString().split("T")[0];
    const [offer] = await db.select().from(offersTable)
      .where(eq(offersTable.couponCode, data.code.toUpperCase()))
      .limit(1);

    if (!offer || !offer.isActive || offer.validUntil < today) {
      return res.json({ valid: false, discount: 0, message: "Invalid or expired coupon code" });
    }

    if (offer.minOrderAmount && data.orderAmount < Number(offer.minOrderAmount)) {
      return res.json({
        valid: false,
        discount: 0,
        message: `Minimum order amount is Rs. ${offer.minOrderAmount}`,
      });
    }

    let discount = 0;
    if (offer.discountType === "percentage") {
      discount = (data.orderAmount * Number(offer.discountValue)) / 100;
      if (offer.maxDiscount) discount = Math.min(discount, Number(offer.maxDiscount));
    } else if (offer.discountType === "flat") {
      discount = Number(offer.discountValue);
    }

    res.json({ valid: true, discount, message: "Coupon applied!", offer: fmt(offer) });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
