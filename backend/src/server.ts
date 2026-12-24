import express from "express";
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import { addUploadRoutes } from "./uploads";

try {
  process.loadEnvFile();
} catch {}

const app = express();
const prisma = new PrismaClient();
const PORT = 3000;

app.use(express.json());

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() + months);
  if (result.getUTCDate() !== date.getUTCDate()) result.setUTCDate(0);
  return result;
}

function readProduct(body: any) {
  const { name, brand, purchaseDate, purchasePrice, warrantyMonths } = body ?? {};
  const date = new Date(purchaseDate);
  const price =
    purchasePrice === "" || purchasePrice == null ? null : Number(purchasePrice);
  const months =
    warrantyMonths === "" || warrantyMonths == null ? null : Number(warrantyMonths);

  if (
    typeof name !== "string" ||
    !name.trim() ||
    !purchaseDate ||
    Number.isNaN(date.getTime()) ||
    (price !== null && (!Number.isFinite(price) || price < 0)) ||
    (months !== null && (!Number.isInteger(months) || months < 1 || months > 600))
  ) {
    return null;
  }

  return {
    product: {
      name: name.trim(),
      brand: brand || null,
      purchaseDate: date,
      purchasePrice: price,
    },
    warranty:
      months === null
        ? null
        : { durationMonths: months, expiryDate: addMonths(date, months) },
  };
}

app.get("/api/health", (req, res) => {
  res.json({ message: "Warranty Vault is working!" });
});

app.get("/api/products", async (req, res) => {
  try {
    res.json(
      await prisma.product.findMany({
        include: { warranty: true, attachments: true },
        orderBy: { createdAt: "desc" },
      })
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "تعذر تحميل المنتجات" });
  }
});

app.post("/api/products", async (req, res) => {
  const input = readProduct(req.body);
  if (!input) {
    res.status(400).json({ message: "تأكدي من البيانات" });
    return;
  }

  try {
    const product = await prisma.product.create({
      data: {
        ...input.product,
        ...(input.warranty && { warranty: { create: input.warranty } }),
      },
    });
    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "تعذر حفظ المنتج" });
  }
});

app.put("/api/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  const input = readProduct(req.body);
  if (!Number.isInteger(id) || !input) {
    res.status(400).json({ message: "تأكدي من البيانات" });
    return;
  }

  try {
    const { warranty } = input;
    const product = await prisma.product.update({
      where: { id },
      data: {
        ...input.product,
        ...(warranty && {
          warranty: { upsert: { create: warranty, update: warranty } },
        }),
      },
    });
    if (!warranty && "warrantyMonths" in req.body) {
      await prisma.warranty.deleteMany({ where: { productId: id } });
    }
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "تعذر تعديل المنتج" });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ message: "رقم المنتج غير صحيح" });
    return;
  }

  try {
    const files = await prisma.attachment.findMany({ where: { productId: id } });
    await prisma.product.delete({ where: { id } });
    for (const file of files) {
      fs.rmSync(path.resolve("uploads", path.basename(file.filePath)), { force: true });
    }
    res.status(204).end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "تعذر حذف المنتج" });
  }
});

addUploadRoutes(app, prisma);

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});