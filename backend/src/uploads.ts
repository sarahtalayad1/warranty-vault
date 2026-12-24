import { type Express } from "express";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve("uploads");
fs.mkdirSync(dir, { recursive: true });

const types: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
};

const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + types[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype in types),
});

export function addUploadRoutes(app: Express, prisma: PrismaClient) {
  app.post("/api/products/:id/attachments", (req, res) => {
    upload.single("file")(req, res, async (error) => {
      const file = req.file;
      if (error || !file) {
        res.status(400).json({ message: "الملف لازم PDF أو صورة وأقل من 5MB" });
        return;
      }

      try {
        const attachment = await prisma.attachment.create({
          data: {
            filePath: file.filename,
            fileType: file.mimetype,
            productId: Number(req.params.id),
          },
        });
        res.status(201).json(attachment);
      } catch (e) {
        console.error(e);
        fs.rmSync(file.path, { force: true });
        res.status(500).json({ message: "تعذر حفظ الملف" });
      }
    });
  });

  app.get("/api/attachments/:id", async (req, res) => {
    try {
      const attachment = await prisma.attachment.findUnique({
        where: { id: Number(req.params.id) },
      });
      if (!attachment) {
        res.status(404).json({ message: "الملف غير موجود" });
        return;
      }
      res.sendFile(path.join(dir, path.basename(attachment.filePath)));
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "تعذر فتح الملف" });
    }
  });

  app.delete("/api/attachments/:id", async (req, res) => {
    try {
      const attachment = await prisma.attachment.findUnique({
        where: { id: Number(req.params.id) },
      });
      if (!attachment) {
        res.status(404).json({ message: "الملف غير موجود" });
        return;
      }
      await prisma.attachment.delete({ where: { id: attachment.id } });
      fs.rmSync(path.join(dir, path.basename(attachment.filePath)), { force: true });
      res.status(204).end();
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "تعذر حذف الملف" });
    }
  });
}