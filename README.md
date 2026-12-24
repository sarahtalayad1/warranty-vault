# Warranty Vault

A local full-stack app for managing products, warranties and invoices.

**Tech stack:** React, TypeScript, Node.js, Express, Prisma, MySQL (XAMPP)

## Getting Started

1. Start MySQL from XAMPP.
2. Create `backend/.env`:

```
DATABASE_URL="mysql://root:@localhost:3306/warranty_vault"
```

3. Run the backend:

```bash
cd backend
npm install
npx prisma db push
npx tsx watch src/server.ts
```

4. In a second terminal, run the frontend:

```bash
cd frontend
npm install
npm run dev
```

5. Open http://localhost:5173

## Backup & Restore

Run from the `backend` folder:

```bash
# Backup
npx tsx src/backup.ts

# Restore (into an empty database)
npx tsx src/restore.ts backups/<folder-name>
```
