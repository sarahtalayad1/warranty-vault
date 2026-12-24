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
##Screenshots

<img width="913" height="449" alt="لقطة شاشة 2026-12-24 232607" src="https://github.com/user-attachments/assets/03824397-656c-4230-bb0b-c9f9426e3d5e" />
<img width="892" height="437" alt="لقطة شاشة 2026-12-25 012022" src="https://github.com/user-attachments/assets/991761eb-c8ed-46c5-add9-7bd273bf87bf" />
<img width="902" height="440" alt="لقطة شاشة 2026-12-24 232626" src="https://github.com/user-attachments/assets/e947eec5-c633-4902-b1b9-aa75265bbdbb" />


