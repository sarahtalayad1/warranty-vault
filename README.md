# Warranty Vault
تطبيق محلي لإدارة المنتجات وضماناتها وفواتيرها.

**التقنيات:** React, TypeScript, Node.js, Express, Prisma, MySQL (XAMPP)

## التشغيل
1. شغلي MySQL من XAMPP.
2. أنشئي `backend/.env` وفيه:
   `DATABASE_URL="mysql://root:@localhost:3306/warranty_vault"`
3. في Terminal داخل `backend`:
   `npm install` ثم `npx prisma db push` ثم `npx tsx watch src/server.ts`
4. في Terminal ثاني داخل `frontend`:
   `npm install` ثم `npm run dev`
5. افتحي http://localhost:5173

## النسخ الاحتياطي (من مجلد backend)
- نسخ: `npx tsx src/backup.ts`
- استعادة (على قاعدة فاضية): `npx tsx src/restore.ts backups/اسم-المجلد`