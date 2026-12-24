import { PrismaClient } from "@prisma/client";
import fs from "node:fs";

try {
  process.loadEnvFile();
} catch {}

const prisma = new PrismaClient();

async function main() {
  const data = {
    categories: await prisma.category.findMany(),
    products: await prisma.product.findMany({
      include: { warranty: true, attachments: true },
    }),
  };
  const folder = `backups/${new Date().toISOString().replace(/[:.]/g, "-")}`;
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(`${folder}/data.json`, JSON.stringify(data, null, 2));
  if (fs.existsSync("uploads")) {
    fs.cpSync("uploads", `${folder}/uploads`, { recursive: true });
  }
  console.log("تم حفظ النسخة في:", folder);
}

main().finally(() => prisma.$disconnect());