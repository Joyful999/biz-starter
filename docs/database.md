# Database
MySQL or MariaDB (XAMPP) via Prisma. JSON values are stored as text columns for MariaDB compatibility. Source of truth: `server/prisma/schema.prisma` (23 models).

| Area | Models |
|---|---|
| Identity | User, RefreshToken, PasswordResetToken |
| Workspace | Business, BusinessMember (multi-workspace/team ready; MVP enforces one workspace in code) |
| Records | Customer, Product, StockMovement, Sale, SaleItem, Expense, ExpenseCategory, Invoice, InvoiceItem, Quotation, QuotationItem, Payment, DocumentSequence |
| Platform | Plan, Subscription (structure only), Notification, AuditLog, ToolEvent, PublicTool, ContentPost |

Conventions: `businessId` on every business-owned table; `DECIMAL(14,2)` money, `DECIMAL(12,2)` quantities; `CHAR(3)` currency; UTC timestamps; unique `(businessId, number)` per document type; indexes on `(businessId, date)` and status columns.
Historical prices: `SaleItem.unitPrice/unitCost`, `InvoiceItem.unitPrice` are copied at transaction time.

## Migrations (IMPORTANT)
The repository does not yet contain `prisma/migrations/`. Generate and commit the baseline once:
```bash
cd server && npx prisma migrate dev --name init   # needs a dev MySQL; commit prisma/migrations/
```
Production then uses `prisma migrate deploy` (already in the Railway start command). Hosts that forbid foreign keys need `relationMode = "prisma"` in the datasource.
Two reports/dashboard queries use raw SQL against the tables `Sale`, `Invoice` and `Product` (Prisma's default table names).
