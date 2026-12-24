import { PrismaClient } from "@prisma/client";
import fs from "node:fs";

try {
  process.loadEnvFile();
} catch {}

const prisma = new PrismaClient();

async function main() {
  const folder = process.argv[2];
  if (!folder) return console.log("اكتبي مسار مجلد النسخة");

  if ((await prisma.product.count()) || (await prisma.category.count())) {
    return console.log("قاعدة البيانات مو فاضية، ما راح أستعيد فوقها");
  }

  const data = JSON.parse(fs.readFileSync(`${folder}/data.json`, "utf8"));

  await prisma.$transaction([
    prisma.category.createMany({ data: data.categories }),
    ...data.products.map(({ warranty, attachments, ...product }: any) => {
      const { productId, ...w } = warranty ?? {};
      return prisma.product.create({
        data: {
          ...product,
          ...(warranty && { warranty: { create: w } }),
          attachments: {
            create: attachments.map(({ productId, ...a }: any) => a),
          },
        },
      });
    }),
  ]);

  if (fs.existsSync(`${folder}/uploads`)) {
    fs.cpSync(`${folder}/uploads`, "uploads", { recursive: true });
  }
  console.log("تمت الاستعادة");
}

main().finally(() => prisma.$disconnect());