import { Router } from "express";
import { db } from "@workspace/db";
import { galleryTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateGalleryImageBody, ListGalleryImagesQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/gallery", async (req, res) => {
  try {
    const query = ListGalleryImagesQueryParams.partial().parse(req.query);
    const rows = query.category
      ? await db.select().from(galleryTable).where(eq(galleryTable.category, query.category)).orderBy(galleryTable.createdAt)
      : await db.select().from(galleryTable).orderBy(galleryTable.createdAt);
    res.json(rows);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

router.post("/gallery", async (req, res) => {
  try {
    const data = CreateGalleryImageBody.parse(req.body);
    const [row] = await db.insert(galleryTable).values({
      url: data.url,
      title: data.title,
      category: data.category,
      alt: data.alt ?? null,
    }).returning();
    res.status(201).json(row);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Invalid data" });
  }
});

export default router;
