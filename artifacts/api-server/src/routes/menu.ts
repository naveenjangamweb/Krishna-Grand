import { Router } from "express";
import { db } from "@workspace/db";
import { menuItemsTable, categoriesTable } from "@workspace/db";
import { eq, ilike, and, SQL } from "drizzle-orm";
import { ListMenuItemsQueryParams, CreateMenuItemBody, UpdateMenuItemBody } from "@workspace/api-zod";

const router = Router();

function formatItem(item: typeof menuItemsTable.$inferSelect, categoryName: string) {
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    price: Number(item.price),
    categoryId: item.categoryId,
    categoryName,
    isVeg: item.isVeg,
    isBestseller: item.isBestseller,
    isTodaySpecial: item.isTodaySpecial,
    isFeatured: item.isFeatured,
    isAvailable: item.isAvailable,
    imageUrl: item.imageUrl,
    rating: item.rating !== null ? Number(item.rating) : null,
    preparationTime: item.preparationTime,
    spiceLevel: item.spiceLevel,
  };
}

async function getCategoryMap() {
  const cats = await db.select().from(categoriesTable);
  const map: Record<number, string> = {};
  for (const c of cats) map[c.id] = c.name;
  return map;
}

router.get("/menu", async (req, res) => {
  try {
    const query = ListMenuItemsQueryParams.partial().parse(req.query);
    const conditions: SQL[] = [];
    if (query.category) {
      const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, query.category)).limit(1);
      if (cat.length) conditions.push(eq(menuItemsTable.categoryId, cat[0].id));
    }
    if (query.veg !== undefined) conditions.push(eq(menuItemsTable.isVeg, query.veg));
    if (query.bestseller !== undefined) conditions.push(eq(menuItemsTable.isBestseller, query.bestseller));
    if (query.search) conditions.push(ilike(menuItemsTable.name, `%${query.search}%`));

    const items = conditions.length
      ? await db.select().from(menuItemsTable).where(and(...conditions))
      : await db.select().from(menuItemsTable);

    const catMap = await getCategoryMap();
    res.json(items.map((i) => formatItem(i, catMap[i.categoryId] ?? "")));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch menu" });
  }
});

router.post("/menu", async (req, res) => {
  try {
    const data = CreateMenuItemBody.parse(req.body);
    const [item] = await db.insert(menuItemsTable).values({
      name: data.name,
      description: data.description ?? "",
      price: String(data.price),
      categoryId: data.categoryId,
      isVeg: data.isVeg,
      isBestseller: data.isBestseller ?? false,
      isTodaySpecial: data.isTodaySpecial ?? false,
      isFeatured: data.isFeatured ?? false,
      imageUrl: data.imageUrl ?? "",
      preparationTime: data.preparationTime ?? null,
      spiceLevel: data.spiceLevel ?? null,
    }).returning();
    const catMap = await getCategoryMap();
    res.status(201).json(formatItem(item, catMap[item.categoryId] ?? ""));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

router.get("/menu/featured", async (req, res) => {
  try {
    const items = await db.select().from(menuItemsTable).where(eq(menuItemsTable.isFeatured, true)).limit(8);
    const catMap = await getCategoryMap();
    res.json(items.map((i) => formatItem(i, catMap[i.categoryId] ?? "")));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.get("/menu/today-specials", async (req, res) => {
  try {
    const items = await db.select().from(menuItemsTable).where(eq(menuItemsTable.isTodaySpecial, true)).limit(6);
    const catMap = await getCategoryMap();
    res.json(items.map((i) => formatItem(i, catMap[i.categoryId] ?? "")));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.get("/menu/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [item] = await db.select().from(menuItemsTable).where(eq(menuItemsTable.id, id));
    if (!item) return res.status(404).json({ error: "Not found" });
    const catMap = await getCategoryMap();
    res.json(formatItem(item, catMap[item.categoryId] ?? ""));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.patch("/menu/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = UpdateMenuItemBody.parse(req.body);
    const update: Record<string, unknown> = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.description !== undefined) update.description = data.description;
    if (data.price !== undefined) update.price = String(data.price);
    if (data.categoryId !== undefined) update.categoryId = data.categoryId;
    if (data.isVeg !== undefined) update.isVeg = data.isVeg;
    if (data.isBestseller !== undefined) update.isBestseller = data.isBestseller;
    if (data.isTodaySpecial !== undefined) update.isTodaySpecial = data.isTodaySpecial;
    if (data.isFeatured !== undefined) update.isFeatured = data.isFeatured;
    if (data.isAvailable !== undefined) update.isAvailable = data.isAvailable;
    if (data.imageUrl !== undefined) update.imageUrl = data.imageUrl;
    if (data.preparationTime !== undefined) update.preparationTime = data.preparationTime;
    if (data.spiceLevel !== undefined) update.spiceLevel = data.spiceLevel;
    const [item] = await db.update(menuItemsTable).set(update).where(eq(menuItemsTable.id, id)).returning();
    if (!item) return res.status(404).json({ error: "Not found" });
    const catMap = await getCategoryMap();
    res.json(formatItem(item, catMap[item.categoryId] ?? ""));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

router.delete("/menu/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(menuItemsTable).where(eq(menuItemsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
